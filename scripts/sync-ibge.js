/**
 * Sincroniza dados demográficos dos municípios com o IBGE.
 *
 * Fontes:
 *   - População:   IBGE Censo 2022 (tabela 9514, variável 93)
 *   - Famílias:    estimada — população / 3.1 (tamanho médio domiciliar Brasil 2022)
 *   - Renda média: IBGE Censo 2022 (tabela 10295, variável 13431) — rendimento médio mensal domiciliar per capita
 *
 * Uso:
 *   node scripts/sync-ibge.js [--only-polo-municipios] [--dry-run]
 *
 * Requisito: Supabase CLI linkado ao projeto (já feito).
 */

const { execSync, spawnSync } = require('child_process');
const path = require('path');
const fs   = require('fs');
const os   = require('os');

const SUPABASE_BIN  = 'C:/Users/rwerb/AppData/Local/npm-cache/_npx/aa8e5c70f9d8d161/node_modules/supabase/bin/supabase.exe';
const WORKDIR       = path.resolve(__dirname, '..');
const BATCH_SIZE    = 150; // municípios por chamada IBGE
const DELAY_MS      = 500; // throttle entre batches
const DRY_RUN       = process.argv.includes('--dry-run');
const ONLY_POLOS    = process.argv.includes('--only-polo-municipios');

// ── helpers ──────────────────────────────────────────────────────────────────

function runSQL(sql) {
  const tmpFile = path.join(os.tmpdir(), `rotas_sync_${Date.now()}.sql`);
  fs.writeFileSync(tmpFile, sql, 'utf8');
  try {
    const result = execSync(
      `"${SUPABASE_BIN}" db query --workdir "${WORKDIR}" --linked --file "${tmpFile}"`,
      { encoding: 'utf8', maxBuffer: 50 * 1024 * 1024 }
    );
    try { return JSON.parse(result); } catch { return result; }
  } finally {
    fs.unlinkSync(tmpFile);
  }
}

async function ibgePop(codes) {
  const joined = codes.join(',');
  const url = `https://servicodados.ibge.gov.br/api/v3/agregados/9514/periodos/2022/variaveis/93?localidades=N6[${joined}]`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`IBGE pop HTTP ${res.status}`);
  const json = await res.json();
  const map = {};
  for (const variavel of json) {
    for (const resultado of variavel.resultados ?? []) {
      for (const serie of resultado.series ?? []) {
        map[serie.localidade.id] = parseInt(serie.serie['2022'] ?? '0', 10);
      }
    }
  }
  return map; // { cd_ibge: populacao }
}

async function ibgeRenda(cd_ibge) {
  // Tabela 10295 var 13431: rendimento médio mensal domiciliar per capita, Censo 2022
  const url = `https://servicodados.ibge.gov.br/api/v3/agregados/10295/periodos/2022/variaveis/13431?localidades=N6[${cd_ibge}]`;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return null;
    const json = await res.json();
    const val = json?.[0]?.resultados?.[0]?.series?.[0]?.serie?.['2022'];
    return val && val !== '-' && val !== '..' ? parseFloat(val) : null;
  } catch {
    return null;
  }
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

// ── main ─────────────────────────────────────────────────────────────────────

async function main() {
  console.log('🔍 Buscando municípios no banco...');

  const query = ONLY_POLOS
    ? `SELECT DISTINCT m.id, m.cd_ibge FROM municipios m
       WHERE m.id IN (
         SELECT id_sede_municipio FROM polos
         WHERE ativo = true AND id_sede_municipio IS NOT NULL
       ) AND m.cd_ibge IS NOT NULL ORDER BY m.id`
    : 'SELECT id, cd_ibge FROM municipios WHERE cd_ibge IS NOT NULL ORDER BY id';

  const dbResult = runSQL(query);
  const rows = dbResult?.rows ?? [];

  if (rows.length === 0) {
    console.log('Nenhum município encontrado.');
    return;
  }

  console.log(`📋 ${rows.length} municípios para sincronizar${ONLY_POLOS ? ' (apenas vinculados a polos)' : ''}.`);
  if (DRY_RUN) console.log('⚠️  DRY RUN — nenhuma atualização será gravada.\n');

  // Batches para chamada de população
  // Normaliza códigos IBGE para 7 dígitos (remove dígito verificador ou sublocal)
  const normalizedRows = rows.map(r => ({ ...r, cd_ibge_norm: String(r.cd_ibge).substring(0, 7) }));

  const batches = [];
  for (let i = 0; i < normalizedRows.length; i += BATCH_SIZE) {
    batches.push(normalizedRows.slice(i, i + BATCH_SIZE));
  }

  const popMap = {};
  console.log(`\n📡 Buscando população (${batches.length} batches de até ${BATCH_SIZE})...`);

  for (let i = 0; i < batches.length; i++) {
    const batch = batches[i];
    const codes = batch.map(r => r.cd_ibge_norm);
    process.stdout.write(`  batch ${i + 1}/${batches.length} (${codes.length} mun)... `);
    try {
      const result = await ibgePop(codes);
      Object.assign(popMap, result);
      process.stdout.write(`✓ (${Object.keys(result).length} resultados)\n`);
    } catch (err) {
      process.stdout.write(`✗ ${err.message}\n`);
    }
    if (i < batches.length - 1) await sleep(DELAY_MS);
  }

  // Monta SQL de atualização
  const updates = [];
  for (const row of normalizedRows) {
    const pop = popMap[row.cd_ibge_norm] ?? 0;
    if (pop === 0) continue;
    const familias = Math.round(pop / 3.1);
    updates.push({ id: row.id, cd_ibge: row.cd_ibge_norm, pop, familias });
  }

  console.log(`\n✅ ${updates.length}/${rows.length} municípios com dados de população.`);

  if (updates.length === 0) {
    console.log('Nada para atualizar.');
    return;
  }

  if (!DRY_RUN) {
    console.log('\n💾 Atualizando populacao e num_familias...');
    // Aplica em blocos de 500 valores para não estourar limite SQL
    const UPDATE_CHUNK = 500;
    for (let i = 0; i < updates.length; i += UPDATE_CHUNK) {
      const chunk = updates.slice(i, i + UPDATE_CHUNK);
      const cases_pop    = chunk.map(u => `WHEN id = ${u.id} THEN ${u.pop}`).join(' ');
      const cases_fam    = chunk.map(u => `WHEN id = ${u.id} THEN ${u.familias}`).join(' ');
      const ids          = chunk.map(u => u.id).join(',');
      const sql = `UPDATE municipios SET populacao = CASE ${cases_pop} END, num_familias = CASE ${cases_fam} END WHERE id IN (${ids});`;
      runSQL(sql);
      process.stdout.write(`  chunk ${Math.floor(i / UPDATE_CHUNK) + 1}/${Math.ceil(updates.length / UPDATE_CHUNK)} ✓\n`);
    }
  }

  // Renda média: apenas municípios de polos (call individual, mais lento)
  const rendaTargets = ONLY_POLOS ? updates : updates.slice(0, 200);
  if (rendaTargets.length > 0) {
    console.log(`\n📡 Buscando renda média para ${rendaTargets.length} municípios (Censo 2022)...`);
    let rendaUpdates = 0;
    for (let i = 0; i < rendaTargets.length; i++) {
      const u = rendaTargets[i];
      const renda = await ibgeRenda(u.cd_ibge);
      if (renda && !DRY_RUN) {
        runSQL(`UPDATE municipios SET renda_media_pop = ${renda} WHERE id = ${u.id};`);
        rendaUpdates++;
      }
      if (i % 20 === 19) {
        process.stdout.write(`  ${i + 1}/${rendaTargets.length} (${rendaUpdates} atualizados)...\n`);
        await sleep(300);
      }
    }
    console.log(`  ✅ Renda média: ${rendaUpdates} atualizados.`);
  }

  console.log('\n🎉 Sincronização concluída!');
  if (DRY_RUN) console.log('(nenhuma alteração foi gravada — execute sem --dry-run para aplicar)');
}

main().catch(err => { console.error('Erro:', err.message); process.exit(1); });

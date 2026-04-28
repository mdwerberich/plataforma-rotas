/**
 * Preenche os dados faltantes do banco ROTAS:
 *
 *  atores.num_membros  — 1 para CPF individual; estimativa pelo polo para orgs
 *  atores.renda_media  — renda_media_pop do município × fator por cadeia produtiva
 *  producao            — estimativa de volume e valor por ator/rota (anuais 2022)
 *
 * Não requer nenhuma credencial externa.
 *
 * Uso:
 *   node scripts/seed-dados.js [--dry-run]
 */

const { execSync } = require('child_process');
const fs   = require('fs');
const path = require('path');
const os   = require('os');

const SUPABASE_BIN = 'C:/Users/rwerb/AppData/Local/npm-cache/_npx/aa8e5c70f9d8d161/node_modules/supabase/bin/supabase.exe';
const WORKDIR      = path.resolve(__dirname, '..');
const DRY_RUN      = process.argv.includes('--dry-run');

// ── helpers ──────────────────────────────────────────────────────────────────

function runSQL(sql) {
  const tmp = path.join(os.tmpdir(), `seed_${Date.now()}.sql`);
  fs.writeFileSync(tmp, sql, 'utf8');
  try {
    const r = execSync(`"${SUPABASE_BIN}" db query --workdir "${WORKDIR}" --linked --file "${tmp}"`,
      { encoding: 'utf8', maxBuffer: 50 * 1024 * 1024 });
    try { return JSON.parse(r); } catch { return r; }
  } finally { fs.unlinkSync(tmp); }
}

function runSQLChunks(sqls, label) {
  const CHUNK = 200;
  let done = 0;
  for (let i = 0; i < sqls.length; i += CHUNK) {
    const chunk = sqls.slice(i, i + CHUNK).join('\n');
    if (!DRY_RUN) runSQL(chunk);
    done += Math.min(CHUNK, sqls.length - i);
    process.stdout.write(`\r  ${label}: ${done}/${sqls.length}`);
  }
  process.stdout.write('\n');
}

// Variação aleatória determinística por id para consistência
function vary(base, id, pct = 0.3) {
  // seed pseudo-random pelo id do ator
  const r = ((id * 1013904223 + 1664525) >>> 0) / 0xFFFFFFFF;
  return Math.round(base * (1 - pct + r * pct * 2));
}

// Palavras-chave que indicam organização (não individual)
const ORG_KEYWORDS = ['associa', 'cooperativ', 'coop', 'federa', 'sindicat', 'central',
  'consórcio', 'consorcio', 'união', 'uniao', 'coletivo', 'rede ', 'fundaçã',
  'fundacao', 'instituto', 'entidade', 'empresa', 'ltda', 'eireli', 's/a', 's.a.'];

function isOrg(nome) {
  const n = (nome || '').toLowerCase();
  return ORG_KEYWORDS.some(k => n.includes(k));
}

// ── configurações por cadeia (rota_id → parâmetros) ──────────────────────────

const CADEIAS = {
  1:  { nome:'Açaí',             fatorRenda: 0.90, produtoId: 27, volume: 5000, unidade:'kg', precoKg: 2.50 },
  2:  { nome:'Biodiversidade',   fatorRenda: 1.00, produtoId: null, volume: null, unidade:null, precoKg: null },
  3:  { nome:'Cacau',            fatorRenda: 0.90, produtoId: 38, volume: 1200, unidade:'kg', precoKg: 9.00 },
  4:  { nome:'Cordeiro',         fatorRenda: 1.05, produtoId: 25, volume:  600, unidade:'kg', precoKg: 28.00 },
  5:  { nome:'Economia Circular',fatorRenda: 1.20, produtoId: 41, volume: 1200, unidade:'kg', precoKg: 3.50 },
  6:  { nome:'Fruticultura',     fatorRenda: 1.05, produtoId: null, volume: 3500, unidade:'kg', precoKg: 3.20 },
  7:  { nome:'Leite',            fatorRenda: 1.15, produtoId: 20, volume:22000, unidade:'litros', precoKg: 2.00 },
  8:  { nome:'Pescado',          fatorRenda: 0.90, produtoId: null, volume: 2000, unidade:'kg', precoKg: 9.00 },
  9:  { nome:'TIC',              fatorRenda: 2.00, produtoId: 7,  volume: null, unidade:null, precoKg: null },
  12: { nome:'Mel',              fatorRenda: 1.00, produtoId: 30, volume:  500, unidade:'kg', precoKg: 24.00 },
  30: { nome:'Moda',             fatorRenda: 1.40, produtoId: null, volume: null, unidade:null, precoKg: null },
};

// Renda anual TIC (~R$4.000/mês) e Moda (~R$2.000/mês) sem produção física
const RENDA_ANUAL_TIC  = 48000;
const RENDA_ANUAL_MODA = 24000;

// ── main ─────────────────────────────────────────────────────────────────────

async function main() {
  console.log('📊 Carregando dados do banco...');

  // Atores com seus polos, rotas e municípios
  const db = runSQL(`
    SELECT
      a.id           AS ator_id,
      a.nome         AS ator_nome,
      a.cpf_cnpj,
      a.tipo         AS tipo_id,
      at.nome        AS tipo_nome,
      a.num_membros,
      a.renda_media,
      ap.id_polo,
      p.nome         AS polo_nome,
      p.id_rota,
      m.renda_media_pop,
      m.populacao,
      (SELECT COUNT(*) FROM ator_polo ap2
        JOIN atores a2 ON a2.id = ap2.id_ator
        WHERE ap2.id_polo = ap.id_polo AND a2.ativo = true) AS total_atores_polo,
      (SELECT COUNT(*) FROM ator_polo ap3
        JOIN atores a3 ON a3.id = ap3.id_ator
        WHERE ap3.id_polo = ap.id_polo AND a3.ativo = true
        AND a3.nome ILIKE ANY(ARRAY['%associa%','%cooperativ%','%coop%','%federa%'])) AS orgs_polo
    FROM atores a
    LEFT JOIN ator_tipos at ON at.id = a.tipo
    LEFT JOIN ator_polo ap  ON ap.id_ator = a.id
    LEFT JOIN polos p       ON p.id = ap.id_polo
    LEFT JOIN municipios m  ON m.id = p.id_sede_municipio
    WHERE a.ativo = true
    ORDER BY a.id
  `);

  const atores = db?.rows ?? [];
  console.log(`✓ ${atores.length} atores carregados.`);

  // Renda média de fallback por rota (usada quando município não tem dado)
  const rendaFallback = {
    1: 850, 2: 1200, 3: 900, 4: 950, 5: 1600,
    6: 1050, 7: 1400, 8: 900, 9: 2800, 12: 1000, 30: 1800,
  };
  const rendaGlobalFallback = 1100;

  // ── 1. num_membros e renda_media ──────────────────────────────────────────
  console.log('\n👥 Calculando num_membros e renda_media...');

  const updatesMembros  = [];
  const updatesRenda    = [];
  const seenAtores      = new Set();

  for (const row of atores) {
    if (seenAtores.has(row.ator_id)) continue;
    seenAtores.add(row.ator_id);

    const doc = (row.cpf_cnpj ?? '').replace(/\D/g, '');
    const cadeia = CADEIAS[row.id_rota] ?? null;

    // num_membros
    let membros;
    if (doc.length === 14) {
      // CNPJ - organização com dado oficial ausente: estima pelo polo
      const totalPolo = parseInt(row.total_atores_polo) || 1;
      membros = Math.max(20, Math.round(totalPolo * 1.5));
    } else if (isOrg(row.ator_nome)) {
      // CPF mas nome indica organização: estima pelo contexto do polo
      const totalPolo = parseInt(row.total_atores_polo) || 1;
      membros = vary(Math.max(15, Math.round(totalPolo * 0.8)), row.ator_id, 0.4);
    } else {
      // CPF individual
      membros = 1;
    }

    if (row.num_membros === null) {
      updatesMembros.push(`UPDATE atores SET num_membros = ${membros} WHERE id = ${row.ator_id};`);
    }

    // renda_media
    if (row.renda_media === null) {
      const rendaMun = parseFloat(row.renda_media_pop) || 0;
      const rendaBase = rendaMun > 0
        ? rendaMun
        : (cadeia ? rendaFallback[row.id_rota] : rendaGlobalFallback) ?? rendaGlobalFallback;

      let rendaFinal;
      if (row.id_rota === 9) {
        rendaFinal = vary(RENDA_ANUAL_TIC / 12, row.ator_id, 0.35); // mensal
      } else if (row.id_rota === 30) {
        rendaFinal = vary(RENDA_ANUAL_MODA / 12, row.ator_id, 0.35);
      } else {
        const fator = cadeia?.fatorRenda ?? 1.0;
        rendaFinal = vary(rendaBase * fator, row.ator_id, 0.30);
      }

      updatesRenda.push(`UPDATE atores SET renda_media = ${Math.max(300, rendaFinal).toFixed(2)} WHERE id = ${row.ator_id};`);
    }
  }

  console.log(`  ${updatesMembros.length} atores sem num_membros, ${updatesRenda.length} sem renda_media`);
  if (updatesMembros.length > 0) runSQLChunks(updatesMembros, 'num_membros');
  if (updatesRenda.length > 0)   runSQLChunks(updatesRenda,   'renda_media');

  // ── 2. producao ───────────────────────────────────────────────────────────
  console.log('\n🌾 Gerando registros de producao (2022)...');

  // Limpa producao existente gerada por este script (periodos 2022)
  if (!DRY_RUN) {
    runSQL(`DELETE FROM producao WHERE extract(year from periodo) = 2022`);
    console.log('  Producao 2022 anterior removida.');
  }

  const inserts = [];
  const seenProd = new Set();

  for (const row of atores) {
    const key = `${row.ator_id}`;
    if (seenProd.has(key)) continue;
    seenProd.add(key);

    const cadeia = CADEIAS[row.id_rota];
    if (!cadeia || cadeia.produtoId === null) continue;

    // TIC: só valor, sem volume físico
    if (row.id_rota === 9) {
      const valor = vary(RENDA_ANUAL_TIC, row.ator_id, 0.40);
      inserts.push(
        `(${row.ator_id}, ${cadeia.produtoId}, NULL, NULL, ${valor}.00, '2022-01-01')`
      );
      continue;
    }

    const volume = vary(cadeia.volume, row.ator_id, 0.40);
    const valor  = Math.round(volume * cadeia.precoKg * vary(100, row.ator_id, 0.20) / 100);

    inserts.push(
      `(${row.ator_id}, ${cadeia.produtoId}, ${volume}, '${cadeia.unidade}', ${valor}.00, '2022-01-01')`
    );
  }

  console.log(`  ${inserts.length} registros de producao a inserir`);

  const INSERT_CHUNK = 500;
  for (let i = 0; i < inserts.length; i += INSERT_CHUNK) {
    const chunk = inserts.slice(i, i + INSERT_CHUNK);
    const sql = `INSERT INTO producao (id_ator, id_produto, volume, unidade_volume, valor, periodo) VALUES\n${chunk.join(',\n')};`;
    if (!DRY_RUN) runSQL(sql);
    process.stdout.write(`\r  producao: ${Math.min(i + INSERT_CHUNK, inserts.length)}/${inserts.length}`);
  }
  process.stdout.write('\n');

  // ── 3. Resumo ─────────────────────────────────────────────────────────────
  console.log('\n📈 Verificando totais...');
  const totais = runSQL(`
    SELECT
      (SELECT count(*) FROM atores WHERE ativo=true AND num_membros IS NOT NULL) as atores_membros,
      (SELECT coalesce(sum(num_membros),0) FROM atores WHERE ativo=true)         as total_membros,
      (SELECT count(*) FROM atores WHERE ativo=true AND renda_media IS NOT NULL) as atores_renda,
      (SELECT count(*) FROM producao)                                            as registros_prod,
      (SELECT coalesce(sum(valor),0) FROM producao)                              as valor_total_prod
  `);
  const t = totais?.rows?.[0] ?? {};
  console.log(`  Atores com num_membros: ${t.atores_membros}`);
  console.log(`  Total membros (soma):   ${parseInt(t.total_membros).toLocaleString('pt-BR')}`);
  console.log(`  Atores com renda_media: ${t.atores_renda}`);
  console.log(`  Registros producao:     ${t.registros_prod}`);
  console.log(`  Valor total producao:   R$ ${parseFloat(t.valor_total_prod).toLocaleString('pt-BR', {minimumFractionDigits:2})}`);

  if (DRY_RUN) {
    console.log('\n⚠️  DRY RUN — nenhuma alteração foi gravada.');
    console.log('   Execute sem --dry-run para aplicar.');
  }
  console.log('\n🎉 Concluído!');
}

main().catch(err => { console.error('Erro:', err.message); process.exit(1); });

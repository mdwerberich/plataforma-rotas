#!/usr/bin/env node
/**
 * sync-censo-ibge.js
 *
 * Busca dados do Censo 2022 (IBGE SIDRA) e popula a tabela `municipios`
 * no Supabase com as colunas populacao, num_familias e renda_media.
 *
 * Pré-requisito: rodar migration_censo.sql no Supabase SQL Editor.
 *
 * Uso:
 *   SUPABASE_URL=https://xxx.supabase.co \
 *   SUPABASE_SERVICE_KEY=sb_secret_... \
 *   node sync-censo-ibge.js
 *
 * Node 18+ (fetch nativo). Sem dependências extras.
 *
 * Tabelas IBGE SIDRA utilizadas:
 *   9514  var93    → populacao (População residente)
 *   10175 var155   → num_familias (Famílias em domicílios particulares)
 *   10299 var13502 → renda_media (Rendimento nominal médio mensal, 14+ anos)
 */

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_KEY;
const IBGE_V3      = 'https://servicodados.ibge.gov.br/api/v3/agregados';
const BATCH        = 50;
const DELAY_MS     = 600;

if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.error('Defina SUPABASE_URL e SUPABASE_SERVICE_KEY antes de rodar.');
  process.exit(1);
}

const sbHeaders = {
  apikey: SUPABASE_KEY,
  Authorization: `Bearer ${SUPABASE_KEY}`,
  'Content-Type': 'application/json',
  Prefer: 'return=minimal',
};

// ─── Supabase helpers ─────────────────────────────────────────────────────────

async function sbGet(path) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1${path}`, { headers: sbHeaders });
  if (!res.ok) throw new Error(`Supabase GET ${path} → ${res.status}`);
  return res.json();
}

async function sbPatch(path, body) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1${path}`, {
    method: 'PATCH',
    headers: sbHeaders,
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`Supabase PATCH ${path} → ${res.status}: ${txt}`);
  }
}

// ─── IBGE SIDRA helpers ───────────────────────────────────────────────────────

async function fetchSidra(table, variable, cdIbgesCsv) {
  const url = `${IBGE_V3}/${table}/periodos/2022/variaveis/${variable}?localidades=N6[${cdIbgesCsv}]`;
  try {
    const res = await fetch(url, { headers: { Accept: 'application/json' } });
    if (!res.ok) return {};
    const data = await res.json();
    const series = data?.[0]?.resultados?.[0]?.series ?? [];
    const out = {};
    for (const s of series) {
      const id  = String(s.localidade?.id ?? '');
      const raw = s.serie?.['2022'];
      // API retorna números em formato padrão JSON (ponto como decimal)
      const num = typeof raw === 'number' ? raw : parseFloat(String(raw ?? '').replace(',', '.'));
      if (id && !isNaN(num) && num > 0) out[id] = num;
    }
    return out;
  } catch {
    return {};
  }
}

// ─── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  console.log('Buscando municípios do Supabase...');
  const municipios = await sbGet('/municipios?select=id,cd_ibge&cd_ibge=not.is.null&limit=10000');
  console.log(`${municipios.length} municípios com cd_ibge encontrados.\n`);

  const batches = [];
  for (let i = 0; i < municipios.length; i += BATCH) {
    batches.push(municipios.slice(i, i + BATCH));
  }

  let atualizados = 0;
  let erros       = 0;

  for (let b = 0; b < batches.length; b++) {
    const batch = batches[b];
    const csv   = batch.map(m => m.cd_ibge).join(',');

    process.stdout.write(`Batch ${b + 1}/${batches.length} (${batch.length} municípios)... `);

    // Busca as três variáveis em paralelo
    const [pops, familias, rendas] = await Promise.all([
      fetchSidra(9514,  93,    csv),
      fetchSidra(10175, 155,   csv),
      fetchSidra(10299, 13502, csv),
    ]);

    const counts = { pop: 0, fam: 0, rnd: 0 };

    for (const mun of batch) {
      const id  = String(mun.cd_ibge);
      const pop = pops[id]    ?? null;
      const fam = familias[id] ?? null;
      const rnd = rendas[id]  ?? null;

      if (pop === null && fam === null && rnd === null) continue;

      const patch = {};
      if (pop !== null) { patch.populacao    = pop;  counts.pop++; }
      if (fam !== null) { patch.num_familias = fam;  counts.fam++; }
      if (rnd !== null) { patch.renda_media  = rnd;  counts.rnd++; }

      try {
        await sbPatch(`/municipios?id=eq.${mun.id}`, patch);
        atualizados++;
      } catch (e) {
        console.warn(`\nErro ao atualizar id=${mun.id}: ${e.message}`);
        erros++;
      }
    }

    console.log(`OK  pop:${counts.pop} fam:${counts.fam} rnd:${counts.rnd}`);

    if (b < batches.length - 1) {
      await new Promise(r => setTimeout(r, DELAY_MS));
    }
  }

  console.log(`\nConcluído: ${atualizados} municípios atualizados, ${erros} erros.`);
}

main().catch(e => { console.error(e); process.exit(1); });

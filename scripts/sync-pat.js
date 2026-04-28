/**
 * Sincroniza aquisições governamentais (PAA/PNAE) do Portal da Transparência
 * para a tabela producao.
 *
 * Consulta compras realizadas pelos CNPJ dos atores cadastrados.
 * Cria automaticamente o produto "PAA/PNAE — Vendas ao Governo" se não existir.
 *
 * Credencial (obrigatória):
 *   PAT_API_KEY — chave de API do Portal da Transparência
 *
 * Como obter:
 *   1. Acesse https://portaltransparencia.gov.br/api-de-dados/cadastrar-email
 *   2. Informe seu e-mail
 *   3. Chave enviada por e-mail (gratuita, limite 500 req/hora)
 *
 * Uso:
 *   PAT_API_KEY=xxx node scripts/sync-pat.js [--ano 2024] [--dry-run]
 */

const { execSync } = require('child_process');
const fs   = require('fs');
const path = require('path');
const os   = require('os');

const SUPABASE_BIN = 'C:/Users/rwerb/AppData/Local/npm-cache/_npx/aa8e5c70f9d8d161/node_modules/supabase/bin/supabase.exe';
const WORKDIR      = path.resolve(__dirname, '..');
const DRY_RUN      = process.argv.includes('--dry-run');
const PAT_API_KEY  = process.env.PAT_API_KEY;
const PAT_BASE     = 'https://api.portaltransparencia.gov.br/api-de-dados';

const anoIdx = process.argv.indexOf('--ano');
const ANO = anoIdx >= 0 ? parseInt(process.argv[anoIdx + 1]) : new Date().getFullYear() - 1;

// ── helpers ──────────────────────────────────────────────────────────────────

function runSQL(sql) {
  const tmpFile = path.join(os.tmpdir(), `rotas_pat_${Date.now()}.sql`);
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

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

async function patGet(endpoint) {
  const res = await fetch(`${PAT_BASE}${endpoint}`, {
    headers: { 'chave-api': PAT_API_KEY, Accept: 'application/json' },
    signal: AbortSignal.timeout(12000),
  });
  if (res.status === 404 || res.status === 204) return [];
  if (!res.ok) throw new Error(`HTTP ${res.status} em ${endpoint}`);
  const data = await res.json();
  return Array.isArray(data) ? data : (data.data ?? data.resultado ?? []);
}

async function fetchComprasFornecedor(cnpj) {
  const cnpjLimpo = cnpj.replace(/\D/g, '');
  let pagina = 1;
  let totalValor = 0;
  let totalRegistros = 0;

  while (true) {
    try {
      const items = await patGet(
        `/compras?cnpjFornecedor=${cnpjLimpo}&ano=${ANO}&pagina=${pagina}&tamanhoPagina=50`
      );
      if (!items.length) break;
      for (const item of items) {
        const v = item.valorTotalBruto ?? item.valorTotal ?? item.valor ?? 0;
        totalValor += parseFloat(String(v).replace(',', '.')) || 0;
        totalRegistros++;
      }
      if (items.length < 50) break;
      pagina++;
      await sleep(300);
    } catch {
      break;
    }
  }

  return { totalValor, totalRegistros };
}

async function getProdutoPaaId() {
  const existing = runSQL(
    "SELECT id FROM produtos WHERE lower(nome) LIKE '%paa%' OR lower(nome) LIKE '%pnae%' LIMIT 1"
  );
  const id = existing?.rows?.[0]?.id;
  if (id) return parseInt(id);
  if (DRY_RUN) return 0;

  const inserted = runSQL(
    "INSERT INTO produtos (nome) VALUES ('PAA/PNAE — Vendas ao Governo') RETURNING id"
  );
  return parseInt(inserted?.rows?.[0]?.id ?? '0');
}

// ── main ─────────────────────────────────────────────────────────────────────

async function main() {
  if (!PAT_API_KEY) {
    console.error('❌ PAT_API_KEY não definida.');
    console.error('   Registre em: https://portaltransparencia.gov.br/api-de-dados/cadastrar-email');
    process.exit(1);
  }

  console.log(`📡 Sincronizando compras do Portal da Transparência — ano ${ANO}`);

  const dbResult = runSQL(
    `SELECT id, nome, cpf_cnpj FROM atores
     WHERE ativo = true
     AND cpf_cnpj IS NOT NULL
     AND length(regexp_replace(cpf_cnpj, '[^0-9]', '', 'g')) = 14
     ORDER BY id`
  );
  const rows = dbResult?.rows ?? [];

  if (rows.length === 0) {
    console.log('Nenhum ator com CNPJ encontrado.');
    return;
  }

  console.log(`📋 ${rows.length} atores (CNPJ) para consultar.`);
  if (DRY_RUN) console.log('⚠️  DRY RUN — nenhuma alteração será gravada.\n');

  const produtoPaaId = await getProdutoPaaId();
  if (!produtoPaaId && !DRY_RUN) {
    console.error('Erro ao obter/criar produto PAA.');
    process.exit(1);
  }
  console.log(`📦 Produto PAA/PNAE id: ${produtoPaaId || '(dry-run)'}\n`);

  let inseridos = 0;
  let semCompras = 0;

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const label = row.nome.substring(0, 42).padEnd(42);
    process.stdout.write(`  [${String(i + 1).padStart(3)}/${rows.length}] ${label} `);

    try {
      const { totalValor, totalRegistros } = await fetchComprasFornecedor(row.cpf_cnpj);

      if (totalValor > 0) {
        process.stdout.write(`R$ ${totalValor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} (${totalRegistros} compras)`);
        if (!DRY_RUN && produtoPaaId) {
          const periodoStr = `${ANO}-01-01`;
          runSQL(`
            DELETE FROM producao
            WHERE id_ator = ${row.id}
              AND id_produto = ${produtoPaaId}
              AND extract(year from periodo) = ${ANO};

            INSERT INTO producao (id_ator, id_produto, valor, unidade_volume, periodo)
            VALUES (${row.id}, ${produtoPaaId}, ${totalValor.toFixed(2)}, 'R$', '${periodoStr}');
          `);
          inseridos++;
          process.stdout.write(' → inserido');
        }
      } else {
        semCompras++;
        process.stdout.write('sem compras no Portal da Transparência');
      }
    } catch (err) {
      process.stdout.write(`erro: ${err.message}`);
    }

    process.stdout.write('\n');
    await sleep(400);
  }

  console.log(`\n✅ ${inseridos} inseridos na tabela producao, ${semCompras} sem compras no período.`);
  if (DRY_RUN) console.log('(nenhuma alteração gravada — rode sem --dry-run para aplicar)');
  console.log('\n🎉 Sincronização Portal da Transparência concluída!');
}

main().catch(err => { console.error('Erro:', err.message); process.exit(1); });

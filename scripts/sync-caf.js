/**
 * Sincroniza dados da CAF (Cadastro Nacional da Agricultura Familiar) para atores.
 *
 * Para cada ator com CPF/CNPJ cadastrado:
 *   - CNPJ (14 dígitos) → /organizacoes/{cnpj} → num_membros, renda_media
 *   - CPF  (11 dígitos) → /unidades-produtoras/{cpf} → renda_media
 *
 * Credenciais SERPRO (obrigatórias):
 *   CAF_CLIENT_ID      — client_id da aplicação
 *   CAF_CLIENT_SECRET  — client_secret da aplicação
 *
 * Como obter credenciais:
 *   1. Acesse https://appdesenvolvimento.serpro.gov.br/
 *   2. Crie uma aplicação e solicite acesso à API CAF
 *   3. Copie o client_id e client_secret gerados
 *
 * Uso:
 *   CAF_CLIENT_ID=xxx CAF_CLIENT_SECRET=yyy node scripts/sync-caf.js [--dry-run]
 */

const { execSync } = require('child_process');
const fs   = require('fs');
const path = require('path');
const os   = require('os');

const SUPABASE_BIN  = 'C:/Users/rwerb/AppData/Local/npm-cache/_npx/aa8e5c70f9d8d161/node_modules/supabase/bin/supabase.exe';
const WORKDIR       = path.resolve(__dirname, '..');
const DRY_RUN       = process.argv.includes('--dry-run');

const CAF_CLIENT_ID     = process.env.CAF_CLIENT_ID;
const CAF_CLIENT_SECRET = process.env.CAF_CLIENT_SECRET;
const SERPRO_TOKEN_URL  = 'https://apigateway.serpro.gov.br/token';
const CAF_BASE_URL      = 'https://apigateway.serpro.gov.br/caf/v1';

// ── helpers ──────────────────────────────────────────────────────────────────

function runSQL(sql) {
  const tmpFile = path.join(os.tmpdir(), `rotas_caf_${Date.now()}.sql`);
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

async function getToken() {
  if (!CAF_CLIENT_ID || !CAF_CLIENT_SECRET) {
    throw new Error(
      'CAF_CLIENT_ID e CAF_CLIENT_SECRET são obrigatórios.\n' +
      'Registre em: https://appdesenvolvimento.serpro.gov.br/'
    );
  }
  const creds = Buffer.from(`${CAF_CLIENT_ID}:${CAF_CLIENT_SECRET}`).toString('base64');
  const res = await fetch(SERPRO_TOKEN_URL, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${creds}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials',
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) throw new Error(`Token HTTP ${res.status}: ${await res.text()}`);
  const data = await res.json();
  return data.access_token;
}

async function cafGet(path, token) {
  try {
    const res = await fetch(`${CAF_BASE_URL}${path}`, {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(8000),
    });
    if (res.status === 404) return null;
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

function extrairNumMembros(data) {
  // Múltiplos nomes possíveis dependendo da versão da API
  return data?.quantidadeAssociados
    ?? data?.qtdAssociados
    ?? data?.qtd_membros
    ?? data?.numeroDeMembros
    ?? data?.totalAssociados
    ?? null;
}

function extrairRendaMedia(data) {
  return data?.rendaMedia
    ?? data?.rendaMediaFamiliar
    ?? data?.renda_media
    ?? data?.vlRendaMedia
    ?? data?.rendaMediaMensal
    ?? null;
}

// ── main ─────────────────────────────────────────────────────────────────────

async function main() {
  console.log('🔍 Buscando atores com CPF/CNPJ no banco...');

  const dbResult = runSQL(
    `SELECT id, nome, cpf_cnpj FROM atores
     WHERE ativo = true AND cpf_cnpj IS NOT NULL AND trim(cpf_cnpj) != ''
     ORDER BY id`
  );
  const rows = dbResult?.rows ?? [];

  if (rows.length === 0) {
    console.log('Nenhum ator com CPF/CNPJ encontrado.');
    return;
  }

  console.log(`📋 ${rows.length} atores para consultar na CAF.`);
  if (DRY_RUN) console.log('⚠️  DRY RUN — nenhuma atualização será gravada.\n');

  let token;
  try {
    console.log('\n🔑 Obtendo token SERPRO...');
    token = await getToken();
    console.log('✓ Token obtido.\n');
  } catch (err) {
    console.error(`✗ ${err.message}`);
    process.exit(1);
  }

  let atualizados = 0;
  let naoCadastrados = 0;
  let erros = 0;

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const doc = row.cpf_cnpj.replace(/\D/g, '');
    const label = row.nome.substring(0, 42).padEnd(42);

    process.stdout.write(`  [${String(i + 1).padStart(3)}/${rows.length}] ${label} `);

    let numMembros = null;
    let rendaMedia = null;

    if (doc.length === 14) {
      const org = await cafGet(`/organizacoes/${doc}`, token);
      if (org) {
        numMembros = extrairNumMembros(org);
        rendaMedia = extrairRendaMedia(org);
        process.stdout.write('CNPJ ✓');
      } else {
        naoCadastrados++;
        process.stdout.write('CNPJ — não cadastrado na CAF');
      }
    } else if (doc.length === 11) {
      const up = await cafGet(`/unidades-produtoras/${doc}`, token);
      if (up) {
        rendaMedia = extrairRendaMedia(up);
        process.stdout.write('CPF ✓');
      } else {
        naoCadastrados++;
        process.stdout.write('CPF — não cadastrado na CAF');
      }
    } else {
      erros++;
      process.stdout.write(`? documento inválido (${doc.length} dígitos)`);
    }

    const sets = [];
    if (numMembros !== null && !isNaN(Number(numMembros))) sets.push(`num_membros = ${Math.round(Number(numMembros))}`);
    if (rendaMedia !== null && !isNaN(Number(rendaMedia))) sets.push(`renda_media = ${parseFloat(Number(rendaMedia).toFixed(2))}`);

    if (sets.length > 0) {
      if (!DRY_RUN) runSQL(`UPDATE atores SET ${sets.join(', ')} WHERE id = ${row.id};`);
      atualizados++;
      process.stdout.write(` → ${sets.join(', ')}`);
    }

    process.stdout.write('\n');

    if (i < rows.length - 1) await sleep(200);
  }

  console.log(`\n✅ ${atualizados} atualizados, ${naoCadastrados} não encontrados, ${erros} erro(s).`);
  if (DRY_RUN) console.log('(nenhuma alteração gravada — rode sem --dry-run para aplicar)');
  console.log('\n🎉 Sincronização CAF concluída!');
}

main().catch(err => { console.error('Erro:', err.message); process.exit(1); });

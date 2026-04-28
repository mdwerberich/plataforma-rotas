const { execSync } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path');
const SUPABASE_BIN = 'C:/Users/rwerb/AppData/Local/npm-cache/_npx/aa8e5c70f9d8d161/node_modules/supabase/bin/supabase.exe';
const WORKDIR = path.resolve(__dirname, '..');

function runSQL(sql) {
  const tmp = path.join(os.tmpdir(), 'check_' + Date.now() + '.sql');
  fs.writeFileSync(tmp, sql, 'utf8');
  try {
    const r = execSync(`"${SUPABASE_BIN}" db query --workdir "${WORKDIR}" --linked --file "${tmp}"`, {encoding:'utf8', maxBuffer: 20*1024*1024});
    try { return JSON.parse(r); } catch { return r; }
  } finally { fs.unlinkSync(tmp); }
}

const atores = runSQL(`SELECT a.id, a.nome, a.cpf_cnpj, a.num_membros, a.renda_media, at.nome as tipo FROM atores a LEFT JOIN ator_tipos at ON at.id = a.tipo WHERE a.ativo = true ORDER BY a.id`);
console.log('=== ATORES ===');
console.log(JSON.stringify(atores.rows, null, 2));

const prod = runSQL('SELECT COUNT(*) as total, SUM(valor) as valor_total FROM producao');
console.log('\n=== PRODUCAO ===');
console.log(JSON.stringify(prod.rows));

const produtos = runSQL('SELECT id, nome FROM produtos ORDER BY id');
console.log('\n=== PRODUTOS ===');
console.log(JSON.stringify(produtos.rows));

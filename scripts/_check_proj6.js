const { execSync } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path');
const SUPABASE_BIN = 'C:/Users/rwerb/AppData/Local/npm-cache/_npx/aa8e5c70f9d8d161/node_modules/supabase/bin/supabase.exe';
const WORKDIR = path.resolve(__dirname, '..');
function runSQL(sql) {
  const tmp = path.join(os.tmpdir(), 'chk_' + Date.now() + '.sql');
  fs.writeFileSync(tmp, sql, 'utf8');
  try {
    const r = execSync(`"${SUPABASE_BIN}" db query --workdir "${WORKDIR}" --linked --file "${tmp}"`, {encoding:'utf8', maxBuffer:5*1024*1024});
    try { return JSON.parse(r); } catch { return r; }
  } finally { fs.unlinkSync(tmp); }
}

// Confirma id da Rota do Mel
const r = runSQL(`SELECT id, nome FROM rotas WHERE nome ILIKE '%mel%'`);
console.log('Rota do Mel:', JSON.stringify(r?.rows));

// Conta o que será deletado vs atualizado
const r2 = runSQL(`
  SELECT 
    COUNT(*) FILTER (WHERE id IN (1414, 2053)) as a_deletar,
    COUNT(*) FILTER (WHERE id NOT IN (1414, 2053)) as a_vincular_mel
  FROM projetos WHERE id_rota IS NULL
`);
console.log('Resumo operação:', JSON.stringify(r2?.rows));

const { execSync } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path');
const SUPABASE_BIN = 'C:/Users/rwerb/AppData/Local/npm-cache/_npx/aa8e5c70f9d8d161/node_modules/supabase/bin/supabase.exe';
const WORKDIR = path.resolve(__dirname, '..');
function runSQL(sql) {
  const tmp = path.join(os.tmpdir(), 'cur_' + Date.now() + '.sql');
  fs.writeFileSync(tmp, sql, 'utf8');
  try {
    const r = execSync(`"${SUPABASE_BIN}" db query --workdir "${WORKDIR}" --linked --file "${tmp}"`, {encoding:'utf8', maxBuffer:5*1024*1024});
    try { return JSON.parse(r); } catch { return r; }
  } finally { fs.unlinkSync(tmp); }
}

// 1. Deleta os dois lixos
console.log('1. Deletando registros inválidos (ids 1414 e 2053)...');
runSQL(`DELETE FROM projetos WHERE id IN (1414, 2053)`);
console.log('   OK');

// 2. Vincula os 141 restantes à Rota do Mel
console.log('2. Vinculando 141 projetos à Rota do Mel (id_rota=12)...');
runSQL(`UPDATE projetos SET id_rota = 12 WHERE id_rota IS NULL`);
console.log('   OK');

// 3. Verifica resultado
const r = runSQL(`
  SELECT
    COUNT(*) as total,
    COUNT(*) FILTER (WHERE id_rota IS NULL) as sem_rota,
    COUNT(*) FILTER (WHERE id_rota = 12) as rota_mel
  FROM projetos
`);
console.log('\n=== RESULTADO FINAL ===');
console.log(JSON.stringify(r?.rows, null, 2));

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
const r = runSQL(`SELECT column_name, data_type FROM information_schema.columns WHERE table_name='publicacoes' AND table_schema='public' ORDER BY ordinal_position`);
console.log('colunas publicacoes:', JSON.stringify(r?.rows, null, 2));
const r2 = runSQL(`SELECT count(*) total FROM publicacoes`);
console.log('total:', JSON.stringify(r2?.rows));
const r3 = runSQL(`SELECT id, titulo, tipo FROM publicacoes LIMIT 5`);
console.log('amostra:', JSON.stringify(r3?.rows, null, 2));

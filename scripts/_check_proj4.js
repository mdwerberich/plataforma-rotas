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

const r1 = runSQL(`SELECT count(*) as sem_rota FROM projetos WHERE id_rota IS NULL`);
console.log('Sem rota:', JSON.stringify(r1?.rows));

const r2 = runSQL(`SELECT count(*) as com_rota FROM projetos WHERE id_rota IS NOT NULL`);
console.log('Com rota:', JSON.stringify(r2?.rows));

const r3 = runSQL(`
  SELECT id, nome, status, id_polo
  FROM projetos WHERE id_rota IS NULL
  ORDER BY nome LIMIT 20
`);
console.log('Amostra sem rota:', JSON.stringify(r3?.rows, null, 2));

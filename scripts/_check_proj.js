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

const r1 = runSQL(`SELECT count(*) as total FROM projetos`);
console.log('projetos count:', JSON.stringify(r1?.rows ?? r1));

const r2 = runSQL(`SELECT id, nome, status FROM projetos LIMIT 5`);
console.log('amostra projetos:', JSON.stringify(r2?.rows ?? r2));

const r3 = runSQL(`SELECT count(*) as total FROM eixos`);
console.log('eixos count:', JSON.stringify(r3?.rows ?? r3));

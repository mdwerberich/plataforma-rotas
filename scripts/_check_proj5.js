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

// Todos os sem rota — completo
const r1 = runSQL(`
  SELECT id, nome, status, id_polo, objetivo, vl_previsto, vl_executado, created_at
  FROM projetos WHERE id_rota IS NULL
  ORDER BY nome, id
`);
console.log('=== TODOS SEM ROTA ===');
console.log(JSON.stringify(r1?.rows, null, 2));

// Agrupamento por nome para ver padrões
const r2 = runSQL(`
  SELECT nome, count(*) as qtd, 
         count(id_polo) as tem_polo,
         count(objetivo) as tem_objetivo,
         count(vl_previsto) as tem_valor
  FROM projetos WHERE id_rota IS NULL
  GROUP BY nome ORDER BY qtd DESC
`);
console.log('\n=== AGRUPADO POR NOME ===');
console.log(JSON.stringify(r2?.rows, null, 2));

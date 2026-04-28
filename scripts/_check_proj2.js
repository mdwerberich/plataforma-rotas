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

// Simula a query exata que o app faz (com sort_key e FKs)
const r = runSQL(`
  SELECT p.*, r.nome as rota_nome, po.nome as polo_nome, e.nome as eixo_nome, p.sort_key
  FROM projetos p
  LEFT JOIN rotas r ON r.id = p.id_rota
  LEFT JOIN polos po ON po.id = p.id_polo
  LEFT JOIN eixos e ON e.id = p.id_eixo
  ORDER BY p.sort_key
  LIMIT 5
`);
console.log('Query simulada (5 primeiros):');
console.log(JSON.stringify(r?.rows ?? r, null, 2));

// Verifica se sort_key tem valores
const r2 = runSQL(`SELECT sort_key, status, nome FROM projetos LIMIT 3`);
console.log('\nSort_key sample:');
console.log(JSON.stringify(r2?.rows ?? r2, null, 2));

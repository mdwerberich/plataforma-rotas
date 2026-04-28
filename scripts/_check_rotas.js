const { execSync } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path');
const SUPABASE_BIN = 'C:/Users/rwerb/AppData/Local/npm-cache/_npx/aa8e5c70f9d8d161/node_modules/supabase/bin/supabase.exe';
const WORKDIR = path.resolve(__dirname, '..');

function runSQL(sql) {
  const tmp = path.join(os.tmpdir(), 'chk_' + Date.now() + '.sql');
  fs.writeFileSync(tmp, sql, 'utf8');
  try {
    const r = execSync(`"${SUPABASE_BIN}" db query --workdir "${WORKDIR}" --linked --file "${tmp}"`, {encoding:'utf8', maxBuffer:20*1024*1024});
    try { return JSON.parse(r); } catch { return r; }
  } finally { fs.unlinkSync(tmp); }
}

const docStats = runSQL(`
  SELECT
    COUNT(*) FILTER (WHERE length(regexp_replace(cpf_cnpj,'[^0-9]','','g')) = 11) as cpf_count,
    COUNT(*) FILTER (WHERE length(regexp_replace(cpf_cnpj,'[^0-9]','','g')) = 14) as cnpj_count,
    COUNT(*) FILTER (WHERE cpf_cnpj IS NULL OR trim(cpf_cnpj) = '') as sem_doc,
    COUNT(*) as total
  FROM atores WHERE ativo = true
`);
console.log('=== DOCUMENTOS ===');
console.log(JSON.stringify(docStats.rows[0], null, 2));

const rotas = runSQL(`SELECT id, nome FROM rotas WHERE ativo = true ORDER BY id`);
console.log('\n=== ROTAS ===');
console.log(JSON.stringify(rotas.rows, null, 2));

const poloMun = runSQL(`
  SELECT p.id as polo_id, p.nome as polo_nome, p.id_rota,
         m.id as mun_id, m.nome as mun_nome, m.cd_ibge,
         m.populacao, m.renda_media_pop
  FROM polos p
  JOIN municipios m ON m.id = p.id_sede_municipio
  WHERE p.ativo = true ORDER BY p.id_rota, p.id
`);
console.log('\n=== POLOS + MUNICÍPIOS ===');
console.log(JSON.stringify(poloMun.rows, null, 2));

const atorPolo = runSQL(`
  SELECT ap.id_polo, COUNT(DISTINCT ap.id_ator) as total_atores,
         COUNT(DISTINCT ap.id_ator) FILTER (
           WHERE length(regexp_replace(a.cpf_cnpj,'[^0-9]','','g')) = 14
         ) as org_cnpj,
         COUNT(DISTINCT ap.id_ator) FILTER (
           WHERE length(regexp_replace(a.cpf_cnpj,'[^0-9]','','g')) = 11
         ) as ind_cpf
  FROM ator_polo ap
  JOIN atores a ON a.id = ap.id_ator
  WHERE a.ativo = true
  GROUP BY ap.id_polo ORDER BY ap.id_polo
`);
console.log('\n=== ATORES POR POLO ===');
console.log(JSON.stringify(atorPolo.rows, null, 2));

"""
Migration script: SQL Server (DSROTAS) → Supabase PostgreSQL
Run: python migrate.py
Generates: migration_data.sql  (paste in Supabase SQL Editor)
"""

import subprocess, re, sys
from datetime import datetime

SA_PASS = "RotasMigrate@2024"
CONTAINER = "sqlserver-rotas"
DB = "DSROTAS"

def sqlcmd(query):
    query = query.replace('"', '\\"')
    result = subprocess.run(
        ["docker", "exec", CONTAINER, "bash", "-c",
         f'/opt/mssql-tools18/bin/sqlcmd -S localhost -U SA -P "{SA_PASS}" -No -d {DB} -W -s"|" -Q "{query}"'],
        capture_output=True, text=True, encoding="utf-8", errors="replace"
    )
    lines = result.stdout.strip().split("\n")
    if len(lines) < 2:
        return []
    header = [h.strip() for h in lines[0].split("|")]
    rows = []
    for line in lines[2:]:
        if not line.strip() or line.startswith("(") or line.startswith("-"):
            continue
        parts = [p.strip() for p in line.split("|")]
        if len(parts) == len(header):
            rows.append(dict(zip(header, parts)))
    return rows

def esc(val):
    """Escape a value for PostgreSQL INSERT."""
    if val is None or val == "NULL" or val == "":
        return "NULL"
    val = str(val)
    val = val.replace("'", "''")
    return f"'{val}'"

def num(val):
    if val is None or val == "NULL" or val == "":
        return "NULL"
    try:
        f = float(val)
        return str(int(f)) if f == int(f) else str(f)
    except:
        return "NULL"

def strip_html(val):
    """Remove HTML tags and decode HTML entities (including all Portuguese characters)."""
    if not val or val == "NULL":
        return ""
    val = re.sub(r'<[^>]+>', ' ', val)
    # entidades numéricas (decimal e hex)
    val = re.sub(r'&#x([0-9a-fA-F]+);', lambda m: chr(int(m.group(1), 16)), val)
    val = re.sub(r'&#(\d+);', lambda m: chr(int(m.group(1))), val)
    # entidades nomeadas — vogais com acento minúsculas
    ENTITIES = {
        '&aacute;': 'á', '&acirc;': 'â', '&agrave;': 'à', '&atilde;': 'ã', '&auml;': 'ä',
        '&eacute;': 'é', '&ecirc;': 'ê', '&egrave;': 'è', '&euml;': 'ë',
        '&iacute;': 'í', '&icirc;': 'î', '&igrave;': 'ì', '&iuml;': 'ï',
        '&oacute;': 'ó', '&ocirc;': 'ô', '&ograve;': 'ò', '&otilde;': 'õ', '&ouml;': 'ö',
        '&uacute;': 'ú', '&ucirc;': 'û', '&ugrave;': 'ù', '&uuml;': 'ü',
        '&ccedil;': 'ç', '&ntilde;': 'ñ',
        # maiúsculas
        '&Aacute;': 'Á', '&Acirc;': 'Â', '&Agrave;': 'À', '&Atilde;': 'Ã', '&Auml;': 'Ä',
        '&Eacute;': 'É', '&Ecirc;': 'Ê', '&Egrave;': 'È',
        '&Iacute;': 'Í', '&Icirc;': 'Î',
        '&Oacute;': 'Ó', '&Ocirc;': 'Ô', '&Otilde;': 'Õ',
        '&Uacute;': 'Ú', '&Ucirc;': 'Û',
        '&Ccedil;': 'Ç', '&Ntilde;': 'Ñ',
        # pontuação e outros
        '&nbsp;': ' ', '&amp;': '&', '&lt;': '<', '&gt;': '>',
        '&apos;': "'", '&quot;': '"',
        '&rsquo;': "'", '&lsquo;': "'", '&rdquo;': '"', '&ldquo;': '"',
        '&mdash;': '—', '&ndash;': '–', '&hellip;': '…',
    }
    for entity, char in ENTITIES.items():
        val = val.replace(entity, char)
    # remove entidades desconhecidas restantes
    val = re.sub(r'&\w+;', '', val)
    val = re.sub(r'\s+', ' ', val).strip()
    return val

def out(f, sql):
    f.write(sql + "\n")

print("Starting migration...")

with open("migration_data.sql", "w", encoding="utf-8") as f:
    f.write("-- ROTAS Migration: SQL Server → Supabase\n")
    f.write(f"-- Generated: {datetime.now().isoformat()}\n\n")
    f.write("begin;\n\n")

    # ── 1. ESTADOS ──────────────────────────────────────────────
    print("Exporting estados...")
    rows = sqlcmd("SELECT id_estado, ds_estado, ds_sigla FROM dbo.tb_estados ORDER BY id_estado")
    out(f, "-- ESTADOS")
    for r in rows:
        out(f, f"INSERT INTO public.estados (id, nome, sigla) VALUES ({num(r.get('id_estado'))}, {esc(r.get('ds_estado'))}, {esc(r.get('ds_sigla'))}) ON CONFLICT (id) DO NOTHING;")
    if rows:
        max_id = max(int(r.get('id_estado', 0)) for r in rows if r.get('id_estado','').isdigit())
        out(f, f"SELECT setval('public.estados_id_seq', {max_id}, true);")
    out(f, "")

    # ── 2. REGIÕES ───────────────────────────────────────────────
    print("Exporting regioes...")
    rows = sqlcmd("SELECT id_regiao, nm_regiao, ds_regiao FROM rotas.tb_regioes ORDER BY id_regiao")
    out(f, "-- REGIOES")
    for r in rows:
        out(f, f"INSERT INTO public.regioes (id, nome, descricao) VALUES ({num(r.get('id_regiao'))}, {esc(r.get('nm_regiao'))}, {esc(r.get('ds_regiao'))}) ON CONFLICT (id) DO NOTHING;")
    if rows:
        max_id = max(int(r.get('id_regiao', 0)) for r in rows if r.get('id_regiao','').lstrip('-').isdigit())
        out(f, f"SELECT setval('public.regioes_id_seq', {max(max_id,1)}, true);")
    out(f, "")

    # ── 3. MUNICÍPIOS (localidades) ─────────────────────────────
    print("Exporting municipios...")
    rows = sqlcmd("SELECT id_localidade, ds_localidade, id_estado, cd_ibge, ds_cep FROM dbo.tb_localidades ORDER BY id_localidade")
    out(f, "-- MUNICIPIOS")
    for r in rows:
        out(f, f"INSERT INTO public.municipios (id, nome, id_estado, cd_ibge, cep) VALUES ({num(r.get('id_localidade'))}, {esc(r.get('ds_localidade'))}, {num(r.get('id_estado'))}, {esc(r.get('cd_ibge'))}, {esc(r.get('ds_cep'))}) ON CONFLICT (id) DO NOTHING;")
    if rows:
        max_id = max(int(r.get('id_localidade', 0)) for r in rows if r.get('id_localidade','').isdigit())
        out(f, f"SELECT setval('public.municipios_id_seq', {max_id}, true);")
    out(f, "")

    # ── 4. ROTAS ────────────────────────────────────────────────
    # Rota name derived from first polo linked to it; ds_rota is HTML description
    print("Exporting rotas...")
    rows = sqlcmd("""SELECT r.id_rota,
        (SELECT TOP 1 p.nm_polo FROM rotas.tb_polos p WHERE p.id_rota = r.id_rota ORDER BY p.id_polo) AS nm_rota,
        r.ds_rota
        FROM rotas.tb_rotas r ORDER BY r.id_rota""")
    out(f, "-- ROTAS")
    for r in rows:
        nm_raw = r.get('nm_rota', '')
        nome = nm_raw if nm_raw and nm_raw != 'NULL' else f"Rota {r.get('id_rota','')}"
        descricao = strip_html(r.get('ds_rota') or '')
        out(f, f"INSERT INTO public.rotas (id, nome, descricao, ativo) VALUES ({num(r.get('id_rota'))}, {esc(nome)}, {esc(descricao)}, true) ON CONFLICT (id) DO NOTHING;")
    if rows:
        max_id = max(int(r.get('id_rota', 0)) for r in rows if r.get('id_rota','').isdigit())
        out(f, f"SELECT setval('public.rotas_id_seq', {max_id}, true);")
    out(f, "")

    # ── 5. POLOS ────────────────────────────────────────────────
    print("Exporting polos...")
    rows = sqlcmd("""SELECT p.id_polo, p.nm_polo, p.ds_polo, p.id_rota, p.id_regiao,
        p.id_sede_localidade, p.qt_associacoes, p.qt_produtores, p.qt_estimativa_familias,
        p.vl_estimativa_producao, p.sn_prioritario, p.cd_polo
        FROM rotas.tb_polos p ORDER BY p.id_polo""")
    out(f, "-- POLOS")
    for r in rows:
        prio = 'true' if r.get('sn_prioritario','0') == '1' else 'false'
        descricao = strip_html(r.get('ds_polo') or '')
        out(f, f"INSERT INTO public.polos (id, nome, descricao, id_rota, id_regiao, id_sede_municipio, qt_associacoes, qt_produtores, qt_familias, vl_estimativa_producao, sn_prioritario, ativo, codigo) VALUES ({num(r.get('id_polo'))}, {esc(r.get('nm_polo'))}, {esc(descricao)}, {num(r.get('id_rota'))}, {num(r.get('id_regiao'))}, {num(r.get('id_sede_localidade'))}, {num(r.get('qt_associacoes'))}, {num(r.get('qt_produtores'))}, {num(r.get('qt_estimativa_familias'))}, {num(r.get('vl_estimativa_producao'))}, {prio}, true, {esc(r.get('cd_polo'))}) ON CONFLICT (id) DO NOTHING;")
    if rows:
        max_id = max(int(r.get('id_polo', 0)) for r in rows if r.get('id_polo','').isdigit())
        out(f, f"SELECT setval('public.polos_id_seq', {max_id}, true);")
    out(f, "")

    # ── 6. TIPOS DE ATOR ────────────────────────────────────────
    print("Exporting ator_tipos...")
    rows = sqlcmd("SELECT id_ator_tipo, nm_ator_tipo, ds_ator_tipo FROM rotas.tb_atores_tipo ORDER BY id_ator_tipo")
    out(f, "-- ATOR_TIPOS")
    for r in rows:
        out(f, f"INSERT INTO public.ator_tipos (id, nome, descricao) VALUES ({num(r.get('id_ator_tipo'))}, {esc(r.get('nm_ator_tipo'))}, {esc(r.get('ds_ator_tipo'))}) ON CONFLICT (id) DO NOTHING;")
    if rows:
        max_id = max(int(r.get('id_ator_tipo', 0)) for r in rows if r.get('id_ator_tipo','').isdigit())
        out(f, f"SELECT setval('public.ator_tipos_id_seq', {max_id}, true);")
    out(f, "")

    # ── 7. ATORES ───────────────────────────────────────────────
    # Atores link to dbo.tb_pf (pessoa física) or dbo.tb_pj (pessoa jurídica)
    print("Exporting atores...")
    rows = sqlcmd("""SELECT a.id_ator,
        COALESCE(pf.nm_pf, pj.ds_nome_pj, a.ds_ator) AS nm_ator,
        a.id_ator_tipo,
        pf.cd_cpf AS cpf,
        pj.ds_cnpj AS cnpj,
        pj.ds_razao_social AS razao_social,
        (SELECT TOP 1 e.ds_email FROM dbo.tb_emails e WHERE e.id_pf = a.id_pf AND a.id_pf IS NOT NULL) AS ds_email,
        (SELECT TOP 1 t.nr_telefone FROM dbo.tb_telefones t WHERE t.id_pf = a.id_pf AND a.id_pf IS NOT NULL) AS nr_telefone
        FROM rotas.tb_atores a
        LEFT JOIN dbo.tb_pf pf ON pf.id_pf = a.id_pf
        LEFT JOIN dbo.tb_pj pj ON pj.id_pj = a.id_pj
        ORDER BY a.id_ator""")
    out(f, "-- ATORES")
    for r in rows:
        cpf_cnpj = r.get('cpf') or r.get('cnpj') or ''
        out(f, f"INSERT INTO public.atores (id, nome, tipo, cpf_cnpj, razao_social, email, telefone, ativo) VALUES ({num(r.get('id_ator'))}, {esc(r.get('nm_ator'))}, {num(r.get('id_ator_tipo'))}, {esc(cpf_cnpj)}, {esc(r.get('razao_social'))}, {esc(r.get('ds_email'))}, {esc(r.get('nr_telefone'))}, true) ON CONFLICT (id) DO NOTHING;")
    if rows:
        max_id = max(int(r.get('id_ator', 0)) for r in rows if r.get('id_ator','').isdigit())
        out(f, f"SELECT setval('public.atores_id_seq', {max_id}, true);")
    out(f, "")

    # ── 8. ATOR <-> POLO ─────────────────────────────────────────
    print("Exporting ator_polo...")
    rows = sqlcmd("SELECT id_ator, id_polo, ds_obs FROM rotas.ta_atores_polos ORDER BY id_ator, id_polo")
    out(f, "-- ATOR_POLO")
    for r in rows:
        out(f, f"INSERT INTO public.ator_polo (id_ator, id_polo, obs) VALUES ({num(r.get('id_ator'))}, {num(r.get('id_polo'))}, {esc(r.get('ds_obs'))}) ON CONFLICT DO NOTHING;")
    out(f, "")

    # ── 9. EIXOS ────────────────────────────────────────────────
    print("Exporting eixos...")
    rows = sqlcmd("SELECT id_eixo, nm_eixo, ds_eixo FROM rotas.tb_eixos ORDER BY id_eixo")
    out(f, "-- EIXOS")
    for r in rows:
        out(f, f"INSERT INTO public.eixos (id, nome, descricao) VALUES ({num(r.get('id_eixo'))}, {esc(r.get('nm_eixo'))}, {esc(r.get('ds_eixo'))}) ON CONFLICT (id) DO NOTHING;")
    if rows:
        max_id = max(int(r.get('id_eixo', 0)) for r in rows if r.get('id_eixo','').isdigit())
        out(f, f"SELECT setval('public.eixos_id_seq', {max_id}, true);")
    out(f, "")

    # ── 10. PROJETOS ─────────────────────────────────────────────
    # Projects link to id_polo; join to get id_rota via polo
    print("Exporting projetos...")
    rows = sqlcmd("""SELECT p.id_projeto, p.nm_projeto, p.cd_projeto,
        p.ds_objetivo, p.id_polo, po.id_rota, p.id_eixo,
        p.id_projeto_status,
        p.dt_inicio, p.dt_fim,
        p.vl_projeto,
        p.ds_situacao, p.ds_proponente
        FROM dbo.tb_cs_projetos p
        LEFT JOIN rotas.tb_polos po ON po.id_polo = p.id_polo
        ORDER BY p.id_projeto""")
    out(f, "-- PROJETOS")
    status_map = {1: 'planejamento', 2: 'em_execucao', 3: 'concluido', 4: 'concluido', 5: 'suspenso', 6: 'cancelado'}
    for r in rows:
        st_id = int(r.get('id_projeto_status') or 1) if (r.get('id_projeto_status') or '').isdigit() else 1
        status = status_map.get(st_id, 'planejamento')
        out(f, f"INSERT INTO public.projetos (id, nome, codigo, objetivo, id_rota, id_polo, id_eixo, status, periodo_inicio, periodo_fim, vl_previsto, justificativa, beneficiarios) VALUES ({num(r.get('id_projeto'))}, {esc(r.get('nm_projeto'))}, {esc(r.get('cd_projeto'))}, {esc(r.get('ds_objetivo'))}, {num(r.get('id_rota'))}, {num(r.get('id_polo'))}, {num(r.get('id_eixo'))}, {esc(status)}, {esc(r.get('dt_inicio'))}, {esc(r.get('dt_fim'))}, {num(r.get('vl_projeto'))}, {esc(r.get('ds_situacao'))}, {esc(r.get('ds_proponente'))}) ON CONFLICT (id) DO NOTHING;")
    if rows:
        max_id = max(int(r.get('id_projeto', 0)) for r in rows if r.get('id_projeto','').isdigit())
        out(f, f"SELECT setval('public.projetos_id_seq', {max_id}, true);")
    out(f, "")

    # ── 11. PRODUTOS ─────────────────────────────────────────────
    print("Exporting produtos...")
    rows = sqlcmd("SELECT id_produto, nm_produto, ds_obs FROM rotas.tb_produtos ORDER BY id_produto")
    out(f, "-- PRODUTOS")
    for r in rows:
        out(f, f"INSERT INTO public.produtos (id, nome, descricao, ativo) VALUES ({num(r.get('id_produto'))}, {esc(r.get('nm_produto'))}, {esc(r.get('ds_obs'))}, true) ON CONFLICT (id) DO NOTHING;")
    if rows:
        max_id = max(int(r.get('id_produto', 0)) for r in rows if r.get('id_produto','').isdigit())
        out(f, f"SELECT setval('public.produtos_id_seq', {max_id}, true);")
    out(f, "")

    # ── 12. PUBLICAÇÕES ──────────────────────────────────────────
    print("Exporting publicacoes...")
    rows = sqlcmd("""SELECT p.id_publicacao, p.nm_titulo, p.ds_ementa,
        p.dt_inicio, p.id_tipo_publicacao, p.id_rota, p.id_polo
        FROM dbo.tb_pj_publicacoes p
        WHERE p.sn_ativo = 1
        ORDER BY p.id_publicacao""")
    out(f, "-- PUBLICACOES")
    for r in rows:
        tipo_id = r.get('id_tipo_publicacao', '1')
        tipo = 'publicacao' if tipo_id == '2' else 'noticia'
        conteudo = strip_html(r.get('ds_ementa') or '') or strip_html(r.get('nm_titulo') or '') or 'Sem conteúdo'
        out(f, f"INSERT INTO public.publicacoes (id, titulo, conteudo, tipo, published_at) VALUES ({num(r.get('id_publicacao'))}, {esc(r.get('nm_titulo'))}, {esc(conteudo)}, {esc(tipo)}, {esc(r.get('dt_inicio'))}) ON CONFLICT (id) DO NOTHING;")
    if rows:
        max_id = max(int(r.get('id_publicacao', 0)) for r in rows if r.get('id_publicacao','').isdigit())
        out(f, f"SELECT setval('public.publicacoes_id_seq', {max_id}, true);")
    out(f, "")

    f.write("commit;\n")
    print("Done! File: migration_data.sql")

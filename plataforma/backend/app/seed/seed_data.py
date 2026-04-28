"""
Seed data for the Plataforma Digital ROTAS.
Run via: python -m app.seed.seed_data
Or it's called on startup if the DB is empty.
"""
import asyncio
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.core.database import AsyncSessionLocal
from app.core.security import get_password_hash
from app.models.usuario import Usuario
from app.models.regiao import Regiao, Estado
from app.models.municipio import Municipio
from app.models.rota import Rota
from app.models.polo import Polo
from app.models.ator import AtorTipo, Ator, AtorPolo
from app.models.projeto import Eixo, Projeto
from app.models.publicacao import Publicacao
from datetime import datetime, timezone


async def seed(db: AsyncSession) -> None:
    # Check if already seeded
    existing = await db.execute(select(Usuario).where(Usuario.email == "admin@rotas.gov.br"))
    if existing.scalar_one_or_none():
        return

    print("Seeding database...")

    # ── Usuário Admin ────────────────────────────────────────────────────────
    admin = Usuario(
        nome="Administrador ROTAS",
        email="admin@rotas.gov.br",
        hashed_password=get_password_hash("Admin@123"),
        role="admin_mdr",
        ativo=True,
    )
    db.add(admin)

    coordenador = Usuario(
        nome="Coordenador Nacional",
        email="coordenador@rotas.gov.br",
        hashed_password=get_password_hash("Coord@123"),
        role="coordenador",
        ativo=True,
    )
    db.add(coordenador)
    await db.flush()

    # ── Estados ──────────────────────────────────────────────────────────────
    estados_data = [
        {"nome": "Pará", "sigla": "PA", "ddd": "91", "cd_ibge": "15"},
        {"nome": "Amazonas", "sigla": "AM", "ddd": "92", "cd_ibge": "13"},
        {"nome": "Bahia", "sigla": "BA", "ddd": "71", "cd_ibge": "29"},
        {"nome": "Minas Gerais", "sigla": "MG", "ddd": "31", "cd_ibge": "31"},
        {"nome": "São Paulo", "sigla": "SP", "ddd": "11", "cd_ibge": "35"},
        {"nome": "Rio de Janeiro", "sigla": "RJ", "ddd": "21", "cd_ibge": "33"},
        {"nome": "Ceará", "sigla": "CE", "ddd": "85", "cd_ibge": "23"},
        {"nome": "Mato Grosso do Sul", "sigla": "MS", "ddd": "67", "cd_ibge": "50"},
        {"nome": "Goiás", "sigla": "GO", "ddd": "62", "cd_ibge": "52"},
        {"nome": "Maranhão", "sigla": "MA", "ddd": "98", "cd_ibge": "21"},
    ]
    estados = {}
    for e_data in estados_data:
        estado = Estado(**e_data)
        db.add(estado)
        estados[e_data["sigla"]] = estado
    await db.flush()

    # ── Municípios (capitais) ─────────────────────────────────────────────────
    municipios_data = [
        {"nome": "Belém", "sigla": "PA", "cd_ibge": "1501402", "lat": -1.4558, "lon": -48.5039},
        {"nome": "Manaus", "sigla": "AM", "cd_ibge": "1302603", "lat": -3.1190, "lon": -60.0217},
        {"nome": "Salvador", "sigla": "BA", "cd_ibge": "2927408", "lat": -12.9714, "lon": -38.5014},
        {"nome": "Belo Horizonte", "sigla": "MG", "cd_ibge": "3106200", "lat": -19.9167, "lon": -43.9345},
        {"nome": "São Paulo", "sigla": "SP", "cd_ibge": "3550308", "lat": -23.5505, "lon": -46.6333},
        {"nome": "Rio de Janeiro", "sigla": "RJ", "cd_ibge": "3304557", "lat": -22.9068, "lon": -43.1729},
        {"nome": "Fortaleza", "sigla": "CE", "cd_ibge": "2304400", "lat": -3.7172, "lon": -38.5433},
        {"nome": "Campo Grande", "sigla": "MS", "cd_ibge": "5002704", "lat": -20.4697, "lon": -54.6201},
        {"nome": "Goiânia", "sigla": "GO", "cd_ibge": "5208707", "lat": -16.6869, "lon": -49.2648},
        {"nome": "São Luís", "sigla": "MA", "cd_ibge": "2111300", "lat": -2.5297, "lon": -44.3028},
        # Interior municipalities
        {"nome": "Santarém", "sigla": "PA", "cd_ibge": "1506807", "lat": -2.4437, "lon": -54.7082},
        {"nome": "Altamira", "sigla": "PA", "cd_ibge": "1500602", "lat": -3.2038, "lon": -52.2060},
        {"nome": "Marabá", "sigla": "PA", "cd_ibge": "1504208", "lat": -5.3686, "lon": -49.1178},
        {"nome": "Ilhéus", "sigla": "BA", "cd_ibge": "2913606", "lat": -14.7889, "lon": -39.0492},
        {"nome": "Juiz de Fora", "sigla": "MG", "cd_ibge": "3136702", "lat": -21.7642, "lon": -43.3503},
    ]
    municipios = {}
    for m_data in municipios_data:
        sigla = m_data.pop("sigla")
        municipio = Municipio(id_estado=estados[sigla].id, **m_data)
        db.add(municipio)
        municipios[m_data["nome"]] = municipio
    await db.flush()

    # ── Regiões ──────────────────────────────────────────────────────────────
    regiao_norte = Regiao(
        nome="Região Norte Amazônica",
        descricao="Abrange os estados do Pará e Amazonas, com foco em produtos florestais e pesca.",
        nr_habitantes=12000000,
    )
    regiao_norte.estados = [estados["PA"], estados["AM"]]
    db.add(regiao_norte)

    regiao_nordeste = Regiao(
        nome="Região Nordeste Produtiva",
        descricao="Fruticultura irrigada, mel e aquicultura do semiárido ao litoral.",
        nr_habitantes=57000000,
    )
    regiao_nordeste.estados = [estados["BA"], estados["CE"], estados["MA"]]
    db.add(regiao_nordeste)

    regiao_centro = Regiao(
        nome="Região Centro-Oeste e Sudeste",
        descricao="Produção leiteira, carne ovina e agroindústria.",
        nr_habitantes=80000000,
    )
    regiao_centro.estados = [estados["MG"], estados["SP"], estados["RJ"], estados["MS"], estados["GO"]]
    db.add(regiao_centro)
    await db.flush()

    # ── Rotas ────────────────────────────────────────────────────────────────
    rotas_data = [
        {"nome": "Rota da Biodiversidade", "projeto_area": "biodiversidade",
         "descricao": "Rota que integra produtos e serviços da sociobiodiversidade amazônica, valorizando povos e comunidades tradicionais."},
        {"nome": "Rota do Açaí", "projeto_area": "acai",
         "descricao": "Cadeia produtiva do açaí no estado do Pará, da colheita ao mercado nacional e internacional."},
        {"nome": "Rota do Cacau", "projeto_area": "cacau",
         "descricao": "Produção sustentável de cacau fino de aroma na Bahia e Amazônia, com foco em chocolate premium."},
        {"nome": "Rota do Mel", "projeto_area": "mel",
         "descricao": "Apicultura e meliponicultura no Nordeste, integrando pequenos produtores em mercados gourmet."},
        {"nome": "Rota do Leite", "projeto_area": "leite",
         "descricao": "Cadeia produtiva leiteira no Sudeste e Centro-Oeste, com foco em inovação e qualidade."},
        {"nome": "Rota do Cordeiro", "projeto_area": "cordeiro",
         "descricao": "Produção de ovinos no Nordeste, promovendo o cordeiro do semiárido com indicação geográfica."},
        {"nome": "Rota da Fruticultura", "projeto_area": "fruticultura",
         "descricao": "Frutas tropicais do Vale do São Francisco e litoral nordestino para exportação."},
        {"nome": "Rota do Peixe", "projeto_area": "peixe",
         "descricao": "Aquicultura e pesca artesanal integradas em toda a bacia amazônica e litoral maranhense."},
    ]
    rotas = {}
    for r_data in rotas_data:
        rota = Rota(**r_data, ativo=True, created_by=admin.id)
        db.add(rota)
        rotas[r_data["nome"]] = rota
    await db.flush()

    # ── Eixos ────────────────────────────────────────────────────────────────
    eixos_data = [
        {"nome": "Estruturação Produtiva", "descricao": "Organização das cadeias produtivas e fortalecimento associativo"},
        {"nome": "Acesso a Mercados", "descricao": "Comercialização, marketing territorial e exportação"},
        {"nome": "Inovação e Tecnologia", "descricao": "Pesquisa, desenvolvimento e transferência tecnológica"},
        {"nome": "Infraestrutura", "descricao": "Estradas, armazéns, energia e logística"},
        {"nome": "Crédito e Financiamento", "descricao": "Instrumentos financeiros para produtores e agroindústrias"},
    ]
    eixos = {}
    for e_data in eixos_data:
        eixo = Eixo(**e_data)
        db.add(eixo)
        eixos[e_data["nome"]] = eixo
    await db.flush()

    # ── Tipos de Ator ────────────────────────────────────────────────────────
    tipos_data = [
        {"nome": "Associação", "descricao": "Associação de produtores rurais ou artesãos"},
        {"nome": "Cooperativa", "descricao": "Cooperativa agropecuária ou de crédito"},
        {"nome": "Produtor Rural", "descricao": "Agricultor familiar ou empresário rural"},
        {"nome": "Empresário", "descricao": "Empresário do agronegócio ou agroindústria"},
        {"nome": "Entidade de Apoio", "descricao": "ONG, SEBRAE, EMBRAPA, institutos de pesquisa"},
        {"nome": "Órgão Público", "descricao": "Prefeitura, governo estadual, autarquia"},
    ]
    tipos = {}
    for t_data in tipos_data:
        tipo = AtorTipo(**t_data)
        db.add(tipo)
        tipos[t_data["nome"]] = tipo
    await db.flush()

    # ── Polos ────────────────────────────────────────────────────────────────
    polo_acai_belem = Polo(
        nome="Polo do Açaí - Região Metropolitana de Belém",
        codigo="PA-ACAI-001",
        id_rota=rotas["Rota do Açaí"].id,
        id_regiao=regiao_norte.id,
        id_sede_municipio=municipios["Belém"].id,
        descricao="Principal polo de beneficiamento e distribuição de açaí do estado do Pará.",
        qt_associacoes=12,
        qt_produtores=480,
        qt_familias=1200,
        vl_estimativa_producao=45000000.0,
        score=8.7,
        sn_prioritario=True,
        ativo=True,
    )
    polo_acai_belem.municipios = [municipios["Belém"], municipios["Santarém"]]
    db.add(polo_acai_belem)

    polo_cacau_ilheus = Polo(
        nome="Polo do Cacau - Sul da Bahia",
        codigo="BA-CACAU-001",
        id_rota=rotas["Rota do Cacau"].id,
        id_regiao=regiao_nordeste.id,
        id_sede_municipio=municipios["Ilhéus"].id,
        descricao="Região cacaueira histórica do sul da Bahia, com foco em cacau fino e chocolates artesanais.",
        qt_associacoes=8,
        qt_produtores=320,
        qt_familias=850,
        vl_estimativa_producao=28000000.0,
        score=7.9,
        sn_prioritario=True,
        ativo=True,
    )
    polo_cacau_ilheus.municipios = [municipios["Ilhéus"], municipios["Salvador"]]
    db.add(polo_cacau_ilheus)

    polo_mel_ce = Polo(
        nome="Polo do Mel - Sertão Cearense",
        codigo="CE-MEL-001",
        id_rota=rotas["Rota do Mel"].id,
        id_regiao=regiao_nordeste.id,
        id_sede_municipio=municipios["Fortaleza"].id,
        descricao="Apicultura no semiárido cearense com alto potencial de exportação.",
        qt_associacoes=15,
        qt_produtores=620,
        qt_familias=1800,
        vl_estimativa_producao=18000000.0,
        score=7.2,
        sn_prioritario=False,
        ativo=True,
    )
    db.add(polo_mel_ce)

    polo_leite_mg = Polo(
        nome="Polo Leiteiro - Zona da Mata Mineira",
        codigo="MG-LEITE-001",
        id_rota=rotas["Rota do Leite"].id,
        id_regiao=regiao_centro.id,
        id_sede_municipio=municipios["Juiz de Fora"].id,
        descricao="Bacia leiteira de alta produtividade com foco em queijos artesanais com certificação.",
        qt_associacoes=20,
        qt_produtores=1200,
        qt_familias=3500,
        vl_estimativa_producao=120000000.0,
        score=9.1,
        sn_prioritario=True,
        ativo=True,
    )
    polo_leite_mg.municipios = [municipios["Juiz de Fora"], municipios["Belo Horizonte"]]
    db.add(polo_leite_mg)

    polo_peixe_pa = Polo(
        nome="Polo do Peixe - Baixo Amazonas",
        codigo="PA-PEIXE-001",
        id_rota=rotas["Rota do Peixe"].id,
        id_regiao=regiao_norte.id,
        id_sede_municipio=municipios["Santarém"].id,
        descricao="Pesca artesanal e aquicultura familiar no Baixo Amazonas com rastreabilidade.",
        qt_associacoes=6,
        qt_produtores=280,
        qt_familias=900,
        vl_estimativa_producao=12000000.0,
        score=6.8,
        sn_prioritario=False,
        ativo=True,
    )
    polo_peixe_pa.municipios = [municipios["Santarém"], municipios["Altamira"]]
    db.add(polo_peixe_pa)
    await db.flush()

    # ── Atores ───────────────────────────────────────────────────────────────
    ator1 = Ator(
        nome="Cooperativa Açaí do Pará",
        tipo=tipos["Cooperativa"].id,
        cpf_cnpj="12.345.678/0001-90",
        razao_social="Cooperativa dos Produtores de Açaí do Estado do Pará LTDA",
        email="contato@acaipara.coop.br",
        telefone="(91) 3201-5000",
        endereco="Av. Doca de Souza Franco, 1234 - Umarizal, Belém/PA",
        ativo=True,
    )
    db.add(ator1)

    ator2 = Ator(
        nome="Associação dos Cacauicultores do Sul da Bahia",
        tipo=tipos["Associação"].id,
        cpf_cnpj="98.765.432/0001-11",
        razao_social="ASSOCACAU - Associação dos Cacauicultores do Sul da Bahia",
        email="assocacau@gmail.com",
        telefone="(73) 3632-1234",
        ativo=True,
    )
    db.add(ator2)

    ator3 = Ator(
        nome="João Silva - Produtor de Mel",
        tipo=tipos["Produtor Rural"].id,
        cpf_cnpj="123.456.789-09",
        email="joao.mel@gmail.com",
        telefone="(85) 99876-5432",
        ativo=True,
    )
    db.add(ator3)
    await db.flush()

    # ── Vincular atores a polos ────────────────────────────────────────────
    db.add(AtorPolo(id_ator=ator1.id, id_polo=polo_acai_belem.id))
    db.add(AtorPolo(id_ator=ator2.id, id_polo=polo_cacau_ilheus.id))
    db.add(AtorPolo(id_ator=ator3.id, id_polo=polo_mel_ce.id))
    await db.flush()

    # ── Projetos ──────────────────────────────────────────────────────────
    from datetime import date

    projeto1 = Projeto(
        codigo="PRJ-PA-2024-001",
        nome="Certificação e Rastreabilidade do Açaí Orgânico",
        objetivo="Implementar sistema de rastreabilidade e obter certificação orgânica para 300 produtores do polo de Belém.",
        id_rota=rotas["Rota do Açaí"].id,
        id_polo=polo_acai_belem.id,
        id_eixo=eixos["Acesso a Mercados"].id,
        status="em_execucao",
        periodo_inicio=date(2024, 3, 1),
        periodo_fim=date(2025, 12, 31),
        vl_previsto=2500000.0,
        vl_executado=890000.0,
        beneficiarios="300 produtores familiares, 12 associações",
        created_by=admin.id,
    )
    db.add(projeto1)

    projeto2 = Projeto(
        codigo="PRJ-BA-2024-001",
        nome="Escola de Chocolateiros do Sul da Bahia",
        objetivo="Capacitar 200 produtores em processamento artesanal de chocolate e gestão de negócio.",
        id_rota=rotas["Rota do Cacau"].id,
        id_polo=polo_cacau_ilheus.id,
        id_eixo=eixos["Inovação e Tecnologia"].id,
        status="planejamento",
        periodo_inicio=date(2025, 1, 1),
        periodo_fim=date(2026, 6, 30),
        vl_previsto=1800000.0,
        vl_executado=0.0,
        beneficiarios="200 produtores, 8 associações",
        created_by=coordenador.id,
    )
    db.add(projeto2)
    await db.flush()

    # ── Publicações ───────────────────────────────────────────────────────
    pub1 = Publicacao(
        titulo="Rota do Açaí recebe investimento de R$ 25 milhões para 2025",
        conteudo=(
            "O Ministério do Desenvolvimento Regional anunciou um pacote de investimentos de R$ 25 milhões "
            "para a Rota do Açaí no estado do Pará. Os recursos serão destinados à modernização das "
            "unidades de beneficiamento, certificação orgânica e acesso a mercados internacionais. "
            "Mais de 480 produtores serão beneficiados diretamente.\n\n"
            "As ações previstas incluem a instalação de câmaras frias, sistemas de rastreabilidade e "
            "capacitação em boas práticas de fabricação. O programa tem previsão de gerar 1.200 novos "
            "empregos diretos na região metropolitana de Belém."
        ),
        tipo="noticia",
        published_at=datetime(2025, 1, 15, 10, 0, tzinfo=timezone.utc),
        created_by=admin.id,
    )
    db.add(pub1)

    pub2 = Publicacao(
        titulo="Cacau fino brasileiro conquista prêmio internacional em Paris",
        conteudo=(
            "Produtores associados à Rota do Cacau no Sul da Bahia conquistaram três medalhas no "
            "Salon du Chocolat de Paris 2024. Os chocolates produzidos com cacau de origem controlada "
            "das regiões de Ilhéus e Una foram reconhecidos pela qualidade sensorial única.\n\n"
            "A conquista reforça o posicionamento do Brasil como produtor de cacau fino de aroma "
            "e abre portas para exportação premium para Europa e Ásia."
        ),
        tipo="noticia",
        published_at=datetime(2024, 11, 20, 14, 30, tzinfo=timezone.utc),
        created_by=admin.id,
    )
    db.add(pub2)

    pub3 = Publicacao(
        titulo="Guia das Rotas de Integração Nacional 2025",
        conteudo=(
            "O Guia das Rotas de Integração Nacional 2025 apresenta um panorama completo das cadeias "
            "produtivas apoiadas pelo programa, com dados atualizados sobre produção, renda gerada e "
            "número de famílias beneficiadas em todo o Brasil.\n\n"
            "Nesta edição, destaque para a expansão da Rota do Mel no Nordeste e a consolidação da "
            "Rota Leiteira no Sudeste, com novos polos e projetos em execução."
        ),
        tipo="publicacao",
        published_at=datetime(2025, 2, 1, 8, 0, tzinfo=timezone.utc),
        created_by=admin.id,
    )
    db.add(pub3)

    await db.flush()
    print("Seed completed successfully.")
    print("Admin credentials: admin@rotas.gov.br / Admin@123")
    print("Coordenador credentials: coordenador@rotas.gov.br / Coord@123")


async def run_seed():
    async with AsyncSessionLocal() as db:
        try:
            await seed(db)
            await db.commit()
        except Exception as e:
            await db.rollback()
            print(f"Seed failed: {e}")
            raise


if __name__ == "__main__":
    asyncio.run(run_seed())

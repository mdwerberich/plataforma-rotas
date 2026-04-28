import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.core.config import settings
from app.core.database import engine
from app.models.base import Base
# Import all models so Base.metadata has them
from app.models import usuario, rota, polo, regiao, municipio, ator, produto, projeto, reuniao, atendimento, publicacao, documento  # noqa: F401

# Routers
from app.routers import (
    auth,
    usuarios,
    rotas,
    polos,
    regioes,
    municipios,
    atores,
    produtos,
    projetos,
    reunioes,
    atendimentos,
    publicacoes,
    documentos,
    dashboard,
    upload,
)
from app.routers.regioes import estados_router
from app.routers.atores import ator_tipos_router, stakeholders_router
from app.routers.produtos import atividades_router
from app.routers.projetos import monitoramentos_router, eixos_router
from app.seed.seed_data import seed


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Create all tables on startup
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    # Create uploads directory
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)

    # Seed initial data
    from app.core.database import AsyncSessionLocal
    async with AsyncSessionLocal() as db:
        try:
            await seed(db)
            await db.commit()
        except Exception as e:
            await db.rollback()
            print(f"Seed warning: {e}")

    yield

    # Cleanup
    await engine.dispose()


app = FastAPI(
    title=settings.APP_NAME,
    description=(
        "API da Plataforma Digital ROTAS — Rotas de Integração Nacional. "
        "Sistema de gestão de cadeias produtivas agrícolas do Brasil."
    ),
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    openapi_url="/api/openapi.json",
    lifespan=lifespan,
)

# CORS — allow all origins for development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount static files for uploads
uploads_dir = settings.UPLOAD_DIR
os.makedirs(uploads_dir, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=uploads_dir), name="uploads")

# ── Register routers ────────────────────────────────────────────────────────
PREFIX = settings.API_V1_PREFIX

app.include_router(auth.router, prefix=PREFIX)
app.include_router(usuarios.router, prefix=PREFIX)
app.include_router(rotas.router, prefix=PREFIX)
app.include_router(polos.router, prefix=PREFIX)
app.include_router(regioes.router, prefix=PREFIX)
app.include_router(estados_router, prefix=PREFIX)
app.include_router(municipios.router, prefix=PREFIX)
app.include_router(atores.router, prefix=PREFIX)
app.include_router(ator_tipos_router, prefix=PREFIX)
app.include_router(stakeholders_router, prefix=PREFIX)
app.include_router(produtos.router, prefix=PREFIX)
app.include_router(atividades_router, prefix=PREFIX)
app.include_router(projetos.router, prefix=PREFIX)
app.include_router(eixos_router, prefix=PREFIX)
app.include_router(monitoramentos_router, prefix=PREFIX)
app.include_router(reunioes.router, prefix=PREFIX)
app.include_router(atendimentos.router, prefix=PREFIX)
app.include_router(publicacoes.router, prefix=PREFIX)
app.include_router(documentos.router, prefix=PREFIX)
app.include_router(dashboard.router, prefix=PREFIX)
app.include_router(upload.router, prefix=PREFIX)


@app.get("/health", tags=["Health"])
async def health_check():
    return {
        "status": "ok",
        "service": settings.APP_NAME,
        "version": "1.0.0",
    }


@app.get("/", tags=["Root"])
async def root():
    return {
        "message": f"Bem-vindo à {settings.APP_NAME}",
        "docs": "/api/docs",
        "health": "/health",
        "api": settings.API_V1_PREFIX,
    }

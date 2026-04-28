from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from sqlalchemy.orm import selectinload
from typing import List

from app.core.database import get_db
from app.models.rota import Rota
from app.models.polo import Polo
from app.models.projeto import Projeto
from app.models.ator import Ator
from app.models.produto import Produto
from app.models.municipio import Municipio
from app.schemas.polo import PoloMapaItem

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("/stats")
async def get_stats(db: AsyncSession = Depends(get_db)):
    """Public endpoint with aggregate platform stats."""
    total_rotas = (await db.execute(select(func.count()).select_from(Rota).where(Rota.ativo == True))).scalar_one()
    total_polos = (await db.execute(select(func.count()).select_from(Polo).where(Polo.ativo == True))).scalar_one()
    total_projetos = (await db.execute(select(func.count()).select_from(Projeto))).scalar_one()
    total_atores = (await db.execute(select(func.count()).select_from(Ator).where(Ator.ativo == True))).scalar_one()
    total_produtos = (await db.execute(select(func.count()).select_from(Produto).where(Produto.ativo == True))).scalar_one()

    # Projetos por status
    status_result = await db.execute(
        select(Projeto.status, func.count().label("total"))
        .group_by(Projeto.status)
    )
    projetos_por_status = {row.status: row.total for row in status_result.all()}

    # Polos por rota
    polo_rota_result = await db.execute(
        select(Polo.id_rota, func.count().label("total"))
        .where(Polo.ativo == True)
        .group_by(Polo.id_rota)
    )
    polos_por_rota = {row.id_rota: row.total for row in polo_rota_result.all()}

    return {
        "total_rotas": total_rotas,
        "total_polos": total_polos,
        "total_projetos": total_projetos,
        "total_atores": total_atores,
        "total_produtos": total_produtos,
        "projetos_por_status": projetos_por_status,
        "polos_por_rota": polos_por_rota,
    }


@router.get("/mapa", response_model=List[PoloMapaItem])
async def get_mapa(db: AsyncSession = Depends(get_db)):
    """Public endpoint — returns all active polos with coordinates."""
    result = await db.execute(
        select(Polo, Rota.nome.label("rota_nome"), Municipio.lat, Municipio.lon)
        .outerjoin(Rota, Polo.id_rota == Rota.id)
        .outerjoin(Municipio, Polo.id_sede_municipio == Municipio.id)
        .where(Polo.ativo == True)
        .order_by(Polo.nome)
    )
    rows = result.all()

    items = []
    for row in rows:
        polo = row[0]
        rota_nome = row[1]
        lat = row[2]
        lon = row[3]
        items.append(
            PoloMapaItem(
                id=polo.id,
                nome=polo.nome,
                id_rota=polo.id_rota,
                rota_nome=rota_nome,
                lat=lat,
                lon=lon,
                score=polo.score,
                sn_prioritario=polo.sn_prioritario,
            )
        )
    return items

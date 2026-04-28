from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from sqlalchemy.orm import selectinload
from typing import List, Optional

from app.core.database import get_db
from app.core.deps import require_role, get_current_active_user, get_current_user_optional
from app.models.usuario import Usuario
from app.models.rota import Rota
from app.models.polo import Polo
from app.models.municipio import Municipio
from app.models.documento import RotaPoloDocumento
from app.schemas.rota import RotaOut, RotaCreate, RotaUpdate
from app.schemas.polo import PoloMapaItem
from app.schemas.projeto import RotaPoloDocumentoOut

router = APIRouter(prefix="/rotas", tags=["Rotas"])


@router.get("", response_model=dict)
async def list_rotas(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    search: Optional[str] = Query(None),
    ativo: Optional[bool] = Query(None),
    db: AsyncSession = Depends(get_db),
):
    query = select(Rota)
    if search:
        query = query.where(Rota.nome.ilike(f"%{search}%"))
    if ativo is not None:
        query = query.where(Rota.ativo == ativo)
    count_query = select(func.count()).select_from(query.subquery())
    total = (await db.execute(count_query)).scalar_one()
    result = await db.execute(query.order_by(Rota.nome).offset((page - 1) * limit).limit(limit))
    items = result.scalars().all()
    return {"total": total, "page": page, "limit": limit, "items": [RotaOut.model_validate(r) for r in items]}


@router.post("", response_model=RotaOut, status_code=201)
async def create_rota(
    data: RotaCreate,
    db: AsyncSession = Depends(get_db),
    current_user: Usuario = Depends(require_role(["admin_mdr", "coordenador"])),
):
    rota = Rota(**data.model_dump(), created_by=current_user.id)
    db.add(rota)
    await db.flush()
    await db.refresh(rota)
    return rota


@router.get("/{rota_id}", response_model=RotaOut)
async def get_rota(rota_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Rota).where(Rota.id == rota_id))
    rota = result.scalar_one_or_none()
    if not rota:
        raise HTTPException(status_code=404, detail="Rota não encontrada")
    return rota


@router.put("/{rota_id}", response_model=RotaOut)
async def update_rota(
    rota_id: int,
    data: RotaUpdate,
    db: AsyncSession = Depends(get_db),
    _: Usuario = Depends(require_role(["admin_mdr", "coordenador"])),
):
    result = await db.execute(select(Rota).where(Rota.id == rota_id))
    rota = result.scalar_one_or_none()
    if not rota:
        raise HTTPException(status_code=404, detail="Rota não encontrada")
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(rota, field, value)
    await db.flush()
    await db.refresh(rota)
    return rota


@router.delete("/{rota_id}", status_code=204)
async def delete_rota(
    rota_id: int,
    db: AsyncSession = Depends(get_db),
    _: Usuario = Depends(require_role(["admin_mdr"])),
):
    result = await db.execute(select(Rota).where(Rota.id == rota_id))
    rota = result.scalar_one_or_none()
    if not rota:
        raise HTTPException(status_code=404, detail="Rota não encontrada")
    await db.delete(rota)


@router.get("/{rota_id}/mapa", response_model=List[PoloMapaItem])
async def get_rota_mapa(rota_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Rota).where(Rota.id == rota_id))
    if not result.scalar_one_or_none():
        raise HTTPException(status_code=404, detail="Rota não encontrada")

    polo_result = await db.execute(
        select(Polo).options(selectinload(Polo.sede_municipio)).where(Polo.id_rota == rota_id, Polo.ativo == True)
    )
    polos = polo_result.scalars().all()

    items = []
    for polo in polos:
        lat = lon = None
        if polo.sede_municipio:
            lat = polo.sede_municipio.lat
            lon = polo.sede_municipio.lon
        items.append(
            PoloMapaItem(
                id=polo.id,
                nome=polo.nome,
                id_rota=polo.id_rota,
                rota_nome=None,
                lat=lat,
                lon=lon,
                score=polo.score,
                sn_prioritario=polo.sn_prioritario,
            )
        )
    return items


@router.get("/{rota_id}/documentos", response_model=List[RotaPoloDocumentoOut])
async def get_rota_documentos(rota_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(RotaPoloDocumento).where(RotaPoloDocumento.id_rota == rota_id))
    return result.scalars().all()

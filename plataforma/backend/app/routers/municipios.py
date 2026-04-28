from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from typing import Optional

from app.core.database import get_db
from app.core.deps import require_role
from app.models.usuario import Usuario
from app.models.municipio import Municipio
from app.schemas.publicacao import MunicipioOut, MunicipioCreate, MunicipioUpdate

router = APIRouter(prefix="/municipios", tags=["Municípios"])


@router.get("", response_model=dict)
async def list_municipios(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=200),
    search: Optional[str] = Query(None),
    id_estado: Optional[int] = Query(None),
    db: AsyncSession = Depends(get_db),
):
    query = select(Municipio)
    if search:
        query = query.where(Municipio.nome.ilike(f"%{search}%"))
    if id_estado is not None:
        query = query.where(Municipio.id_estado == id_estado)
    count = (await db.execute(select(func.count()).select_from(query.subquery()))).scalar_one()
    result = await db.execute(query.order_by(Municipio.nome).offset((page - 1) * limit).limit(limit))
    items = result.scalars().all()
    return {"total": count, "page": page, "limit": limit, "items": [MunicipioOut.model_validate(m) for m in items]}


@router.post("", response_model=MunicipioOut, status_code=201)
async def create_municipio(
    data: MunicipioCreate,
    db: AsyncSession = Depends(get_db),
    _: Usuario = Depends(require_role(["admin_mdr", "coordenador"])),
):
    municipio = Municipio(**data.model_dump())
    db.add(municipio)
    await db.flush()
    await db.refresh(municipio)
    return municipio


@router.get("/{municipio_id}", response_model=MunicipioOut)
async def get_municipio(municipio_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Municipio).where(Municipio.id == municipio_id))
    municipio = result.scalar_one_or_none()
    if not municipio:
        raise HTTPException(status_code=404, detail="Município não encontrado")
    return municipio


@router.put("/{municipio_id}", response_model=MunicipioOut)
async def update_municipio(
    municipio_id: int,
    data: MunicipioUpdate,
    db: AsyncSession = Depends(get_db),
    _: Usuario = Depends(require_role(["admin_mdr", "coordenador"])),
):
    result = await db.execute(select(Municipio).where(Municipio.id == municipio_id))
    municipio = result.scalar_one_or_none()
    if not municipio:
        raise HTTPException(status_code=404, detail="Município não encontrado")
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(municipio, field, value)
    await db.flush()
    await db.refresh(municipio)
    return municipio


@router.delete("/{municipio_id}", status_code=204)
async def delete_municipio(
    municipio_id: int,
    db: AsyncSession = Depends(get_db),
    _: Usuario = Depends(require_role(["admin_mdr"])),
):
    result = await db.execute(select(Municipio).where(Municipio.id == municipio_id))
    municipio = result.scalar_one_or_none()
    if not municipio:
        raise HTTPException(status_code=404, detail="Município não encontrado")
    await db.delete(municipio)

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from sqlalchemy.orm import selectinload
from typing import Optional, List

from app.core.database import get_db
from app.core.deps import require_role
from app.models.usuario import Usuario
from app.models.regiao import Regiao, Estado
from app.schemas.rota import RegiaoOut, RegiaoCreate, RegiaoUpdate, EstadoOut, EstadoCreate, EstadoUpdate

router = APIRouter(prefix="/regioes", tags=["Regiões"])

estados_router = APIRouter(prefix="/estados", tags=["Estados"])


@router.get("", response_model=dict)
async def list_regioes(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
):
    query = select(Regiao).options(selectinload(Regiao.estados))
    count = (await db.execute(select(func.count()).select_from(Regiao))).scalar_one()
    result = await db.execute(query.offset((page - 1) * limit).limit(limit))
    items = result.scalars().all()
    return {"total": count, "page": page, "limit": limit, "items": [RegiaoOut.model_validate(r) for r in items]}


@router.post("", response_model=RegiaoOut, status_code=201)
async def create_regiao(
    data: RegiaoCreate,
    db: AsyncSession = Depends(get_db),
    _: Usuario = Depends(require_role(["admin_mdr", "coordenador"])),
):
    estado_ids = data.estado_ids or []
    regiao = Regiao(nome=data.nome, descricao=data.descricao, nr_habitantes=data.nr_habitantes)
    db.add(regiao)
    await db.flush()
    if estado_ids:
        est_result = await db.execute(select(Estado).where(Estado.id.in_(estado_ids)))
        regiao.estados = list(est_result.scalars().all())
    await db.flush()
    await db.refresh(regiao)
    return regiao


@router.get("/{regiao_id}", response_model=RegiaoOut)
async def get_regiao(regiao_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Regiao).options(selectinload(Regiao.estados)).where(Regiao.id == regiao_id)
    )
    regiao = result.scalar_one_or_none()
    if not regiao:
        raise HTTPException(status_code=404, detail="Região não encontrada")
    return regiao


@router.put("/{regiao_id}", response_model=RegiaoOut)
async def update_regiao(
    regiao_id: int,
    data: RegiaoUpdate,
    db: AsyncSession = Depends(get_db),
    _: Usuario = Depends(require_role(["admin_mdr", "coordenador"])),
):
    result = await db.execute(select(Regiao).where(Regiao.id == regiao_id))
    regiao = result.scalar_one_or_none()
    if not regiao:
        raise HTTPException(status_code=404, detail="Região não encontrada")
    update_data = data.model_dump(exclude_unset=True)
    estado_ids = update_data.pop("estado_ids", None)
    for field, value in update_data.items():
        setattr(regiao, field, value)
    if estado_ids is not None:
        est_result = await db.execute(select(Estado).where(Estado.id.in_(estado_ids)))
        regiao.estados = list(est_result.scalars().all())
    await db.flush()
    await db.refresh(regiao)
    return regiao


@router.delete("/{regiao_id}", status_code=204)
async def delete_regiao(
    regiao_id: int,
    db: AsyncSession = Depends(get_db),
    _: Usuario = Depends(require_role(["admin_mdr"])),
):
    result = await db.execute(select(Regiao).where(Regiao.id == regiao_id))
    regiao = result.scalar_one_or_none()
    if not regiao:
        raise HTTPException(status_code=404, detail="Região não encontrada")
    await db.delete(regiao)


# Estados router
@estados_router.get("", response_model=dict)
async def list_estados(
    page: int = Query(1, ge=1),
    limit: int = Query(30, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
):
    count = (await db.execute(select(func.count()).select_from(Estado))).scalar_one()
    result = await db.execute(select(Estado).order_by(Estado.nome).offset((page - 1) * limit).limit(limit))
    items = result.scalars().all()
    return {"total": count, "page": page, "limit": limit, "items": [EstadoOut.model_validate(e) for e in items]}


@estados_router.post("", response_model=EstadoOut, status_code=201)
async def create_estado(
    data: EstadoCreate,
    db: AsyncSession = Depends(get_db),
    _: Usuario = Depends(require_role(["admin_mdr"])),
):
    estado = Estado(**data.model_dump())
    db.add(estado)
    await db.flush()
    await db.refresh(estado)
    return estado


@estados_router.get("/{estado_id}", response_model=EstadoOut)
async def get_estado(estado_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Estado).where(Estado.id == estado_id))
    estado = result.scalar_one_or_none()
    if not estado:
        raise HTTPException(status_code=404, detail="Estado não encontrado")
    return estado


@estados_router.put("/{estado_id}", response_model=EstadoOut)
async def update_estado(
    estado_id: int,
    data: EstadoUpdate,
    db: AsyncSession = Depends(get_db),
    _: Usuario = Depends(require_role(["admin_mdr"])),
):
    result = await db.execute(select(Estado).where(Estado.id == estado_id))
    estado = result.scalar_one_or_none()
    if not estado:
        raise HTTPException(status_code=404, detail="Estado não encontrado")
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(estado, field, value)
    await db.flush()
    await db.refresh(estado)
    return estado


@estados_router.delete("/{estado_id}", status_code=204)
async def delete_estado(
    estado_id: int,
    db: AsyncSession = Depends(get_db),
    _: Usuario = Depends(require_role(["admin_mdr"])),
):
    result = await db.execute(select(Estado).where(Estado.id == estado_id))
    estado = result.scalar_one_or_none()
    if not estado:
        raise HTTPException(status_code=404, detail="Estado não encontrado")
    await db.delete(estado)

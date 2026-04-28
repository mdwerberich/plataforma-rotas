from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from sqlalchemy.orm import selectinload
from typing import List, Optional

from app.core.database import get_db
from app.core.deps import require_role, get_current_active_user
from app.models.usuario import Usuario
from app.models.ator import Ator, AtorTipo, AtorPolo, Stakeholder
from app.models.produto import AtorProduto, Produto
from app.models.polo import Polo
from app.schemas.ator import (
    AtorOut, AtorCreate, AtorUpdate,
    AtorTipoOut, AtorTipoCreate,
    AtorPoloCreate, AtorPoloOut,
    StakeholderOut, StakeholderCreate, StakeholderUpdate,
)
from app.schemas.produto import AtorProdutoOut

router = APIRouter(prefix="/atores", tags=["Atores"])
ator_tipos_router = APIRouter(prefix="/ator-tipos", tags=["Tipos de Ator"])


@router.get("", response_model=dict)
async def list_atores(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    search: Optional[str] = Query(None),
    tipo: Optional[int] = Query(None),
    ativo: Optional[bool] = Query(None),
    db: AsyncSession = Depends(get_db),
):
    query = select(Ator).options(selectinload(Ator.tipo_rel))
    if search:
        query = query.where(
            (Ator.nome.ilike(f"%{search}%")) | (Ator.cpf_cnpj.ilike(f"%{search}%"))
        )
    if tipo is not None:
        query = query.where(Ator.tipo == tipo)
    if ativo is not None:
        query = query.where(Ator.ativo == ativo)
    count = (await db.execute(select(func.count()).select_from(select(Ator).subquery()))).scalar_one()
    result = await db.execute(query.order_by(Ator.nome).offset((page - 1) * limit).limit(limit))
    items = result.scalars().all()
    return {"total": count, "page": page, "limit": limit, "items": [AtorOut.model_validate(a) for a in items]}


@router.post("", response_model=AtorOut, status_code=201)
async def create_ator(
    data: AtorCreate,
    db: AsyncSession = Depends(get_db),
    _: Usuario = Depends(require_role(["admin_mdr", "coordenador", "comite_gestor"])),
):
    ator = Ator(**data.model_dump())
    db.add(ator)
    await db.flush()
    result = await db.execute(
        select(Ator).options(selectinload(Ator.tipo_rel)).where(Ator.id == ator.id)
    )
    return result.scalar_one()


@router.get("/{ator_id}", response_model=AtorOut)
async def get_ator(ator_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Ator).options(selectinload(Ator.tipo_rel)).where(Ator.id == ator_id)
    )
    ator = result.scalar_one_or_none()
    if not ator:
        raise HTTPException(status_code=404, detail="Ator não encontrado")
    return ator


@router.put("/{ator_id}", response_model=AtorOut)
async def update_ator(
    ator_id: int,
    data: AtorUpdate,
    db: AsyncSession = Depends(get_db),
    _: Usuario = Depends(require_role(["admin_mdr", "coordenador", "comite_gestor"])),
):
    result = await db.execute(select(Ator).where(Ator.id == ator_id))
    ator = result.scalar_one_or_none()
    if not ator:
        raise HTTPException(status_code=404, detail="Ator não encontrado")
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(ator, field, value)
    await db.flush()
    result = await db.execute(
        select(Ator).options(selectinload(Ator.tipo_rel)).where(Ator.id == ator_id)
    )
    return result.scalar_one()


@router.delete("/{ator_id}", status_code=204)
async def delete_ator(
    ator_id: int,
    db: AsyncSession = Depends(get_db),
    _: Usuario = Depends(require_role(["admin_mdr"])),
):
    result = await db.execute(select(Ator).where(Ator.id == ator_id))
    ator = result.scalar_one_or_none()
    if not ator:
        raise HTTPException(status_code=404, detail="Ator não encontrado")
    await db.delete(ator)


@router.get("/{ator_id}/produtos", response_model=List[AtorProdutoOut])
async def get_ator_produtos(ator_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(AtorProduto).where(AtorProduto.id_ator == ator_id))
    return result.scalars().all()


@router.get("/{ator_id}/polos", response_model=List[AtorPoloOut])
async def get_ator_polos(ator_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(AtorPolo).where(AtorPolo.id_ator == ator_id))
    return result.scalars().all()


@router.post("/vincular-polo", response_model=AtorPoloOut, status_code=201)
async def vincular_ator_polo(
    data: AtorPoloCreate,
    db: AsyncSession = Depends(get_db),
    _: Usuario = Depends(require_role(["admin_mdr", "coordenador", "comite_gestor"])),
):
    existing = await db.execute(
        select(AtorPolo).where(AtorPolo.id_ator == data.id_ator, AtorPolo.id_polo == data.id_polo)
    )
    if existing.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Ator já está vinculado a este polo")
    ap = AtorPolo(**data.model_dump())
    db.add(ap)
    await db.flush()
    await db.refresh(ap)
    return ap


# Ator Tipos router
@ator_tipos_router.get("", response_model=List[AtorTipoOut])
async def list_ator_tipos(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(AtorTipo).order_by(AtorTipo.nome))
    return result.scalars().all()


@ator_tipos_router.post("", response_model=AtorTipoOut, status_code=201)
async def create_ator_tipo(
    data: AtorTipoCreate,
    db: AsyncSession = Depends(get_db),
    _: Usuario = Depends(require_role(["admin_mdr"])),
):
    tipo = AtorTipo(**data.model_dump())
    db.add(tipo)
    await db.flush()
    await db.refresh(tipo)
    return tipo


# Stakeholders
stakeholders_router = APIRouter(prefix="/stakeholders", tags=["Stakeholders"])


@stakeholders_router.get("", response_model=dict)
async def list_stakeholders(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    id_polo: Optional[int] = Query(None),
    id_rota: Optional[int] = Query(None),
    db: AsyncSession = Depends(get_db),
):
    query = select(Stakeholder)
    if id_polo is not None:
        query = query.where(Stakeholder.id_polo == id_polo)
    if id_rota is not None:
        query = query.where(Stakeholder.id_rota == id_rota)
    count = (await db.execute(select(func.count()).select_from(query.subquery()))).scalar_one()
    result = await db.execute(query.offset((page - 1) * limit).limit(limit))
    items = result.scalars().all()
    return {"total": count, "page": page, "limit": limit, "items": [StakeholderOut.model_validate(s) for s in items]}


@stakeholders_router.post("", response_model=StakeholderOut, status_code=201)
async def create_stakeholder(
    data: StakeholderCreate,
    db: AsyncSession = Depends(get_db),
    _: Usuario = Depends(require_role(["admin_mdr", "coordenador"])),
):
    sh = Stakeholder(**data.model_dump())
    db.add(sh)
    await db.flush()
    await db.refresh(sh)
    return sh


@stakeholders_router.put("/{sh_id}", response_model=StakeholderOut)
async def update_stakeholder(
    sh_id: int,
    data: StakeholderUpdate,
    db: AsyncSession = Depends(get_db),
    _: Usuario = Depends(require_role(["admin_mdr", "coordenador"])),
):
    result = await db.execute(select(Stakeholder).where(Stakeholder.id == sh_id))
    sh = result.scalar_one_or_none()
    if not sh:
        raise HTTPException(status_code=404, detail="Stakeholder não encontrado")
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(sh, field, value)
    await db.flush()
    await db.refresh(sh)
    return sh


@stakeholders_router.delete("/{sh_id}", status_code=204)
async def delete_stakeholder(
    sh_id: int,
    db: AsyncSession = Depends(get_db),
    _: Usuario = Depends(require_role(["admin_mdr", "coordenador"])),
):
    result = await db.execute(select(Stakeholder).where(Stakeholder.id == sh_id))
    sh = result.scalar_one_or_none()
    if not sh:
        raise HTTPException(status_code=404, detail="Stakeholder não encontrado")
    await db.delete(sh)

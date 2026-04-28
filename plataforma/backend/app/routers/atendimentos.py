from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from sqlalchemy.orm import selectinload
from typing import Optional
from datetime import datetime, timezone

from app.core.database import get_db
from app.core.deps import require_role, get_current_active_user
from app.models.usuario import Usuario
from app.models.atendimento import Atendimento, AtendimentoResposta
from app.schemas.atendimento import (
    AtendimentoOut, AtendimentoCreate, AtendimentoUpdate,
    AtendimentoRespostaCreate, AtendimentoRespostaOut,
)

router = APIRouter(prefix="/atendimentos", tags=["Atendimentos"])


@router.get("", response_model=dict)
async def list_atendimentos(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    status: Optional[str] = Query(None),
    id_polo: Optional[int] = Query(None),
    db: AsyncSession = Depends(get_db),
    _: Usuario = Depends(require_role(["admin_mdr", "coordenador", "comite_gestor"])),
):
    query = select(Atendimento).options(selectinload(Atendimento.respostas))
    if status:
        query = query.where(Atendimento.status == status)
    if id_polo is not None:
        query = query.where(Atendimento.id_polo == id_polo)
    count = (await db.execute(select(func.count()).select_from(select(Atendimento).subquery()))).scalar_one()
    result = await db.execute(
        query.order_by(Atendimento.created_at.desc()).offset((page - 1) * limit).limit(limit)
    )
    items = result.scalars().all()
    return {"total": count, "page": page, "limit": limit, "items": [AtendimentoOut.model_validate(a) for a in items]}


@router.post("", response_model=AtendimentoOut, status_code=201)
async def create_atendimento(
    data: AtendimentoCreate,
    db: AsyncSession = Depends(get_db),
):
    """Public endpoint — any user can open a service request."""
    atendimento = Atendimento(**data.model_dump())
    db.add(atendimento)
    await db.flush()
    result = await db.execute(
        select(Atendimento).options(selectinload(Atendimento.respostas)).where(Atendimento.id == atendimento.id)
    )
    return result.scalar_one()


@router.get("/{atendimento_id}", response_model=AtendimentoOut)
async def get_atendimento(
    atendimento_id: int,
    db: AsyncSession = Depends(get_db),
    _: Usuario = Depends(require_role(["admin_mdr", "coordenador", "comite_gestor"])),
):
    result = await db.execute(
        select(Atendimento)
        .options(selectinload(Atendimento.respostas))
        .where(Atendimento.id == atendimento_id)
    )
    atendimento = result.scalar_one_or_none()
    if not atendimento:
        raise HTTPException(status_code=404, detail="Atendimento não encontrado")
    return atendimento


@router.put("/{atendimento_id}", response_model=AtendimentoOut)
async def update_atendimento(
    atendimento_id: int,
    data: AtendimentoUpdate,
    db: AsyncSession = Depends(get_db),
    _: Usuario = Depends(require_role(["admin_mdr", "coordenador", "comite_gestor"])),
):
    result = await db.execute(select(Atendimento).where(Atendimento.id == atendimento_id))
    atendimento = result.scalar_one_or_none()
    if not atendimento:
        raise HTTPException(status_code=404, detail="Atendimento não encontrado")
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(atendimento, field, value)
    atendimento.updated_at = datetime.now(timezone.utc)
    await db.flush()
    result = await db.execute(
        select(Atendimento).options(selectinload(Atendimento.respostas)).where(Atendimento.id == atendimento_id)
    )
    return result.scalar_one()


@router.delete("/{atendimento_id}", status_code=204)
async def delete_atendimento(
    atendimento_id: int,
    db: AsyncSession = Depends(get_db),
    _: Usuario = Depends(require_role(["admin_mdr"])),
):
    result = await db.execute(select(Atendimento).where(Atendimento.id == atendimento_id))
    atendimento = result.scalar_one_or_none()
    if not atendimento:
        raise HTTPException(status_code=404, detail="Atendimento não encontrado")
    await db.delete(atendimento)


@router.post("/{atendimento_id}/respostas", response_model=AtendimentoRespostaOut, status_code=201)
async def add_resposta(
    atendimento_id: int,
    data: AtendimentoRespostaCreate,
    db: AsyncSession = Depends(get_db),
    current_user: Usuario = Depends(require_role(["admin_mdr", "coordenador", "comite_gestor"])),
):
    result = await db.execute(select(Atendimento).where(Atendimento.id == atendimento_id))
    atendimento = result.scalar_one_or_none()
    if not atendimento:
        raise HTTPException(status_code=404, detail="Atendimento não encontrado")
    resposta = AtendimentoResposta(
        id_atendimento=atendimento_id,
        id_responsavel=current_user.id,
        **data.model_dump(),
    )
    db.add(resposta)
    # Auto-update status to em_atendimento if still open
    if atendimento.status == "aberto":
        atendimento.status = "em_atendimento"
        atendimento.updated_at = datetime.now(timezone.utc)
    await db.flush()
    await db.refresh(resposta)
    return resposta

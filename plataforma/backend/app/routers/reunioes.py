from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from sqlalchemy.orm import selectinload
from typing import List, Optional

from app.core.database import get_db
from app.core.deps import require_role
from app.models.usuario import Usuario
from app.models.reuniao import Reuniao, ReuniaoParticipante
from app.schemas.reuniao import ReuniaoOut, ReuniaoCreate, ReuniaoUpdate, ReuniaoParticipanteCreate, ReuniaoParticipanteOut

router = APIRouter(prefix="/reunioes", tags=["Reuniões"])


@router.get("", response_model=dict)
async def list_reunioes(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    search: Optional[str] = Query(None),
    id_polo: Optional[int] = Query(None),
    id_projeto: Optional[int] = Query(None),
    db: AsyncSession = Depends(get_db),
    _: Usuario = Depends(require_role(["admin_mdr", "coordenador", "comite_gestor"])),
):
    query = select(Reuniao).options(selectinload(Reuniao.participantes))
    if search:
        query = query.where(Reuniao.assunto.ilike(f"%{search}%"))
    if id_polo is not None:
        query = query.where(Reuniao.id_polo == id_polo)
    if id_projeto is not None:
        query = query.where(Reuniao.id_projeto == id_projeto)
    count = (await db.execute(select(func.count()).select_from(select(Reuniao).subquery()))).scalar_one()
    result = await db.execute(query.order_by(Reuniao.dt_inicio.desc()).offset((page - 1) * limit).limit(limit))
    items = result.scalars().all()
    return {"total": count, "page": page, "limit": limit, "items": [ReuniaoOut.model_validate(r) for r in items]}


@router.post("", response_model=ReuniaoOut, status_code=201)
async def create_reuniao(
    data: ReuniaoCreate,
    db: AsyncSession = Depends(get_db),
    current_user: Usuario = Depends(require_role(["admin_mdr", "coordenador", "comite_gestor"])),
):
    participantes_data = data.participantes or []
    reuniao_data = data.model_dump(exclude={"participantes"})
    reuniao = Reuniao(**reuniao_data, created_by=current_user.id)
    db.add(reuniao)
    await db.flush()

    for p_data in participantes_data:
        participante = ReuniaoParticipante(id_reuniao=reuniao.id, **p_data.model_dump())
        db.add(participante)

    await db.flush()
    result = await db.execute(
        select(Reuniao).options(selectinload(Reuniao.participantes)).where(Reuniao.id == reuniao.id)
    )
    return result.scalar_one()


@router.get("/{reuniao_id}", response_model=ReuniaoOut)
async def get_reuniao(
    reuniao_id: int,
    db: AsyncSession = Depends(get_db),
    _: Usuario = Depends(require_role(["admin_mdr", "coordenador", "comite_gestor"])),
):
    result = await db.execute(
        select(Reuniao).options(selectinload(Reuniao.participantes)).where(Reuniao.id == reuniao_id)
    )
    reuniao = result.scalar_one_or_none()
    if not reuniao:
        raise HTTPException(status_code=404, detail="Reunião não encontrada")
    return reuniao


@router.put("/{reuniao_id}", response_model=ReuniaoOut)
async def update_reuniao(
    reuniao_id: int,
    data: ReuniaoUpdate,
    db: AsyncSession = Depends(get_db),
    _: Usuario = Depends(require_role(["admin_mdr", "coordenador", "comite_gestor"])),
):
    result = await db.execute(select(Reuniao).where(Reuniao.id == reuniao_id))
    reuniao = result.scalar_one_or_none()
    if not reuniao:
        raise HTTPException(status_code=404, detail="Reunião não encontrada")
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(reuniao, field, value)
    await db.flush()
    result = await db.execute(
        select(Reuniao).options(selectinload(Reuniao.participantes)).where(Reuniao.id == reuniao_id)
    )
    return result.scalar_one()


@router.delete("/{reuniao_id}", status_code=204)
async def delete_reuniao(
    reuniao_id: int,
    db: AsyncSession = Depends(get_db),
    _: Usuario = Depends(require_role(["admin_mdr", "coordenador"])),
):
    result = await db.execute(select(Reuniao).where(Reuniao.id == reuniao_id))
    reuniao = result.scalar_one_or_none()
    if not reuniao:
        raise HTTPException(status_code=404, detail="Reunião não encontrada")
    await db.delete(reuniao)


@router.post("/{reuniao_id}/participantes", response_model=ReuniaoParticipanteOut, status_code=201)
async def add_participante(
    reuniao_id: int,
    data: ReuniaoParticipanteCreate,
    db: AsyncSession = Depends(get_db),
    _: Usuario = Depends(require_role(["admin_mdr", "coordenador", "comite_gestor"])),
):
    result = await db.execute(select(Reuniao).where(Reuniao.id == reuniao_id))
    if not result.scalar_one_or_none():
        raise HTTPException(status_code=404, detail="Reunião não encontrada")
    participante = ReuniaoParticipante(id_reuniao=reuniao_id, **data.model_dump())
    db.add(participante)
    await db.flush()
    await db.refresh(participante)
    return participante


@router.delete("/{reuniao_id}/participantes/{participante_id}", status_code=204)
async def remove_participante(
    reuniao_id: int,
    participante_id: int,
    db: AsyncSession = Depends(get_db),
    _: Usuario = Depends(require_role(["admin_mdr", "coordenador", "comite_gestor"])),
):
    result = await db.execute(
        select(ReuniaoParticipante).where(
            ReuniaoParticipante.id == participante_id,
            ReuniaoParticipante.id_reuniao == reuniao_id,
        )
    )
    participante = result.scalar_one_or_none()
    if not participante:
        raise HTTPException(status_code=404, detail="Participante não encontrado")
    await db.delete(participante)

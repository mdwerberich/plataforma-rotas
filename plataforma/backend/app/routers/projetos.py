from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from sqlalchemy.orm import selectinload
from typing import List, Optional

from app.core.database import get_db
from app.core.deps import require_role
from app.models.usuario import Usuario
from app.models.projeto import Projeto, Monitoramento, Eixo
from app.models.reuniao import Reuniao
from app.models.documento import ProjetoDocumento
from app.schemas.projeto import (
    ProjetoOut, ProjetoCreate, ProjetoUpdate,
    MonitoramentoOut, MonitoramentoCreate, MonitoramentoUpdate,
    ProjetoDocumentoOut, ProjetoDocumentoCreate,
    EixoOut, EixoCreate,
)
from app.schemas.reuniao import ReuniaoOut

router = APIRouter(prefix="/projetos", tags=["Projetos"])
eixos_router = APIRouter(prefix="/eixos", tags=["Eixos"])


@router.get("", response_model=dict)
async def list_projetos(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    search: Optional[str] = Query(None),
    id_rota: Optional[int] = Query(None),
    id_polo: Optional[int] = Query(None),
    status: Optional[str] = Query(None),
    db: AsyncSession = Depends(get_db),
):
    query = select(Projeto)
    if search:
        query = query.where(Projeto.nome.ilike(f"%{search}%"))
    if id_rota is not None:
        query = query.where(Projeto.id_rota == id_rota)
    if id_polo is not None:
        query = query.where(Projeto.id_polo == id_polo)
    if status is not None:
        query = query.where(Projeto.status == status)
    count = (await db.execute(select(func.count()).select_from(query.subquery()))).scalar_one()
    result = await db.execute(query.order_by(Projeto.nome).offset((page - 1) * limit).limit(limit))
    items = result.scalars().all()
    return {"total": count, "page": page, "limit": limit, "items": [ProjetoOut.model_validate(p) for p in items]}


@router.post("", response_model=ProjetoOut, status_code=201)
async def create_projeto(
    data: ProjetoCreate,
    db: AsyncSession = Depends(get_db),
    current_user: Usuario = Depends(require_role(["admin_mdr", "coordenador", "comite_gestor"])),
):
    projeto = Projeto(**data.model_dump(), created_by=current_user.id)
    db.add(projeto)
    await db.flush()
    await db.refresh(projeto)
    return projeto


@router.get("/{projeto_id}", response_model=ProjetoOut)
async def get_projeto(projeto_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Projeto).where(Projeto.id == projeto_id))
    projeto = result.scalar_one_or_none()
    if not projeto:
        raise HTTPException(status_code=404, detail="Projeto não encontrado")
    return projeto


@router.put("/{projeto_id}", response_model=ProjetoOut)
async def update_projeto(
    projeto_id: int,
    data: ProjetoUpdate,
    db: AsyncSession = Depends(get_db),
    _: Usuario = Depends(require_role(["admin_mdr", "coordenador", "comite_gestor"])),
):
    result = await db.execute(select(Projeto).where(Projeto.id == projeto_id))
    projeto = result.scalar_one_or_none()
    if not projeto:
        raise HTTPException(status_code=404, detail="Projeto não encontrado")
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(projeto, field, value)
    await db.flush()
    await db.refresh(projeto)
    return projeto


@router.delete("/{projeto_id}", status_code=204)
async def delete_projeto(
    projeto_id: int,
    db: AsyncSession = Depends(get_db),
    _: Usuario = Depends(require_role(["admin_mdr"])),
):
    result = await db.execute(select(Projeto).where(Projeto.id == projeto_id))
    projeto = result.scalar_one_or_none()
    if not projeto:
        raise HTTPException(status_code=404, detail="Projeto não encontrado")
    await db.delete(projeto)


@router.get("/{projeto_id}/monitoramentos", response_model=List[MonitoramentoOut])
async def get_projeto_monitoramentos(projeto_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Monitoramento).where(Monitoramento.id_projeto == projeto_id))
    return result.scalars().all()


@router.post("/{projeto_id}/monitoramentos", response_model=MonitoramentoOut, status_code=201)
async def create_monitoramento(
    projeto_id: int,
    data: MonitoramentoCreate,
    db: AsyncSession = Depends(get_db),
    current_user: Usuario = Depends(require_role(["admin_mdr", "coordenador", "comite_gestor"])),
):
    mon = Monitoramento(**data.model_dump(), created_by=current_user.id)
    mon.id_projeto = projeto_id
    db.add(mon)
    await db.flush()
    await db.refresh(mon)
    return mon


@router.get("/{projeto_id}/reunioes", response_model=List[ReuniaoOut])
async def get_projeto_reunioes(projeto_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Reuniao)
        .options(selectinload(Reuniao.participantes))
        .where(Reuniao.id_projeto == projeto_id)
    )
    return result.scalars().all()


@router.get("/{projeto_id}/documentos", response_model=List[ProjetoDocumentoOut])
async def get_projeto_documentos(projeto_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(ProjetoDocumento).where(ProjetoDocumento.id_projeto == projeto_id))
    return result.scalars().all()


@router.post("/{projeto_id}/documentos", response_model=ProjetoDocumentoOut, status_code=201)
async def create_projeto_documento(
    projeto_id: int,
    data: ProjetoDocumentoCreate,
    db: AsyncSession = Depends(get_db),
    _: Usuario = Depends(require_role(["admin_mdr", "coordenador", "comite_gestor"])),
):
    doc = ProjetoDocumento(**data.model_dump())
    doc.id_projeto = projeto_id
    db.add(doc)
    await db.flush()
    await db.refresh(doc)
    return doc


# Monitoramentos standalone
monitoramentos_router = APIRouter(prefix="/monitoramentos", tags=["Monitoramentos"])


@monitoramentos_router.get("", response_model=dict)
async def list_monitoramentos(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    id_projeto: Optional[int] = Query(None),
    db: AsyncSession = Depends(get_db),
    _: Usuario = Depends(require_role(["admin_mdr", "coordenador", "comite_gestor"])),
):
    query = select(Monitoramento)
    if id_projeto:
        query = query.where(Monitoramento.id_projeto == id_projeto)
    count = (await db.execute(select(func.count()).select_from(query.subquery()))).scalar_one()
    result = await db.execute(query.order_by(Monitoramento.dt_monitoramento.desc()).offset((page - 1) * limit).limit(limit))
    items = result.scalars().all()
    return {"total": count, "page": page, "limit": limit, "items": [MonitoramentoOut.model_validate(m) for m in items]}


@monitoramentos_router.put("/{mon_id}", response_model=MonitoramentoOut)
async def update_monitoramento(
    mon_id: int,
    data: MonitoramentoUpdate,
    db: AsyncSession = Depends(get_db),
    _: Usuario = Depends(require_role(["admin_mdr", "coordenador", "comite_gestor"])),
):
    result = await db.execute(select(Monitoramento).where(Monitoramento.id == mon_id))
    mon = result.scalar_one_or_none()
    if not mon:
        raise HTTPException(status_code=404, detail="Monitoramento não encontrado")
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(mon, field, value)
    await db.flush()
    await db.refresh(mon)
    return mon


@monitoramentos_router.delete("/{mon_id}", status_code=204)
async def delete_monitoramento(
    mon_id: int,
    db: AsyncSession = Depends(get_db),
    _: Usuario = Depends(require_role(["admin_mdr"])),
):
    result = await db.execute(select(Monitoramento).where(Monitoramento.id == mon_id))
    mon = result.scalar_one_or_none()
    if not mon:
        raise HTTPException(status_code=404, detail="Monitoramento não encontrado")
    await db.delete(mon)


# Eixos router
@eixos_router.get("", response_model=List[EixoOut])
async def list_eixos(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Eixo).order_by(Eixo.nome))
    return result.scalars().all()


@eixos_router.post("", response_model=EixoOut, status_code=201)
async def create_eixo(
    data: EixoCreate,
    db: AsyncSession = Depends(get_db),
    _: Usuario = Depends(require_role(["admin_mdr"])),
):
    eixo = Eixo(**data.model_dump())
    db.add(eixo)
    await db.flush()
    await db.refresh(eixo)
    return eixo

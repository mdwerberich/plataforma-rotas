from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from typing import Optional

from app.core.database import get_db
from app.core.deps import require_role
from app.models.usuario import Usuario
from app.models.documento import ProjetoDocumento, RotaPoloDocumento
from app.schemas.projeto import (
    ProjetoDocumentoOut, ProjetoDocumentoCreate,
    RotaPoloDocumentoOut, RotaPoloDocumentoCreate,
)

router = APIRouter(prefix="/documentos", tags=["Documentos"])


@router.get("/projeto", response_model=dict)
async def list_projeto_documentos(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    id_projeto: Optional[int] = Query(None),
    db: AsyncSession = Depends(get_db),
    _: Usuario = Depends(require_role(["admin_mdr", "coordenador", "comite_gestor"])),
):
    query = select(ProjetoDocumento)
    if id_projeto:
        query = query.where(ProjetoDocumento.id_projeto == id_projeto)
    count = (await db.execute(select(func.count()).select_from(query.subquery()))).scalar_one()
    result = await db.execute(query.order_by(ProjetoDocumento.created_at.desc()).offset((page - 1) * limit).limit(limit))
    items = result.scalars().all()
    return {"total": count, "page": page, "limit": limit, "items": [ProjetoDocumentoOut.model_validate(d) for d in items]}


@router.post("/projeto", response_model=ProjetoDocumentoOut, status_code=201)
async def create_projeto_documento(
    data: ProjetoDocumentoCreate,
    db: AsyncSession = Depends(get_db),
    _: Usuario = Depends(require_role(["admin_mdr", "coordenador", "comite_gestor"])),
):
    doc = ProjetoDocumento(**data.model_dump())
    db.add(doc)
    await db.flush()
    await db.refresh(doc)
    return doc


@router.delete("/projeto/{doc_id}", status_code=204)
async def delete_projeto_documento(
    doc_id: int,
    db: AsyncSession = Depends(get_db),
    _: Usuario = Depends(require_role(["admin_mdr", "coordenador"])),
):
    result = await db.execute(select(ProjetoDocumento).where(ProjetoDocumento.id == doc_id))
    doc = result.scalar_one_or_none()
    if not doc:
        raise HTTPException(status_code=404, detail="Documento não encontrado")
    await db.delete(doc)


@router.get("/rota-polo", response_model=dict)
async def list_rota_polo_documentos(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    id_rota: Optional[int] = Query(None),
    id_polo: Optional[int] = Query(None),
    db: AsyncSession = Depends(get_db),
):
    query = select(RotaPoloDocumento)
    if id_rota:
        query = query.where(RotaPoloDocumento.id_rota == id_rota)
    if id_polo:
        query = query.where(RotaPoloDocumento.id_polo == id_polo)
    count = (await db.execute(select(func.count()).select_from(query.subquery()))).scalar_one()
    result = await db.execute(query.order_by(RotaPoloDocumento.created_at.desc()).offset((page - 1) * limit).limit(limit))
    items = result.scalars().all()
    return {"total": count, "page": page, "limit": limit, "items": [RotaPoloDocumentoOut.model_validate(d) for d in items]}


@router.post("/rota-polo", response_model=RotaPoloDocumentoOut, status_code=201)
async def create_rota_polo_documento(
    data: RotaPoloDocumentoCreate,
    db: AsyncSession = Depends(get_db),
    _: Usuario = Depends(require_role(["admin_mdr", "coordenador", "comite_gestor"])),
):
    doc = RotaPoloDocumento(**data.model_dump())
    db.add(doc)
    await db.flush()
    await db.refresh(doc)
    return doc


@router.delete("/rota-polo/{doc_id}", status_code=204)
async def delete_rota_polo_documento(
    doc_id: int,
    db: AsyncSession = Depends(get_db),
    _: Usuario = Depends(require_role(["admin_mdr", "coordenador"])),
):
    result = await db.execute(select(RotaPoloDocumento).where(RotaPoloDocumento.id == doc_id))
    doc = result.scalar_one_or_none()
    if not doc:
        raise HTTPException(status_code=404, detail="Documento não encontrado")
    await db.delete(doc)

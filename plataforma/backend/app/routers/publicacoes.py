from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from typing import Optional
from datetime import datetime, timezone

from app.core.database import get_db
from app.core.deps import require_role
from app.models.usuario import Usuario
from app.models.publicacao import Publicacao
from app.schemas.publicacao import PublicacaoOut, PublicacaoCreate, PublicacaoUpdate

router = APIRouter(prefix="/publicacoes", tags=["Publicações"])


@router.get("", response_model=dict)
async def list_publicacoes(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    search: Optional[str] = Query(None),
    tipo: Optional[str] = Query(None),
    db: AsyncSession = Depends(get_db),
):
    """Public endpoint."""
    query = select(Publicacao)
    if search:
        query = query.where(Publicacao.titulo.ilike(f"%{search}%"))
    if tipo:
        query = query.where(Publicacao.tipo == tipo)
    count = (await db.execute(select(func.count()).select_from(query.subquery()))).scalar_one()
    result = await db.execute(
        query.order_by(Publicacao.published_at.desc().nulls_last(), Publicacao.created_at.desc())
        .offset((page - 1) * limit)
        .limit(limit)
    )
    items = result.scalars().all()
    return {"total": count, "page": page, "limit": limit, "items": [PublicacaoOut.model_validate(p) for p in items]}


@router.post("", response_model=PublicacaoOut, status_code=201)
async def create_publicacao(
    data: PublicacaoCreate,
    db: AsyncSession = Depends(get_db),
    current_user: Usuario = Depends(require_role(["admin_mdr", "coordenador"])),
):
    publicacao = Publicacao(**data.model_dump(), created_by=current_user.id)
    if not publicacao.published_at:
        publicacao.published_at = datetime.now(timezone.utc)
    db.add(publicacao)
    await db.flush()
    await db.refresh(publicacao)
    return publicacao


@router.get("/{publicacao_id}", response_model=PublicacaoOut)
async def get_publicacao(publicacao_id: int, db: AsyncSession = Depends(get_db)):
    """Public endpoint."""
    result = await db.execute(select(Publicacao).where(Publicacao.id == publicacao_id))
    pub = result.scalar_one_or_none()
    if not pub:
        raise HTTPException(status_code=404, detail="Publicação não encontrada")
    return pub


@router.put("/{publicacao_id}", response_model=PublicacaoOut)
async def update_publicacao(
    publicacao_id: int,
    data: PublicacaoUpdate,
    db: AsyncSession = Depends(get_db),
    _: Usuario = Depends(require_role(["admin_mdr", "coordenador"])),
):
    result = await db.execute(select(Publicacao).where(Publicacao.id == publicacao_id))
    pub = result.scalar_one_or_none()
    if not pub:
        raise HTTPException(status_code=404, detail="Publicação não encontrada")
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(pub, field, value)
    await db.flush()
    await db.refresh(pub)
    return pub


@router.delete("/{publicacao_id}", status_code=204)
async def delete_publicacao(
    publicacao_id: int,
    db: AsyncSession = Depends(get_db),
    _: Usuario = Depends(require_role(["admin_mdr"])),
):
    result = await db.execute(select(Publicacao).where(Publicacao.id == publicacao_id))
    pub = result.scalar_one_or_none()
    if not pub:
        raise HTTPException(status_code=404, detail="Publicação não encontrada")
    await db.delete(pub)

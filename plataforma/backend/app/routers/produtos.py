from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from sqlalchemy.orm import selectinload
from typing import List, Optional

from app.core.database import get_db
from app.core.deps import require_role, get_current_user_optional
from app.models.usuario import Usuario
from app.models.produto import Produto, AtorProduto, AtorProdutoContato, AtividadeProdutiva, AtividadeProdutivaItem
from app.schemas.produto import (
    ProdutoOut, ProdutoCreate, ProdutoUpdate,
    AtorProdutoOut, AtorProdutoCreate,
    ContatoProdutoCreate, ContatoProdutoOut,
    AtividadeProdutivaOut, AtividadeProdutivaCreate,
    AtividadeProdutivaItemOut, AtividadeProdutivaItemCreate,
)

router = APIRouter(prefix="/produtos", tags=["Produtos"])
atividades_router = APIRouter(prefix="/atividades-produtivas", tags=["Atividades Produtivas"])


@router.get("", response_model=dict)
async def list_produtos(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    search: Optional[str] = Query(None),
    ativo: Optional[bool] = Query(True),
    id_ator: Optional[int] = Query(None),
    db: AsyncSession = Depends(get_db),
):
    """Public marketplace endpoint."""
    query = select(Produto)
    if search:
        query = query.where(Produto.nome.ilike(f"%{search}%"))
    if ativo is not None:
        query = query.where(Produto.ativo == ativo)
    if id_ator is not None:
        query = query.where(Produto.id_ator == id_ator)
    count = (await db.execute(select(func.count()).select_from(query.subquery()))).scalar_one()
    result = await db.execute(query.order_by(Produto.nome).offset((page - 1) * limit).limit(limit))
    items = result.scalars().all()
    return {"total": count, "page": page, "limit": limit, "items": [ProdutoOut.model_validate(p) for p in items]}


@router.post("", response_model=ProdutoOut, status_code=201)
async def create_produto(
    data: ProdutoCreate,
    db: AsyncSession = Depends(get_db),
    _: Usuario = Depends(require_role(["admin_mdr", "coordenador", "comite_gestor", "produtor"])),
):
    produto = Produto(**data.model_dump())
    db.add(produto)
    await db.flush()
    await db.refresh(produto)
    return produto


@router.get("/{produto_id}", response_model=ProdutoOut)
async def get_produto(produto_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Produto).where(Produto.id == produto_id))
    produto = result.scalar_one_or_none()
    if not produto:
        raise HTTPException(status_code=404, detail="Produto não encontrado")
    return produto


@router.put("/{produto_id}", response_model=ProdutoOut)
async def update_produto(
    produto_id: int,
    data: ProdutoUpdate,
    db: AsyncSession = Depends(get_db),
    _: Usuario = Depends(require_role(["admin_mdr", "coordenador", "comite_gestor", "produtor"])),
):
    result = await db.execute(select(Produto).where(Produto.id == produto_id))
    produto = result.scalar_one_or_none()
    if not produto:
        raise HTTPException(status_code=404, detail="Produto não encontrado")
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(produto, field, value)
    await db.flush()
    await db.refresh(produto)
    return produto


@router.delete("/{produto_id}", status_code=204)
async def delete_produto(
    produto_id: int,
    db: AsyncSession = Depends(get_db),
    _: Usuario = Depends(require_role(["admin_mdr", "coordenador"])),
):
    result = await db.execute(select(Produto).where(Produto.id == produto_id))
    produto = result.scalar_one_or_none()
    if not produto:
        raise HTTPException(status_code=404, detail="Produto não encontrado")
    await db.delete(produto)


@router.post("/{produto_id}/contato", response_model=ContatoProdutoOut, status_code=201)
async def contato_produto(
    produto_id: int,
    data: ContatoProdutoCreate,
    db: AsyncSession = Depends(get_db),
):
    """Public endpoint to contact a product's seller."""
    # Find AtorProduto for this product
    result = await db.execute(select(AtorProduto).where(AtorProduto.id_produto == produto_id))
    ator_produto = result.scalar_one_or_none()
    if not ator_produto:
        raise HTTPException(status_code=404, detail="Produto não encontrado ou sem ator associado")
    contato = AtorProdutoContato(
        id_ator_produto=ator_produto.id,
        id_solicitante_ator=data.id_solicitante_ator,
        assunto=data.assunto,
        mensagem=data.mensagem,
    )
    db.add(contato)
    await db.flush()
    await db.refresh(contato)
    return contato


# Atividades Produtivas
@atividades_router.get("", response_model=List[AtividadeProdutivaOut])
async def list_atividades(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(AtividadeProdutiva).order_by(AtividadeProdutiva.nome))
    return result.scalars().all()


@atividades_router.post("", response_model=AtividadeProdutivaOut, status_code=201)
async def create_atividade(
    data: AtividadeProdutivaCreate,
    db: AsyncSession = Depends(get_db),
    _: Usuario = Depends(require_role(["admin_mdr"])),
):
    ativ = AtividadeProdutiva(**data.model_dump())
    db.add(ativ)
    await db.flush()
    await db.refresh(ativ)
    return ativ


@atividades_router.get("/itens", response_model=List[AtividadeProdutivaItemOut])
async def list_atividade_itens(
    id_atividade: Optional[int] = Query(None),
    db: AsyncSession = Depends(get_db),
):
    query = select(AtividadeProdutivaItem)
    if id_atividade:
        query = query.where(AtividadeProdutivaItem.id_atividade_prod == id_atividade)
    result = await db.execute(query.order_by(AtividadeProdutivaItem.nome))
    return result.scalars().all()


@atividades_router.post("/itens", response_model=AtividadeProdutivaItemOut, status_code=201)
async def create_atividade_item(
    data: AtividadeProdutivaItemCreate,
    db: AsyncSession = Depends(get_db),
    _: Usuario = Depends(require_role(["admin_mdr"])),
):
    item = AtividadeProdutivaItem(**data.model_dump())
    db.add(item)
    await db.flush()
    await db.refresh(item)
    return item

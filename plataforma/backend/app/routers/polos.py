from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from sqlalchemy.orm import selectinload
from typing import List, Optional

from app.core.database import get_db
from app.core.deps import require_role
from app.models.usuario import Usuario
from app.models.polo import Polo, polo_municipio_table
from app.models.municipio import Municipio
from app.models.ator import Ator, AtorPolo
from app.models.projeto import Projeto
from app.models.reuniao import Reuniao
from app.models.documento import RotaPoloDocumento
from app.schemas.polo import PoloOut, PoloCreate, PoloUpdate, PoloMapaItem
from app.schemas.ator import AtorOut
from app.schemas.projeto import ProjetoOut, RotaPoloDocumentoOut
from app.schemas.reuniao import ReuniaoOut

router = APIRouter(prefix="/polos", tags=["Polos"])


async def _get_polo_or_404(polo_id: int, db: AsyncSession) -> Polo:
    result = await db.execute(
        select(Polo).options(selectinload(Polo.municipios)).where(Polo.id == polo_id)
    )
    polo = result.scalar_one_or_none()
    if not polo:
        raise HTTPException(status_code=404, detail="Polo não encontrado")
    return polo


@router.get("", response_model=dict)
async def list_polos(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    search: Optional[str] = Query(None),
    id_rota: Optional[int] = Query(None),
    ativo: Optional[bool] = Query(None),
    db: AsyncSession = Depends(get_db),
):
    query = select(Polo).options(selectinload(Polo.municipios))
    if search:
        query = query.where(Polo.nome.ilike(f"%{search}%"))
    if id_rota is not None:
        query = query.where(Polo.id_rota == id_rota)
    if ativo is not None:
        query = query.where(Polo.ativo == ativo)
    count_query = select(func.count()).select_from(select(Polo).subquery())
    total = (await db.execute(count_query)).scalar_one()
    result = await db.execute(query.order_by(Polo.nome).offset((page - 1) * limit).limit(limit))
    items = result.scalars().all()
    return {"total": total, "page": page, "limit": limit, "items": [PoloOut.model_validate(p) for p in items]}


@router.post("", response_model=PoloOut, status_code=201)
async def create_polo(
    data: PoloCreate,
    db: AsyncSession = Depends(get_db),
    _: Usuario = Depends(require_role(["admin_mdr", "coordenador"])),
):
    municipio_ids = data.municipio_ids or []
    polo_data = data.model_dump(exclude={"municipio_ids"})
    polo = Polo(**polo_data)
    db.add(polo)
    await db.flush()

    if municipio_ids:
        muni_result = await db.execute(select(Municipio).where(Municipio.id.in_(municipio_ids)))
        municipios = muni_result.scalars().all()
        polo.municipios = list(municipios)

    await db.flush()
    await db.refresh(polo)
    # Reload with municipios
    result = await db.execute(
        select(Polo).options(selectinload(Polo.municipios)).where(Polo.id == polo.id)
    )
    return result.scalar_one()


@router.get("/{polo_id}", response_model=PoloOut)
async def get_polo(polo_id: int, db: AsyncSession = Depends(get_db)):
    return await _get_polo_or_404(polo_id, db)


@router.put("/{polo_id}", response_model=PoloOut)
async def update_polo(
    polo_id: int,
    data: PoloUpdate,
    db: AsyncSession = Depends(get_db),
    _: Usuario = Depends(require_role(["admin_mdr", "coordenador"])),
):
    polo = await _get_polo_or_404(polo_id, db)
    update_data = data.model_dump(exclude_unset=True)
    municipio_ids = update_data.pop("municipio_ids", None)
    for field, value in update_data.items():
        setattr(polo, field, value)
    if municipio_ids is not None:
        muni_result = await db.execute(select(Municipio).where(Municipio.id.in_(municipio_ids)))
        polo.municipios = list(muni_result.scalars().all())
    await db.flush()
    result = await db.execute(
        select(Polo).options(selectinload(Polo.municipios)).where(Polo.id == polo_id)
    )
    return result.scalar_one()


@router.delete("/{polo_id}", status_code=204)
async def delete_polo(
    polo_id: int,
    db: AsyncSession = Depends(get_db),
    _: Usuario = Depends(require_role(["admin_mdr"])),
):
    polo = await _get_polo_or_404(polo_id, db)
    await db.delete(polo)


@router.get("/{polo_id}/mapa", response_model=PoloMapaItem)
async def get_polo_mapa(polo_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Polo).options(selectinload(Polo.sede_municipio)).where(Polo.id == polo_id)
    )
    polo = result.scalar_one_or_none()
    if not polo:
        raise HTTPException(status_code=404, detail="Polo não encontrado")
    lat = lon = None
    if polo.sede_municipio:
        lat = polo.sede_municipio.lat
        lon = polo.sede_municipio.lon
    return PoloMapaItem(
        id=polo.id, nome=polo.nome, id_rota=polo.id_rota,
        lat=lat, lon=lon, score=polo.score, sn_prioritario=polo.sn_prioritario
    )


@router.get("/{polo_id}/atores", response_model=List[AtorOut])
async def get_polo_atores(polo_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Ator)
        .join(AtorPolo, AtorPolo.id_ator == Ator.id)
        .options(selectinload(Ator.tipo_rel))
        .where(AtorPolo.id_polo == polo_id)
    )
    return result.scalars().all()


@router.get("/{polo_id}/projetos", response_model=List[ProjetoOut])
async def get_polo_projetos(polo_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Projeto).where(Projeto.id_polo == polo_id))
    return result.scalars().all()


@router.get("/{polo_id}/reunioes", response_model=List[ReuniaoOut])
async def get_polo_reunioes(polo_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Reuniao)
        .options(selectinload(Reuniao.participantes))
        .where(Reuniao.id_polo == polo_id)
    )
    return result.scalars().all()


@router.get("/{polo_id}/documentos", response_model=List[RotaPoloDocumentoOut])
async def get_polo_documentos(polo_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(RotaPoloDocumento).where(RotaPoloDocumento.id_polo == polo_id))
    return result.scalars().all()

from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime, date


class PoloBase(BaseModel):
    nome: str
    id_rota: int
    codigo: Optional[str] = None
    descricao: Optional[str] = None
    id_regiao: Optional[int] = None
    id_sede_municipio: Optional[int] = None
    dt_fundacao: Optional[date] = None
    qt_associacoes: Optional[int] = None
    qt_produtores: Optional[int] = None
    qt_familias: Optional[int] = None
    vl_estimativa_producao: Optional[float] = None
    score: Optional[float] = None
    sn_prioritario: bool = False
    ativo: bool = True


class PoloCreate(PoloBase):
    municipio_ids: Optional[List[int]] = None


class PoloUpdate(BaseModel):
    nome: Optional[str] = None
    codigo: Optional[str] = None
    descricao: Optional[str] = None
    id_regiao: Optional[int] = None
    id_sede_municipio: Optional[int] = None
    dt_fundacao: Optional[date] = None
    qt_associacoes: Optional[int] = None
    qt_produtores: Optional[int] = None
    qt_familias: Optional[int] = None
    vl_estimativa_producao: Optional[float] = None
    score: Optional[float] = None
    sn_prioritario: Optional[bool] = None
    ativo: Optional[bool] = None
    municipio_ids: Optional[List[int]] = None


class MunicipioSimple(BaseModel):
    id: int
    nome: str
    lat: Optional[float] = None
    lon: Optional[float] = None

    model_config = {"from_attributes": True}


class PoloOut(PoloBase):
    id: int
    created_at: datetime
    municipios: List[MunicipioSimple] = []

    model_config = {"from_attributes": True}


class PoloMapaItem(BaseModel):
    id: int
    nome: str
    id_rota: int
    rota_nome: Optional[str] = None
    lat: Optional[float] = None
    lon: Optional[float] = None
    score: Optional[float] = None
    sn_prioritario: bool = False

    model_config = {"from_attributes": True}

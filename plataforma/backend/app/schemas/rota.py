from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class RotaBase(BaseModel):
    nome: str
    descricao: Optional[str] = None
    imagem_url: Optional[str] = None
    projeto_area: Optional[str] = None
    ativo: bool = True


class RotaCreate(RotaBase):
    pass


class RotaUpdate(BaseModel):
    nome: Optional[str] = None
    descricao: Optional[str] = None
    imagem_url: Optional[str] = None
    projeto_area: Optional[str] = None
    ativo: Optional[bool] = None


class RotaOut(RotaBase):
    id: int
    created_at: datetime
    created_by: Optional[int] = None

    model_config = {"from_attributes": True}


class PoloMapaItem(BaseModel):
    id: int
    nome: str
    lat: Optional[float] = None
    lon: Optional[float] = None
    score: Optional[float] = None
    sn_prioritario: bool = False

    model_config = {"from_attributes": True}


class EstadoOut(BaseModel):
    id: int
    nome: str
    sigla: str
    ddd: Optional[str] = None
    cd_ibge: Optional[str] = None

    model_config = {"from_attributes": True}


class RegiaoOut(BaseModel):
    id: int
    nome: str
    descricao: Optional[str] = None
    nr_habitantes: Optional[int] = None

    model_config = {"from_attributes": True}


class RegiaoCreate(BaseModel):
    nome: str
    descricao: Optional[str] = None
    nr_habitantes: Optional[int] = None
    estado_ids: Optional[List[int]] = None


class RegiaoUpdate(BaseModel):
    nome: Optional[str] = None
    descricao: Optional[str] = None
    nr_habitantes: Optional[int] = None
    estado_ids: Optional[List[int]] = None


class EstadoCreate(BaseModel):
    nome: str
    sigla: str
    ddd: Optional[str] = None
    cd_ibge: Optional[str] = None


class EstadoUpdate(BaseModel):
    nome: Optional[str] = None
    sigla: Optional[str] = None
    ddd: Optional[str] = None
    cd_ibge: Optional[str] = None

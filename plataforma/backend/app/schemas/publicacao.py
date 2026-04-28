from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class PublicacaoBase(BaseModel):
    titulo: str
    conteudo: str
    imagem_url: Optional[str] = None
    tipo: str = "noticia"
    published_at: Optional[datetime] = None


class PublicacaoCreate(PublicacaoBase):
    pass


class PublicacaoUpdate(BaseModel):
    titulo: Optional[str] = None
    conteudo: Optional[str] = None
    imagem_url: Optional[str] = None
    tipo: Optional[str] = None
    published_at: Optional[datetime] = None


class PublicacaoOut(PublicacaoBase):
    id: int
    created_by: Optional[int] = None
    created_at: datetime

    model_config = {"from_attributes": True}


class MunicipioBase(BaseModel):
    nome: str
    id_estado: int
    cd_ibge: Optional[str] = None
    cep: Optional[str] = None
    lat: Optional[float] = None
    lon: Optional[float] = None


class MunicipioCreate(MunicipioBase):
    pass


class MunicipioUpdate(BaseModel):
    nome: Optional[str] = None
    cd_ibge: Optional[str] = None
    cep: Optional[str] = None
    lat: Optional[float] = None
    lon: Optional[float] = None


class MunicipioOut(MunicipioBase):
    id: int

    model_config = {"from_attributes": True}

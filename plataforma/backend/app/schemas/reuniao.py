from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class ReuniaoParticipanteBase(BaseModel):
    id_ator: Optional[int] = None
    tipo: str = "externo"


class ReuniaoParticipanteCreate(ReuniaoParticipanteBase):
    pass


class ReuniaoParticipanteOut(ReuniaoParticipanteBase):
    id: int
    id_reuniao: int

    model_config = {"from_attributes": True}


class ReuniaoBase(BaseModel):
    assunto: str
    id_polo: Optional[int] = None
    id_projeto: Optional[int] = None
    pauta: Optional[str] = None
    tipo: Optional[str] = None
    dt_inicio: Optional[datetime] = None
    dt_fim: Optional[datetime] = None
    descricao: Optional[str] = None
    endereco: Optional[str] = None
    obs: Optional[str] = None
    lista_presenca_url: Optional[str] = None
    ata_url: Optional[str] = None


class ReuniaoCreate(ReuniaoBase):
    participantes: Optional[List[ReuniaoParticipanteCreate]] = None


class ReuniaoUpdate(BaseModel):
    assunto: Optional[str] = None
    id_polo: Optional[int] = None
    id_projeto: Optional[int] = None
    pauta: Optional[str] = None
    tipo: Optional[str] = None
    dt_inicio: Optional[datetime] = None
    dt_fim: Optional[datetime] = None
    descricao: Optional[str] = None
    endereco: Optional[str] = None
    obs: Optional[str] = None
    lista_presenca_url: Optional[str] = None
    ata_url: Optional[str] = None


class ReuniaoOut(ReuniaoBase):
    id: int
    created_by: Optional[int] = None
    created_at: datetime
    participantes: List[ReuniaoParticipanteOut] = []

    model_config = {"from_attributes": True}

from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class AtendimentoRespostaBase(BaseModel):
    resposta: str
    arquivo_url: Optional[str] = None


class AtendimentoRespostaCreate(AtendimentoRespostaBase):
    pass


class AtendimentoRespostaOut(AtendimentoRespostaBase):
    id: int
    id_atendimento: int
    id_responsavel: Optional[int] = None
    created_at: datetime

    model_config = {"from_attributes": True}


class AtendimentoBase(BaseModel):
    descricao: str
    id_solicitante: Optional[int] = None
    id_polo: Optional[int] = None
    id_projeto: Optional[int] = None
    tipo: Optional[str] = None
    classificacao: Optional[str] = None
    status: str = "aberto"


class AtendimentoCreate(AtendimentoBase):
    pass


class AtendimentoUpdate(BaseModel):
    descricao: Optional[str] = None
    id_solicitante: Optional[int] = None
    id_polo: Optional[int] = None
    id_projeto: Optional[int] = None
    tipo: Optional[str] = None
    classificacao: Optional[str] = None
    status: Optional[str] = None


class AtendimentoOut(AtendimentoBase):
    id: int
    created_at: datetime
    updated_at: datetime
    respostas: List[AtendimentoRespostaOut] = []

    model_config = {"from_attributes": True}

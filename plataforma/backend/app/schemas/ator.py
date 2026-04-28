from pydantic import BaseModel
from typing import Optional, Any
from datetime import datetime


class AtorTipoBase(BaseModel):
    nome: str
    descricao: Optional[str] = None


class AtorTipoCreate(AtorTipoBase):
    pass


class AtorTipoOut(AtorTipoBase):
    id: int

    model_config = {"from_attributes": True}


class AtorBase(BaseModel):
    nome: str
    tipo: Optional[int] = None
    cpf_cnpj: Optional[str] = None
    razao_social: Optional[str] = None
    email: Optional[str] = None
    telefone: Optional[str] = None
    endereco: Optional[str] = None
    dados_bancarios: Optional[Any] = None
    ativo: bool = True


class AtorCreate(AtorBase):
    pass


class AtorUpdate(BaseModel):
    nome: Optional[str] = None
    tipo: Optional[int] = None
    cpf_cnpj: Optional[str] = None
    razao_social: Optional[str] = None
    email: Optional[str] = None
    telefone: Optional[str] = None
    endereco: Optional[str] = None
    dados_bancarios: Optional[Any] = None
    ativo: Optional[bool] = None


class AtorOut(AtorBase):
    id: int
    created_at: datetime
    tipo_rel: Optional[AtorTipoOut] = None

    model_config = {"from_attributes": True}


class AtorPoloCreate(BaseModel):
    id_ator: int
    id_polo: int
    obs: Optional[str] = None


class AtorPoloOut(BaseModel):
    id: int
    id_ator: int
    id_polo: int
    obs: Optional[str] = None
    created_at: datetime

    model_config = {"from_attributes": True}


class StakeholderBase(BaseModel):
    nome: str
    id_rota: Optional[int] = None
    id_polo: Optional[int] = None
    id_ator: Optional[int] = None
    instituicao: Optional[str] = None
    funcao: Optional[str] = None
    telefone: Optional[str] = None
    email: Optional[str] = None


class StakeholderCreate(StakeholderBase):
    pass


class StakeholderUpdate(BaseModel):
    nome: Optional[str] = None
    instituicao: Optional[str] = None
    funcao: Optional[str] = None
    telefone: Optional[str] = None
    email: Optional[str] = None


class StakeholderOut(StakeholderBase):
    id: int

    model_config = {"from_attributes": True}

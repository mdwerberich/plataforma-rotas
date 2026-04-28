from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class AtividadeProdutivaBase(BaseModel):
    nome: str
    obs: Optional[str] = None


class AtividadeProdutivaCreate(AtividadeProdutivaBase):
    pass


class AtividadeProdutivaOut(AtividadeProdutivaBase):
    id: int

    model_config = {"from_attributes": True}


class AtividadeProdutivaItemBase(BaseModel):
    nome: str
    id_atividade_prod: int
    obs: Optional[str] = None


class AtividadeProdutivaItemCreate(AtividadeProdutivaItemBase):
    pass


class AtividadeProdutivaItemOut(AtividadeProdutivaItemBase):
    id: int

    model_config = {"from_attributes": True}


class ProdutoBase(BaseModel):
    nome: str
    id_ator: Optional[int] = None
    cd_produto: Optional[str] = None
    id_atividade_prod_item: Optional[int] = None
    descricao: Optional[str] = None
    obs: Optional[str] = None
    imagem_url: Optional[str] = None
    qt_estoque: Optional[float] = None
    unidade: Optional[str] = None
    ativo: bool = True


class ProdutoCreate(ProdutoBase):
    pass


class ProdutoUpdate(BaseModel):
    nome: Optional[str] = None
    cd_produto: Optional[str] = None
    id_atividade_prod_item: Optional[int] = None
    descricao: Optional[str] = None
    obs: Optional[str] = None
    imagem_url: Optional[str] = None
    qt_estoque: Optional[float] = None
    unidade: Optional[str] = None
    ativo: Optional[bool] = None


class ProdutoOut(ProdutoBase):
    id: int

    model_config = {"from_attributes": True}


class AtorProdutoBase(BaseModel):
    id_ator: int
    id_produto: int
    qt_estoque: Optional[float] = None
    detalhe: Optional[str] = None
    obs: Optional[str] = None


class AtorProdutoCreate(AtorProdutoBase):
    pass


class AtorProdutoOut(AtorProdutoBase):
    id: int

    model_config = {"from_attributes": True}


class ContatoProdutoCreate(BaseModel):
    id_solicitante_ator: Optional[int] = None
    assunto: str
    mensagem: str


class ContatoProdutoOut(BaseModel):
    id: int
    id_ator_produto: int
    id_solicitante_ator: Optional[int] = None
    assunto: str
    mensagem: str
    created_at: datetime

    model_config = {"from_attributes": True}

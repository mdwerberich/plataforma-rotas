from pydantic import BaseModel
from typing import Optional
from datetime import datetime, date


class EixoBase(BaseModel):
    nome: str
    descricao: Optional[str] = None


class EixoCreate(EixoBase):
    pass


class EixoOut(EixoBase):
    id: int

    model_config = {"from_attributes": True}


class ProjetoBase(BaseModel):
    nome: str
    codigo: Optional[str] = None
    objetivo: Optional[str] = None
    id_rota: Optional[int] = None
    id_polo: Optional[int] = None
    id_eixo: Optional[int] = None
    status: str = "planejamento"
    periodo_inicio: Optional[date] = None
    periodo_fim: Optional[date] = None
    vl_previsto: Optional[float] = None
    vl_executado: Optional[float] = None
    justificativa: Optional[str] = None
    beneficiarios: Optional[str] = None
    riscos: Optional[str] = None
    premissas: Optional[str] = None
    estrategia: Optional[str] = None
    indicadores: Optional[str] = None


class ProjetoCreate(ProjetoBase):
    pass


class ProjetoUpdate(BaseModel):
    nome: Optional[str] = None
    codigo: Optional[str] = None
    objetivo: Optional[str] = None
    id_rota: Optional[int] = None
    id_polo: Optional[int] = None
    id_eixo: Optional[int] = None
    status: Optional[str] = None
    periodo_inicio: Optional[date] = None
    periodo_fim: Optional[date] = None
    vl_previsto: Optional[float] = None
    vl_executado: Optional[float] = None
    justificativa: Optional[str] = None
    beneficiarios: Optional[str] = None
    riscos: Optional[str] = None
    premissas: Optional[str] = None
    estrategia: Optional[str] = None
    indicadores: Optional[str] = None


class ProjetoOut(ProjetoBase):
    id: int
    created_by: Optional[int] = None
    created_at: datetime

    model_config = {"from_attributes": True}


class MonitoramentoBase(BaseModel):
    id_projeto: int
    descricao: Optional[str] = None
    indicadores: Optional[dict] = None
    fotos: Optional[dict] = None
    dt_monitoramento: Optional[date] = None


class MonitoramentoCreate(MonitoramentoBase):
    pass


class MonitoramentoUpdate(BaseModel):
    descricao: Optional[str] = None
    indicadores: Optional[dict] = None
    fotos: Optional[dict] = None
    dt_monitoramento: Optional[date] = None


class MonitoramentoOut(MonitoramentoBase):
    id: int
    created_by: Optional[int] = None
    created_at: datetime

    model_config = {"from_attributes": True}


class ProjetoDocumentoBase(BaseModel):
    id_projeto: int
    tipo: Optional[str] = None
    titulo: str
    ementa: Optional[str] = None
    dt_emissao: Optional[date] = None
    nm_arquivo: Optional[str] = None
    ds_caminho: Optional[str] = None


class ProjetoDocumentoCreate(ProjetoDocumentoBase):
    pass


class ProjetoDocumentoOut(ProjetoDocumentoBase):
    id: int
    created_at: datetime

    model_config = {"from_attributes": True}


class RotaPoloDocumentoBase(BaseModel):
    id_rota: Optional[int] = None
    id_polo: Optional[int] = None
    tipo: Optional[str] = None
    titulo: str
    ementa: Optional[str] = None
    dt_emissao: Optional[date] = None
    dt_validade: Optional[date] = None
    nm_arquivo: Optional[str] = None
    ds_caminho: Optional[str] = None


class RotaPoloDocumentoCreate(RotaPoloDocumentoBase):
    pass


class RotaPoloDocumentoOut(RotaPoloDocumentoBase):
    id: int
    created_at: datetime

    model_config = {"from_attributes": True}

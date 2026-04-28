from sqlalchemy import String, Text, Boolean, DateTime, Date, Float, Integer, ForeignKey, Enum as SAEnum, JSON
from sqlalchemy.orm import Mapped, mapped_column, relationship
from datetime import datetime, timezone, date
import enum
from app.models.base import Base


class ProjetoStatusEnum(str, enum.Enum):
    planejamento = "planejamento"
    em_execucao = "em_execucao"
    concluido = "concluido"
    suspenso = "suspenso"
    cancelado = "cancelado"


class Eixo(Base):
    __tablename__ = "eixos"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    nome: Mapped[str] = mapped_column(String(200), nullable=False)
    descricao: Mapped[str | None] = mapped_column(Text, nullable=True)

    projetos: Mapped[list["Projeto"]] = relationship("Projeto", back_populates="eixo")


class Projeto(Base):
    __tablename__ = "projetos"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    codigo: Mapped[str | None] = mapped_column(String(50), nullable=True, unique=True)
    nome: Mapped[str] = mapped_column(String(300), nullable=False)
    objetivo: Mapped[str | None] = mapped_column(Text, nullable=True)
    id_rota: Mapped[int | None] = mapped_column(Integer, ForeignKey("rotas.id"), nullable=True)
    id_polo: Mapped[int | None] = mapped_column(Integer, ForeignKey("polos.id"), nullable=True)
    id_eixo: Mapped[int | None] = mapped_column(Integer, ForeignKey("eixos.id"), nullable=True)
    status: Mapped[str] = mapped_column(
        SAEnum(ProjetoStatusEnum, name="projeto_status_enum", values_callable=lambda x: [e.value for e in x]),
        nullable=False,
        default=ProjetoStatusEnum.planejamento.value,
    )
    periodo_inicio: Mapped[date | None] = mapped_column(Date, nullable=True)
    periodo_fim: Mapped[date | None] = mapped_column(Date, nullable=True)
    vl_previsto: Mapped[float | None] = mapped_column(Float, nullable=True)
    vl_executado: Mapped[float | None] = mapped_column(Float, nullable=True)
    justificativa: Mapped[str | None] = mapped_column(Text, nullable=True)
    beneficiarios: Mapped[str | None] = mapped_column(Text, nullable=True)
    riscos: Mapped[str | None] = mapped_column(Text, nullable=True)
    premissas: Mapped[str | None] = mapped_column(Text, nullable=True)
    estrategia: Mapped[str | None] = mapped_column(Text, nullable=True)
    indicadores: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_by: Mapped[int | None] = mapped_column(Integer, ForeignKey("usuarios.id"), nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    rota: Mapped["Rota | None"] = relationship("Rota", back_populates="projetos")  # type: ignore
    polo: Mapped["Polo | None"] = relationship("Polo", back_populates="projetos")  # type: ignore
    eixo: Mapped["Eixo | None"] = relationship("Eixo", back_populates="projetos")
    monitoramentos: Mapped[list["Monitoramento"]] = relationship("Monitoramento", back_populates="projeto")
    reunioes: Mapped[list["Reuniao"]] = relationship("Reuniao", back_populates="projeto")  # type: ignore
    atendimentos: Mapped[list["Atendimento"]] = relationship("Atendimento", back_populates="projeto")  # type: ignore
    documentos: Mapped[list["ProjetoDocumento"]] = relationship("ProjetoDocumento", back_populates="projeto")


class Monitoramento(Base):
    __tablename__ = "monitoramentos"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    id_projeto: Mapped[int] = mapped_column(Integer, ForeignKey("projetos.id"), nullable=False)
    descricao: Mapped[str | None] = mapped_column(Text, nullable=True)
    indicadores: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    fotos: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    dt_monitoramento: Mapped[date | None] = mapped_column(Date, nullable=True)
    created_by: Mapped[int | None] = mapped_column(Integer, ForeignKey("usuarios.id"), nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    projeto: Mapped["Projeto"] = relationship("Projeto", back_populates="monitoramentos")

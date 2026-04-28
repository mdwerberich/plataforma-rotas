from sqlalchemy import String, Text, Boolean, DateTime, Integer, ForeignKey, JSON
from sqlalchemy.orm import Mapped, mapped_column, relationship
from datetime import datetime, timezone
from app.models.base import Base


class AtorTipo(Base):
    __tablename__ = "ator_tipos"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    nome: Mapped[str] = mapped_column(String(100), nullable=False)
    descricao: Mapped[str | None] = mapped_column(Text, nullable=True)

    atores: Mapped[list["Ator"]] = relationship("Ator", back_populates="tipo_rel")


class Ator(Base):
    __tablename__ = "atores"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    tipo: Mapped[int | None] = mapped_column(Integer, ForeignKey("ator_tipos.id"), nullable=True)
    nome: Mapped[str] = mapped_column(String(200), nullable=False)
    cpf_cnpj: Mapped[str | None] = mapped_column(String(20), nullable=True, index=True)
    razao_social: Mapped[str | None] = mapped_column(String(300), nullable=True)
    email: Mapped[str | None] = mapped_column(String(255), nullable=True)
    telefone: Mapped[str | None] = mapped_column(String(20), nullable=True)
    endereco: Mapped[str | None] = mapped_column(Text, nullable=True)
    dados_bancarios: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    ativo: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    tipo_rel: Mapped["AtorTipo | None"] = relationship("AtorTipo", back_populates="atores")
    ator_polos: Mapped[list["AtorPolo"]] = relationship("AtorPolo", back_populates="ator")
    ator_produtos: Mapped[list["AtorProduto"]] = relationship("AtorProduto", back_populates="ator")
    reuniao_participantes: Mapped[list["ReuniaoParticipante"]] = relationship(  # type: ignore
        "ReuniaoParticipante", back_populates="ator"
    )
    atendimentos_solicitados: Mapped[list["Atendimento"]] = relationship(  # type: ignore
        "Atendimento", back_populates="solicitante"
    )
    stakeholders: Mapped[list["Stakeholder"]] = relationship("Stakeholder", back_populates="ator_ref")  # type: ignore


class AtorPolo(Base):
    __tablename__ = "ator_polo"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    id_ator: Mapped[int] = mapped_column(Integer, ForeignKey("atores.id"), nullable=False)
    id_polo: Mapped[int] = mapped_column(Integer, ForeignKey("polos.id"), nullable=False)
    obs: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    ator: Mapped["Ator"] = relationship("Ator", back_populates="ator_polos")
    polo: Mapped["Polo"] = relationship("Polo", back_populates="ator_polos")  # type: ignore


class Stakeholder(Base):
    __tablename__ = "stakeholders"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    id_rota: Mapped[int | None] = mapped_column(Integer, ForeignKey("rotas.id"), nullable=True)
    id_polo: Mapped[int | None] = mapped_column(Integer, ForeignKey("polos.id"), nullable=True)
    id_ator: Mapped[int | None] = mapped_column(Integer, ForeignKey("atores.id"), nullable=True)
    nome: Mapped[str] = mapped_column(String(200), nullable=False)
    instituicao: Mapped[str | None] = mapped_column(String(300), nullable=True)
    funcao: Mapped[str | None] = mapped_column(String(200), nullable=True)
    telefone: Mapped[str | None] = mapped_column(String(20), nullable=True)
    email: Mapped[str | None] = mapped_column(String(255), nullable=True)

    rota: Mapped["Rota | None"] = relationship("Rota", back_populates="stakeholders")  # type: ignore
    polo: Mapped["Polo | None"] = relationship("Polo", back_populates="stakeholders")  # type: ignore
    ator_ref: Mapped["Ator | None"] = relationship("Ator", back_populates="stakeholders")

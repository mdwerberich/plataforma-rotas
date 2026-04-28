from sqlalchemy import (
    String, Text, Boolean, DateTime, Integer, Float, Date,
    ForeignKey, Table, Column
)
from sqlalchemy.orm import Mapped, mapped_column, relationship
from datetime import datetime, timezone
from app.models.base import Base


# Association table for Polo <-> Municipio
polo_municipio_table = Table(
    "polo_municipio",
    Base.metadata,
    Column("id_polo", Integer, ForeignKey("polos.id"), primary_key=True),
    Column("id_municipio", Integer, ForeignKey("municipios.id"), primary_key=True),
)


class Polo(Base):
    __tablename__ = "polos"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    id_rota: Mapped[int] = mapped_column(Integer, ForeignKey("rotas.id"), nullable=False)
    codigo: Mapped[str | None] = mapped_column(String(50), nullable=True, unique=True)
    nome: Mapped[str] = mapped_column(String(200), nullable=False)
    descricao: Mapped[str | None] = mapped_column(Text, nullable=True)
    id_regiao: Mapped[int | None] = mapped_column(Integer, ForeignKey("regioes.id"), nullable=True)
    id_sede_municipio: Mapped[int | None] = mapped_column(Integer, ForeignKey("municipios.id"), nullable=True)
    dt_fundacao: Mapped[datetime | None] = mapped_column(Date, nullable=True)
    qt_associacoes: Mapped[int | None] = mapped_column(Integer, nullable=True)
    qt_produtores: Mapped[int | None] = mapped_column(Integer, nullable=True)
    qt_familias: Mapped[int | None] = mapped_column(Integer, nullable=True)
    vl_estimativa_producao: Mapped[float | None] = mapped_column(Float, nullable=True)
    score: Mapped[float | None] = mapped_column(Float, nullable=True)
    sn_prioritario: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    ativo: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    rota: Mapped["Rota"] = relationship("Rota", back_populates="polos")  # type: ignore
    regiao: Mapped["Regiao | None"] = relationship("Regiao", back_populates="polos")  # type: ignore
    sede_municipio: Mapped["Municipio | None"] = relationship("Municipio", back_populates="polos_sede")  # type: ignore
    municipios: Mapped[list["Municipio"]] = relationship(  # type: ignore
        "Municipio", secondary=polo_municipio_table
    )
    ator_polos: Mapped[list["AtorPolo"]] = relationship("AtorPolo", back_populates="polo")  # type: ignore
    projetos: Mapped[list["Projeto"]] = relationship("Projeto", back_populates="polo")  # type: ignore
    reunioes: Mapped[list["Reuniao"]] = relationship("Reuniao", back_populates="polo")  # type: ignore
    atendimentos: Mapped[list["Atendimento"]] = relationship("Atendimento", back_populates="polo")  # type: ignore
    stakeholders: Mapped[list["Stakeholder"]] = relationship("Stakeholder", back_populates="polo")  # type: ignore
    documentos: Mapped[list["RotaPoloDocumento"]] = relationship(  # type: ignore
        "RotaPoloDocumento", foreign_keys="RotaPoloDocumento.id_polo", back_populates="polo"
    )

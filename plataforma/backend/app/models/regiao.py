from sqlalchemy import String, Text, Integer, Table, Column, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.models.base import Base


# Association table for Regiao <-> Estado
regiao_estado_table = Table(
    "regiao_estado",
    Base.metadata,
    Column("id_regiao", Integer, ForeignKey("regioes.id"), primary_key=True),
    Column("id_estado", Integer, ForeignKey("estados.id"), primary_key=True),
)


class Regiao(Base):
    __tablename__ = "regioes"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    nome: Mapped[str] = mapped_column(String(200), nullable=False)
    descricao: Mapped[str | None] = mapped_column(Text, nullable=True)
    nr_habitantes: Mapped[int | None] = mapped_column(Integer, nullable=True)

    estados: Mapped[list["Estado"]] = relationship(
        "Estado", secondary=regiao_estado_table, back_populates="regioes"
    )
    polos: Mapped[list["Polo"]] = relationship("Polo", back_populates="regiao")  # type: ignore


class Estado(Base):
    __tablename__ = "estados"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    nome: Mapped[str] = mapped_column(String(200), nullable=False)
    sigla: Mapped[str] = mapped_column(String(2), unique=True, nullable=False)
    ddd: Mapped[str | None] = mapped_column(String(50), nullable=True)
    cd_ibge: Mapped[str | None] = mapped_column(String(10), nullable=True)

    regioes: Mapped[list["Regiao"]] = relationship(
        "Regiao", secondary=regiao_estado_table, back_populates="estados"
    )
    municipios: Mapped[list["Municipio"]] = relationship("Municipio", back_populates="estado")  # type: ignore

from sqlalchemy import String, Float, Integer, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.models.base import Base


class Municipio(Base):
    __tablename__ = "municipios"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    id_estado: Mapped[int] = mapped_column(Integer, ForeignKey("estados.id"), nullable=False)
    nome: Mapped[str] = mapped_column(String(200), nullable=False)
    cd_ibge: Mapped[str | None] = mapped_column(String(10), nullable=True, index=True)
    cep: Mapped[str | None] = mapped_column(String(10), nullable=True)
    lat: Mapped[float | None] = mapped_column(Float, nullable=True)
    lon: Mapped[float | None] = mapped_column(Float, nullable=True)

    estado: Mapped["Estado"] = relationship("Estado", back_populates="municipios")  # type: ignore
    polos_sede: Mapped[list["Polo"]] = relationship("Polo", back_populates="sede_municipio")  # type: ignore

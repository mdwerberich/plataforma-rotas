from sqlalchemy import String, Text, DateTime, Date, Integer, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship
from datetime import datetime, timezone, date
from app.models.base import Base


class ProjetoDocumento(Base):
    __tablename__ = "projeto_documentos"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    id_projeto: Mapped[int] = mapped_column(Integer, ForeignKey("projetos.id"), nullable=False)
    tipo: Mapped[str | None] = mapped_column(String(100), nullable=True)
    titulo: Mapped[str] = mapped_column(String(300), nullable=False)
    ementa: Mapped[str | None] = mapped_column(Text, nullable=True)
    dt_emissao: Mapped[date | None] = mapped_column(Date, nullable=True)
    nm_arquivo: Mapped[str | None] = mapped_column(String(300), nullable=True)
    ds_caminho: Mapped[str | None] = mapped_column(String(500), nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    projeto: Mapped["Projeto"] = relationship("Projeto", back_populates="documentos")  # type: ignore


class RotaPoloDocumento(Base):
    __tablename__ = "rota_polo_documentos"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    id_rota: Mapped[int | None] = mapped_column(Integer, ForeignKey("rotas.id"), nullable=True)
    id_polo: Mapped[int | None] = mapped_column(Integer, ForeignKey("polos.id"), nullable=True)
    tipo: Mapped[str | None] = mapped_column(String(100), nullable=True)
    titulo: Mapped[str] = mapped_column(String(300), nullable=False)
    ementa: Mapped[str | None] = mapped_column(Text, nullable=True)
    dt_emissao: Mapped[date | None] = mapped_column(Date, nullable=True)
    dt_validade: Mapped[date | None] = mapped_column(Date, nullable=True)
    nm_arquivo: Mapped[str | None] = mapped_column(String(300), nullable=True)
    ds_caminho: Mapped[str | None] = mapped_column(String(500), nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    rota: Mapped["Rota | None"] = relationship(  # type: ignore
        "Rota", foreign_keys=[id_rota], back_populates="documentos"
    )
    polo: Mapped["Polo | None"] = relationship(  # type: ignore
        "Polo", foreign_keys=[id_polo], back_populates="documentos"
    )

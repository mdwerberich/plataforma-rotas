from sqlalchemy import String, Text, Boolean, DateTime, Integer, ForeignKey, Enum as SAEnum
from sqlalchemy.orm import Mapped, mapped_column, relationship
from datetime import datetime, timezone
import enum
from app.models.base import Base


class ProjetoAreaEnum(str, enum.Enum):
    biodiversidade = "biodiversidade"
    eco_circular = "eco_circular"
    fruticultura = "fruticultura"
    tic = "tic"
    acai = "acai"
    cacau = "cacau"
    cordeiro = "cordeiro"
    leite = "leite"
    peixe = "peixe"
    mel = "mel"


class Rota(Base):
    __tablename__ = "rotas"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    nome: Mapped[str] = mapped_column(String(200), nullable=False)
    descricao: Mapped[str | None] = mapped_column(Text, nullable=True)
    imagem_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    projeto_area: Mapped[str | None] = mapped_column(
        SAEnum(ProjetoAreaEnum, name="projeto_area_enum", values_callable=lambda x: [e.value for e in x]),
        nullable=True,
    )
    ativo: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )
    created_by: Mapped[int | None] = mapped_column(Integer, ForeignKey("usuarios.id"), nullable=True)

    polos: Mapped[list["Polo"]] = relationship("Polo", back_populates="rota")  # type: ignore
    projetos: Mapped[list["Projeto"]] = relationship("Projeto", back_populates="rota")  # type: ignore
    stakeholders: Mapped[list["Stakeholder"]] = relationship("Stakeholder", back_populates="rota")  # type: ignore
    documentos: Mapped[list["RotaPoloDocumento"]] = relationship(  # type: ignore
        "RotaPoloDocumento", foreign_keys="RotaPoloDocumento.id_rota", back_populates="rota"
    )

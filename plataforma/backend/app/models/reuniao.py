from sqlalchemy import String, Text, DateTime, Integer, ForeignKey, Enum as SAEnum
from sqlalchemy.orm import Mapped, mapped_column, relationship
from datetime import datetime, timezone
import enum
from app.models.base import Base


class ReuniaoTipoEnum(str, enum.Enum):
    ordinaria = "ordinaria"
    extraordinaria = "extraordinaria"
    workshop = "workshop"
    seminario = "seminario"
    outro = "outro"


class ParticipanteTipoEnum(str, enum.Enum):
    interno = "interno"
    externo = "externo"


class Reuniao(Base):
    __tablename__ = "reunioes"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    assunto: Mapped[str] = mapped_column(String(300), nullable=False)
    id_polo: Mapped[int | None] = mapped_column(Integer, ForeignKey("polos.id"), nullable=True)
    id_projeto: Mapped[int | None] = mapped_column(Integer, ForeignKey("projetos.id"), nullable=True)
    pauta: Mapped[str | None] = mapped_column(Text, nullable=True)
    tipo: Mapped[str | None] = mapped_column(
        SAEnum(ReuniaoTipoEnum, name="reuniao_tipo_enum", values_callable=lambda x: [e.value for e in x]),
        nullable=True,
    )
    dt_inicio: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    dt_fim: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    descricao: Mapped[str | None] = mapped_column(Text, nullable=True)
    endereco: Mapped[str | None] = mapped_column(Text, nullable=True)
    obs: Mapped[str | None] = mapped_column(Text, nullable=True)
    lista_presenca_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    ata_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    created_by: Mapped[int | None] = mapped_column(Integer, ForeignKey("usuarios.id"), nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    polo: Mapped["Polo | None"] = relationship("Polo", back_populates="reunioes")  # type: ignore
    projeto: Mapped["Projeto | None"] = relationship("Projeto", back_populates="reunioes")  # type: ignore
    participantes: Mapped[list["ReuniaoParticipante"]] = relationship(
        "ReuniaoParticipante", back_populates="reuniao"
    )


class ReuniaoParticipante(Base):
    __tablename__ = "reuniao_participantes"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    id_reuniao: Mapped[int] = mapped_column(Integer, ForeignKey("reunioes.id"), nullable=False)
    id_ator: Mapped[int | None] = mapped_column(Integer, ForeignKey("atores.id"), nullable=True)
    tipo: Mapped[str] = mapped_column(
        SAEnum(ParticipanteTipoEnum, name="participante_tipo_enum", values_callable=lambda x: [e.value for e in x]),
        nullable=False,
        default=ParticipanteTipoEnum.externo.value,
    )

    reuniao: Mapped["Reuniao"] = relationship("Reuniao", back_populates="participantes")
    ator: Mapped["Ator | None"] = relationship("Ator", back_populates="reuniao_participantes")  # type: ignore

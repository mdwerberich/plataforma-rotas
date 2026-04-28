from sqlalchemy import String, Text, DateTime, Integer, ForeignKey, Enum as SAEnum
from sqlalchemy.orm import Mapped, mapped_column, relationship
from datetime import datetime, timezone
import enum
from app.models.base import Base


class AtendimentoTipoEnum(str, enum.Enum):
    duvida = "duvida"
    reclamacao = "reclamacao"
    sugestao = "sugestao"
    solicitacao = "solicitacao"
    elogio = "elogio"


class AtendimentoClassificacaoEnum(str, enum.Enum):
    tecnico = "tecnico"
    administrativo = "administrativo"
    comercial = "comercial"
    juridico = "juridico"
    outro = "outro"


class AtendimentoStatusEnum(str, enum.Enum):
    aberto = "aberto"
    em_atendimento = "em_atendimento"
    encerrado = "encerrado"


class Atendimento(Base):
    __tablename__ = "atendimentos"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    id_solicitante: Mapped[int | None] = mapped_column(Integer, ForeignKey("atores.id"), nullable=True)
    id_polo: Mapped[int | None] = mapped_column(Integer, ForeignKey("polos.id"), nullable=True)
    id_projeto: Mapped[int | None] = mapped_column(Integer, ForeignKey("projetos.id"), nullable=True)
    tipo: Mapped[str | None] = mapped_column(
        SAEnum(AtendimentoTipoEnum, name="atendimento_tipo_enum", values_callable=lambda x: [e.value for e in x]),
        nullable=True,
    )
    classificacao: Mapped[str | None] = mapped_column(
        SAEnum(
            AtendimentoClassificacaoEnum,
            name="atendimento_classificacao_enum",
            values_callable=lambda x: [e.value for e in x],
        ),
        nullable=True,
    )
    descricao: Mapped[str] = mapped_column(Text, nullable=False)
    status: Mapped[str] = mapped_column(
        SAEnum(AtendimentoStatusEnum, name="atendimento_status_enum", values_callable=lambda x: [e.value for e in x]),
        nullable=False,
        default=AtendimentoStatusEnum.aberto.value,
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    solicitante: Mapped["Ator | None"] = relationship("Ator", back_populates="atendimentos_solicitados")  # type: ignore
    polo: Mapped["Polo | None"] = relationship("Polo", back_populates="atendimentos")  # type: ignore
    projeto: Mapped["Projeto | None"] = relationship("Projeto", back_populates="atendimentos")  # type: ignore
    respostas: Mapped[list["AtendimentoResposta"]] = relationship("AtendimentoResposta", back_populates="atendimento")


class AtendimentoResposta(Base):
    __tablename__ = "atendimento_respostas"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    id_atendimento: Mapped[int] = mapped_column(Integer, ForeignKey("atendimentos.id"), nullable=False)
    id_responsavel: Mapped[int | None] = mapped_column(Integer, ForeignKey("usuarios.id"), nullable=True)
    resposta: Mapped[str] = mapped_column(Text, nullable=False)
    arquivo_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    atendimento: Mapped["Atendimento"] = relationship("Atendimento", back_populates="respostas")

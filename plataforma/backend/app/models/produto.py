from sqlalchemy import String, Text, Boolean, DateTime, Integer, Float, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship
from datetime import datetime, timezone
from app.models.base import Base


class AtividadeProdutiva(Base):
    __tablename__ = "atividades_produtivas"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    nome: Mapped[str] = mapped_column(String(200), nullable=False)
    obs: Mapped[str | None] = mapped_column(Text, nullable=True)

    itens: Mapped[list["AtividadeProdutivaItem"]] = relationship(
        "AtividadeProdutivaItem", back_populates="atividade"
    )


class AtividadeProdutivaItem(Base):
    __tablename__ = "atividade_produtiva_itens"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    id_atividade_prod: Mapped[int] = mapped_column(Integer, ForeignKey("atividades_produtivas.id"), nullable=False)
    nome: Mapped[str] = mapped_column(String(200), nullable=False)
    obs: Mapped[str | None] = mapped_column(Text, nullable=True)

    atividade: Mapped["AtividadeProdutiva"] = relationship("AtividadeProdutiva", back_populates="itens")
    produtos: Mapped[list["Produto"]] = relationship("Produto", back_populates="atividade_item")


class Produto(Base):
    __tablename__ = "produtos"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    id_ator: Mapped[int | None] = mapped_column(Integer, ForeignKey("atores.id"), nullable=True)
    cd_produto: Mapped[str | None] = mapped_column(String(50), nullable=True)
    nome: Mapped[str] = mapped_column(String(200), nullable=False)
    id_atividade_prod_item: Mapped[int | None] = mapped_column(
        Integer, ForeignKey("atividade_produtiva_itens.id"), nullable=True
    )
    descricao: Mapped[str | None] = mapped_column(Text, nullable=True)
    obs: Mapped[str | None] = mapped_column(Text, nullable=True)
    imagem_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    qt_estoque: Mapped[float | None] = mapped_column(Float, nullable=True)
    unidade: Mapped[str | None] = mapped_column(String(50), nullable=True)
    ativo: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    atividade_item: Mapped["AtividadeProdutivaItem | None"] = relationship(
        "AtividadeProdutivaItem", back_populates="produtos"
    )
    ator_produtos: Mapped[list["AtorProduto"]] = relationship("AtorProduto", back_populates="produto")


class AtorProduto(Base):
    __tablename__ = "ator_produtos"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    id_ator: Mapped[int] = mapped_column(Integer, ForeignKey("atores.id"), nullable=False)
    id_produto: Mapped[int] = mapped_column(Integer, ForeignKey("produtos.id"), nullable=False)
    qt_estoque: Mapped[float | None] = mapped_column(Float, nullable=True)
    detalhe: Mapped[str | None] = mapped_column(Text, nullable=True)
    obs: Mapped[str | None] = mapped_column(Text, nullable=True)

    ator: Mapped["Ator"] = relationship("Ator", back_populates="ator_produtos")  # type: ignore
    produto: Mapped["Produto"] = relationship("Produto", back_populates="ator_produtos")
    contatos: Mapped[list["AtorProdutoContato"]] = relationship(
        "AtorProdutoContato", back_populates="ator_produto"
    )


class AtorProdutoContato(Base):
    __tablename__ = "ator_produto_contatos"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    id_ator_produto: Mapped[int] = mapped_column(Integer, ForeignKey("ator_produtos.id"), nullable=False)
    id_solicitante_ator: Mapped[int | None] = mapped_column(Integer, ForeignKey("atores.id"), nullable=True)
    assunto: Mapped[str] = mapped_column(String(300), nullable=False)
    mensagem: Mapped[str] = mapped_column(Text, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    ator_produto: Mapped["AtorProduto"] = relationship("AtorProduto", back_populates="contatos")

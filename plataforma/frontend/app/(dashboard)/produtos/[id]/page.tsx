"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Package, MapPin, Star, ShoppingCart, Pencil } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { useProduto, MOCK_PRODUTOS } from "@/hooks/useProdutos";

export default function ProdutoDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: produto, isLoading } = useProduto(Number(id));

  if (isLoading) return <div className="h-40 bg-gray-100 rounded-xl animate-pulse" />;

  const p = produto || MOCK_PRODUTOS[0];

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link href="/produtos" className="p-2 text-gray-500 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="text-xl font-bold text-gray-900">Detalhe do Produto</h1>
        </div>
        <Link
          href={`/produtos/${id}/editar`}
          className="flex items-center gap-1.5 text-sm text-gray-600 border border-gray-300 px-3 py-1.5 rounded-lg hover:bg-gray-50 transition"
        >
          <Pencil className="w-3.5 h-3.5" />
          Editar
        </Link>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        <div className="h-48 bg-gradient-to-br from-green-100 to-green-200 flex items-center justify-center">
          <Package className="w-16 h-16 text-green-500" />
        </div>

        <div className="p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-gray-900">{p.nome}</h2>
              <p className="text-sm text-gray-600 mt-0.5">{p.ator_nome}</p>
            </div>
            {p.certificacao && (
              <span className="flex items-center gap-1 text-sm text-yellow-700 bg-yellow-50 px-3 py-1 rounded-full flex-shrink-0">
                <Star className="w-4 h-4" />
                {p.certificacao}
              </span>
            )}
          </div>

          <p className="text-gray-700 leading-relaxed">{p.descricao}</p>

          <div className="grid grid-cols-3 gap-4 py-4 border-y border-gray-100">
            <div className="text-center">
              <p className="text-2xl font-bold text-green-700">{formatCurrency(p.preco_unitario)}</p>
              <p className="text-xs text-gray-500">por {p.unidade}</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-900">{p.estoque_disponivel}</p>
              <p className="text-xs text-gray-500">disponível</p>
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-gray-700">{p.atividade_produtiva}</p>
              <p className="text-xs text-gray-500">atividade</p>
            </div>
          </div>

          {p.polo_nome && (
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <MapPin className="w-4 h-4 text-gray-400" />
              <Link href={`/polos/${p.polo_id}`} className="text-green-700 hover:underline">
                {p.polo_nome}
              </Link>
            </div>
          )}

          <button className="w-full flex items-center justify-center gap-2 py-3 bg-green-700 text-white rounded-xl font-semibold hover:bg-green-800 transition">
            <ShoppingCart className="w-5 h-5" />
            Entrar em Contato com o Produtor
          </button>
        </div>
      </div>
    </div>
  );
}

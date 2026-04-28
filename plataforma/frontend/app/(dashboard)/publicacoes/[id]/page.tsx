"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Star, Calendar, User, Pencil } from "lucide-react";
import { usePublicacao, MOCK_PUBLICACOES } from "@/hooks/usePublicacoes";
import { formatDate } from "@/lib/utils";

export default function PublicacaoDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: publicacao, isLoading } = usePublicacao(Number(id));

  if (isLoading) return <div className="h-40 bg-gray-100 rounded-xl animate-pulse" />;

  const pub = publicacao || MOCK_PUBLICACOES[0];

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link href="/publicacoes" className="p-2 text-gray-500 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="text-base font-bold text-gray-900">Publicação</h1>
        </div>
        <Link
          href={`/publicacoes/${id}/editar`}
          className="flex items-center gap-1.5 text-sm text-gray-600 border border-gray-300 px-3 py-1.5 rounded-lg hover:bg-gray-50 transition"
        >
          <Pencil className="w-3.5 h-3.5" />
          Editar
        </Link>
      </div>

      <article className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        {pub.destaque && (
          <div className="bg-gradient-to-r from-green-700 to-green-800 px-5 py-2 flex items-center gap-1.5">
            <Star className="w-3.5 h-3.5 text-yellow-300" />
            <span className="text-xs text-green-100 font-medium">Publicação em Destaque</span>
          </div>
        )}

        <div className="p-6">
          <h2 className="text-xl font-bold text-gray-900 leading-snug mb-4">{pub.titulo}</h2>

          <div className="flex items-center gap-4 text-xs text-gray-500 mb-6 pb-4 border-b border-gray-100">
            <span className="flex items-center gap-1.5">
              <User className="w-3.5 h-3.5" />
              {pub.autor_nome}
            </span>
            <span className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              {formatDate(pub.created_at)}
            </span>
            {pub.polo_id && (
              <Link href={`/polos/${pub.polo_id}`} className="text-green-600 hover:underline">
                Polo #{pub.polo_id}
              </Link>
            )}
          </div>

          <div className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">
            {pub.conteudo}
          </div>
        </div>
      </article>
    </div>
  );
}

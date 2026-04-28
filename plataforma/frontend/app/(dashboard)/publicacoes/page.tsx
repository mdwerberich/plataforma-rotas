"use client";

import Link from "next/link";
import { Plus, Newspaper } from "lucide-react";
import { formatDate } from "@/lib/utils";
import type { Publicacao } from "@/types";

const MOCK_PUBLICACOES: Publicacao[] = [
  { id: 1, titulo: "Polo Apícola do Sertão bate recorde de produção em 2024", conteudo: "O Polo Apícola do Sertão Cearense registrou um recorde histórico de produção de mel em 2024, com mais de 45 toneladas produzidas pelos apicultores associados à COAPIMEL.", autor_nome: "Equipe MDW", polo_id: 1, publicada: true, destaque: true, created_at: "2024-11-10" },
  { id: 2, titulo: "Nova rota de comercialização conecta produtores ao mercado paulistano", conteudo: "A Plataforma ROTAS firmou parceria com distribuidores de São Paulo para escoamento da produção dos polos nordestinos, beneficiando cerca de 800 produtores.", autor_nome: "Coordenação ROTAS", publicada: true, destaque: false, created_at: "2024-11-05" },
  { id: 3, titulo: "Capacitação técnica em apicultura beneficia 150 apicultores no Piauí", conteudo: "Curso de boas práticas apícolas realizado em parceria com o SEBRAE beneficiou 150 apicultores do Polo Apícola do Piauí.", autor_nome: "Dr. João Silva", polo_id: 6, publicada: true, destaque: false, created_at: "2024-10-28" },
  { id: 4, titulo: "Rota Cacaueira do Sul da Bahia recebe prêmio internacional", conteudo: "O chocolate fino produzido pelos fazendeiros do Polo Cacaueiro de Ilhéus foi premiado no International Chocolate Awards 2024.", autor_nome: "Equipe MDW", polo_id: 5, publicada: true, destaque: true, created_at: "2024-10-15" },
];

export default function PublicacoesPage() {
  const destaques = MOCK_PUBLICACOES.filter((p) => p.destaque);
  const outras = MOCK_PUBLICACOES.filter((p) => !p.destaque);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Publicações</h1>
          <p className="text-gray-500 text-sm mt-0.5">{MOCK_PUBLICACOES.length} publicações</p>
        </div>
        <Link href="/publicacoes/nova" className="flex items-center gap-2 bg-green-700 text-white px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-green-800 transition">
          <Plus className="w-4 h-4" />
          Nova Publicação
        </Link>
      </div>

      {destaques.length > 0 && (
        <div>
          <h2 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <Newspaper className="w-4 h-4 text-green-600" />
            Destaques
          </h2>
          <div className="grid md:grid-cols-2 gap-4">
            {destaques.map((pub) => (
              <div key={pub.id} className="bg-gradient-to-br from-green-700 to-green-800 text-white rounded-xl p-5 shadow-md">
                <span className="inline-block text-xs bg-green-600/50 text-green-100 px-2 py-0.5 rounded-full mb-3">Destaque</span>
                <h3 className="font-bold text-base leading-snug mb-2">{pub.titulo}</h3>
                <p className="text-green-100 text-sm line-clamp-2 mb-4">{pub.conteudo}</p>
                <div className="flex items-center justify-between">
                  <span className="text-green-300 text-xs">{pub.autor_nome} • {formatDate(pub.created_at)}</span>
                  <Link href={`/publicacoes/${pub.id}`} className="text-xs bg-white text-green-800 px-3 py-1 rounded-lg font-medium hover:bg-green-50 transition">
                    Ler mais
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div>
        <h2 className="font-semibold text-gray-900 mb-3">Todas as Publicações</h2>
        <div className="space-y-3">
          {outras.map((pub) => (
            <div key={pub.id} className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm hover:shadow-md transition">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 mb-1">{pub.titulo}</h3>
                  <p className="text-sm text-gray-500 line-clamp-2 mb-2">{pub.conteudo}</p>
                  <div className="flex items-center gap-2 text-xs text-gray-400">
                    <span>{pub.autor_nome}</span>
                    <span>•</span>
                    <span>{formatDate(pub.created_at)}</span>
                    {pub.polo_id && <span className="text-green-600">• Polo #{pub.polo_id}</span>}
                  </div>
                </div>
                <Link href={`/publicacoes/${pub.id}`} className="text-sm text-green-700 hover:underline flex-shrink-0">Ler mais</Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

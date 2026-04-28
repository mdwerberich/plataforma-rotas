"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Calendar, Clock, MapPin, Video, Users, FileText, Pencil } from "lucide-react";
import { useReuniao, MOCK_REUNIOES } from "@/hooks/useReunioes";
import { formatDate } from "@/lib/utils";

const TIPO_COLORS: Record<string, string> = {
  ordinaria: "bg-blue-100 text-blue-700",
  extraordinaria: "bg-orange-100 text-orange-700",
  tecnica: "bg-purple-100 text-purple-700",
  planejamento: "bg-green-100 text-green-700",
  outro: "bg-gray-100 text-gray-700",
};

const TIPO_LABELS: Record<string, string> = {
  ordinaria: "Ordinária",
  extraordinaria: "Extraordinária",
  tecnica: "Técnica",
  planejamento: "Planejamento",
  outro: "Outro",
};

export default function ReuniaoDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: reuniao, isLoading } = useReuniao(Number(id));

  if (isLoading) return <div className="h-40 bg-gray-100 rounded-xl animate-pulse" />;

  const r = reuniao || MOCK_REUNIOES[0];

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <Link href="/reunioes" className="p-2 text-gray-500 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition mt-0.5">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-xl font-bold text-gray-900">{r.titulo}</h1>
            <div className="flex items-center gap-2 mt-1">
              <span className={`text-xs px-2 py-0.5 rounded-full ${TIPO_COLORS[r.tipo] || "bg-gray-100 text-gray-700"}`}>
                {TIPO_LABELS[r.tipo] || r.tipo}
              </span>
            </div>
          </div>
        </div>
        <Link
          href={`/reunioes/${id}/editar`}
          className="flex items-center gap-1.5 text-sm text-gray-600 border border-gray-300 px-3 py-1.5 rounded-lg hover:bg-gray-50 transition flex-shrink-0"
        >
          <Pencil className="w-3.5 h-3.5" />
          Editar
        </Link>
      </div>

      {/* Data e horário */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-5 space-y-3">
        <h2 className="font-semibold text-gray-900 border-b border-gray-100 pb-3">Informações</h2>

        <div className="grid grid-cols-2 gap-4">
          <div className="flex items-start gap-2">
            <Calendar className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-xs text-gray-500">Data</p>
              <p className="text-sm font-medium text-gray-900">{formatDate(r.data)}</p>
            </div>
          </div>

          <div className="flex items-start gap-2">
            <Clock className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-xs text-gray-500">Horário</p>
              <p className="text-sm font-medium text-gray-900">
                {r.hora_inicio}{r.hora_fim ? ` — ${r.hora_fim}` : ""}
              </p>
            </div>
          </div>

          {r.local && (
            <div className="flex items-start gap-2 col-span-2">
              <MapPin className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-xs text-gray-500">Local</p>
                <p className="text-sm font-medium text-gray-900">{r.local}</p>
              </div>
            </div>
          )}

          {r.link_virtual && (
            <div className="flex items-start gap-2 col-span-2">
              <Video className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-xs text-gray-500">Link Virtual</p>
                <a
                  href={r.link_virtual}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-medium text-green-700 hover:underline"
                >
                  Acessar reunião virtual
                </a>
              </div>
            </div>
          )}

          {r.polo_nome && (
            <div className="flex items-start gap-2">
              <Users className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-xs text-gray-500">Polo</p>
                {r.polo_id ? (
                  <Link href={`/polos/${r.polo_id}`} className="text-sm font-medium text-green-700 hover:underline">
                    {r.polo_nome}
                  </Link>
                ) : (
                  <p className="text-sm font-medium text-gray-900">{r.polo_nome}</p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Pauta */}
      {r.pauta && (
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-5">
          <h2 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <FileText className="w-4 h-4 text-green-600" />
            Pauta
          </h2>
          <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">{r.pauta}</p>
        </div>
      )}

      {/* Ata */}
      {r.ata ? (
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-5">
          <h2 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-600" />
            Ata da Reunião
          </h2>
          <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">{r.ata}</p>
        </div>
      ) : (
        <div className="bg-gray-50 border border-dashed border-gray-300 rounded-xl p-5 text-center">
          <p className="text-sm text-gray-500">Ata ainda não registrada</p>
        </div>
      )}
    </div>
  );
}

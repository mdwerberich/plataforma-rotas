"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Send, Clock, Pencil } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatDateTime } from "@/lib/utils";
import { useAtendimento, useResponderAtendimento, MOCK_ATENDIMENTOS } from "@/hooks/useAtendimentos";
import { toast } from "@/components/ui/toaster";

const STATUS_OPTIONS = ["aberto", "em_andamento", "aguardando_resposta", "resolvido", "encerrado"];

export default function AtendimentoDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: atendimento, isLoading } = useAtendimento(Number(id));
  const responder = useResponderAtendimento();
  const [reply, setReply] = useState("");
  const [newStatus, setNewStatus] = useState("");

  if (isLoading) return <div className="h-40 bg-gray-100 rounded-xl animate-pulse" />;

  const a = atendimento || MOCK_ATENDIMENTOS[0];
  const currentStatus = newStatus || a.status;

  const handleSend = async () => {
    if (!reply.trim()) return;
    try {
      await responder.mutateAsync({ id: Number(id), mensagem: reply });
      setReply("");
      toast("Resposta enviada!");
    } catch {
      toast("Erro ao enviar resposta.", "error");
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link href="/atendimentos" className="p-2 text-gray-500 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-base font-bold text-gray-900">{a.titulo}</h1>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="font-mono text-xs text-gray-500">{a.protocolo}</span>
              <Badge status={a.status} />
            </div>
          </div>
        </div>
        <Link
          href={`/atendimentos/${id}/editar`}
          className="flex items-center gap-1.5 text-sm text-gray-600 border border-gray-300 px-3 py-1.5 rounded-lg hover:bg-gray-50 transition flex-shrink-0"
        >
          <Pencil className="w-3.5 h-3.5" />
          Editar
        </Link>
      </div>

      {/* Info */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-5 grid grid-cols-2 gap-4 text-sm">
        <div><p className="text-xs text-gray-500">Solicitante</p><p className="font-medium">{a.solicitante_nome}</p></div>
        <div><p className="text-xs text-gray-500">Responsável</p><p className="font-medium">{a.responsavel_nome || "-"}</p></div>
        <div><p className="text-xs text-gray-500">Polo</p><p className="font-medium">{a.polo_nome || "-"}</p></div>
        <div><p className="text-xs text-gray-500">Tipo</p><p className="font-medium capitalize">{a.tipo}</p></div>
        <div><p className="text-xs text-gray-500">Aberto em</p><p className="font-medium">{formatDateTime(a.created_at)}</p></div>
        <div>
          <p className="text-xs text-gray-500 mb-1">Status</p>
          <select
            value={currentStatus}
            onChange={(e) => setNewStatus(e.target.value)}
            className="text-xs border border-gray-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-green-500 bg-white"
          >
            {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s.replace(/_/g, " ")}</option>)}
          </select>
        </div>
      </div>

      {/* Description */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-5">
        <h3 className="font-semibold text-gray-900 mb-2">Descrição do Atendimento</h3>
        <p className="text-sm text-gray-700 leading-relaxed">{a.descricao}</p>
      </div>

      {/* Thread */}
      {a.respostas && a.respostas.length > 0 && (
        <div className="space-y-4">
          <h3 className="font-semibold text-gray-900">Histórico de Respostas</h3>
          {a.respostas.map((r) => (
            <div key={r.id} className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium text-sm text-gray-900">{r.autor_nome}</span>
                <div className="flex items-center gap-1 text-xs text-gray-400">
                  <Clock className="w-3 h-3" />
                  {formatDateTime(r.created_at)}
                </div>
              </div>
              <p className="text-sm text-gray-700 leading-relaxed">{r.mensagem}</p>
            </div>
          ))}
        </div>
      )}

      {/* Reply */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
        <h3 className="font-semibold text-gray-900 mb-3">Responder</h3>
        <textarea
          value={reply}
          onChange={(e) => setReply(e.target.value)}
          rows={3}
          placeholder="Digite sua resposta..."
          className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 resize-none mb-3"
        />
        <button
          onClick={handleSend}
          disabled={!reply.trim() || responder.isPending}
          className="flex items-center gap-2 bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-800 disabled:opacity-50 transition"
        >
          {responder.isPending ? (
            <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <Send className="w-4 h-4" />
          )}
          Enviar Resposta
        </button>
      </div>
    </div>
  );
}

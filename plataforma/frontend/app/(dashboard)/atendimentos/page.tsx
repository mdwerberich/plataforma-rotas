"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, MessageSquare, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import type { Atendimento } from "@/types";

const MOCK_ATENDIMENTOS: Atendimento[] = [
  { id: 1, protocolo: "ATD-001-2024", titulo: "Dúvida sobre processo de certificação orgânica", descricao: "Preciso de orientação sobre como obter a certificação orgânica para meu apiário.", tipo: "duvida", status: "em_andamento", solicitante_id: 1, solicitante_nome: "Antônio Ferreira", responsavel_nome: "Dr. João Silva", polo_id: 1, polo_nome: "Polo Apícola do Sertão", created_at: "2024-11-10T09:00:00", updated_at: "2024-11-12T14:30:00" },
  { id: 2, protocolo: "ATD-002-2024", titulo: "Solicitação de capacitação técnica em apicultura", descricao: "Gostaríamos de solicitar um curso de capacitação técnica em boas práticas de manejo apícola.", tipo: "solicitacao", status: "aberto", solicitante_id: 2, solicitante_nome: "Maria de Souza", polo_id: 1, polo_nome: "Polo Apícola do Sertão", created_at: "2024-11-12T10:30:00", updated_at: "2024-11-12T10:30:00" },
  { id: 3, protocolo: "ATD-003-2024", titulo: "Problema com acesso ao sistema de monitoramento", descricao: "Não consigo fazer login no sistema de monitoramento da cooperativa.", tipo: "reclamacao", status: "resolvido", solicitante_id: 3, solicitante_nome: "Carlos Lima", polo_id: 2, polo_nome: "Polo Ribeirinho do Médio Amazonas", created_at: "2024-11-08T15:00:00", updated_at: "2024-11-09T11:00:00" },
  { id: 4, protocolo: "ATD-004-2024", titulo: "Sugestão de nova rota de comercialização", descricao: "Sugiro a criação de uma rota direta entre os produtores e os mercados de São Paulo.", tipo: "sugestao", status: "aguardando_resposta", solicitante_id: 4, solicitante_nome: "Pedro Costa", polo_id: 3, polo_nome: "Polo Artesanal de Goiás", created_at: "2024-11-05T08:00:00", updated_at: "2024-11-07T16:00:00" },
  { id: 5, protocolo: "ATD-005-2024", titulo: "Relatório de irregularidade em projeto", descricao: "Identificamos irregularidades no pagamento de beneficiários do projeto PRJ-2022-001.", tipo: "reclamacao", status: "em_andamento", solicitante_id: 5, solicitante_nome: "Luiza Santos", polo_id: 1, polo_nome: "Polo Apícola do Sertão", created_at: "2024-11-01T11:00:00", updated_at: "2024-11-13T09:00:00" },
];

const COLUMNS: Record<string, Atendimento[]> = {
  aberto: MOCK_ATENDIMENTOS.filter((a) => a.status === "aberto"),
  em_andamento: MOCK_ATENDIMENTOS.filter((a) => a.status === "em_andamento"),
  aguardando_resposta: MOCK_ATENDIMENTOS.filter((a) => a.status === "aguardando_resposta"),
  resolvido: MOCK_ATENDIMENTOS.filter((a) => a.status === "resolvido"),
};

const COL_LABELS: Record<string, string> = {
  aberto: "Aberto",
  em_andamento: "Em Andamento",
  aguardando_resposta: "Aguardando",
  resolvido: "Resolvido",
};

const COL_COLORS: Record<string, string> = {
  aberto: "border-t-blue-500",
  em_andamento: "border-t-yellow-500",
  aguardando_resposta: "border-t-orange-500",
  resolvido: "border-t-green-500",
};

export default function AtendimentosPage() {
  const [view, setView] = useState<"kanban" | "list">("kanban");

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Atendimentos</h1>
          <p className="text-gray-500 text-sm mt-0.5">{MOCK_ATENDIMENTOS.length} atendimentos registrados</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex bg-gray-100 rounded-lg p-1">
            <button onClick={() => setView("kanban")} className={`px-3 py-1 rounded-md text-sm font-medium transition ${view === "kanban" ? "bg-white shadow text-gray-900" : "text-gray-500"}`}>Kanban</button>
            <button onClick={() => setView("list")} className={`px-3 py-1 rounded-md text-sm font-medium transition ${view === "list" ? "bg-white shadow text-gray-900" : "text-gray-500"}`}>Lista</button>
          </div>
          <Link href="/atendimentos/nova" className="flex items-center gap-2 bg-green-700 text-white px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-green-800 transition">
            <Plus className="w-4 h-4" />
            Novo Atendimento
          </Link>
        </div>
      </div>

      {view === "kanban" ? (
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 overflow-x-auto">
          {Object.entries(COLUMNS).map(([status, items]) => (
            <div key={status} className={`bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden border-t-4 ${COL_COLORS[status]}`}>
              <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
                <span className="font-semibold text-sm text-gray-900">{COL_LABELS[status]}</span>
                <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{items.length}</span>
              </div>
              <div className="p-3 space-y-3 min-h-[200px]">
                {items.map((a) => (
                  <Link key={a.id} href={`/atendimentos/${a.id}`} className="block bg-gray-50 hover:bg-green-50 border border-gray-200 rounded-lg p-3 transition">
                    <div className="flex items-center gap-1.5 mb-1.5">
                      <span className="font-mono text-xs text-gray-400">{a.protocolo}</span>
                    </div>
                    <p className="text-xs font-medium text-gray-900 line-clamp-2">{a.titulo}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-xs text-gray-400">{a.solicitante_nome}</span>
                    </div>
                    <div className="flex items-center gap-1 mt-1 text-xs text-gray-400">
                      <Clock className="w-3 h-3" />
                      {formatDate(a.created_at)}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-green-700 text-white">
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">Protocolo</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">Título</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">Tipo</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">Solicitante</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">Data</th>
                </tr>
              </thead>
              <tbody>
                {MOCK_ATENDIMENTOS.map((a, i) => (
                  <tr key={a.id} className={`border-b border-gray-100 hover:bg-green-50 transition ${i % 2 ? "bg-gray-50/50" : ""}`}>
                    <td className="px-4 py-3 font-mono text-xs text-gray-600">{a.protocolo}</td>
                    <td className="px-4 py-3">
                      <Link href={`/atendimentos/${a.id}`} className="font-medium text-gray-900 hover:text-green-700 transition">{a.titulo}</Link>
                    </td>
                    <td className="px-4 py-3 capitalize text-gray-600 text-xs">{a.tipo}</td>
                    <td className="px-4 py-3"><Badge status={a.status} /></td>
                    <td className="px-4 py-3 text-gray-600 text-xs">{a.solicitante_nome}</td>
                    <td className="px-4 py-3 text-gray-500 text-xs">{formatDate(a.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

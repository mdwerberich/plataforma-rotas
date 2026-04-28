"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, Search, Filter } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useProjetos, MOCK_PROJETOS } from "@/hooks/useProjetos";
import { useAuthStore } from "@/lib/auth";
import { formatCurrency, calcPercent, STATUS_LABELS } from "@/lib/utils";

const STATUSES = ["todos", "proposta", "aprovado", "em_andamento", "concluido", "cancelado", "suspenso"];

export default function ProjetosPage() {
  const { data, isLoading } = useProjetos();
  const projetos = data?.items ?? MOCK_PROJETOS;
  const { user } = useAuthStore();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("todos");

  const filtered = projetos.filter((p) => {
    const matchSearch =
      p.nome.toLowerCase().includes(search.toLowerCase()) ||
      p.codigo.toLowerCase().includes(search.toLowerCase()) ||
      (p.polo_nome?.toLowerCase() ?? "").includes(search.toLowerCase());
    const matchStatus = statusFilter === "todos" || p.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const canCreate = user?.role === "admin_mdr" || user?.role === "coordenador";

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Projetos</h1>
          <p className="text-gray-500 text-sm mt-0.5">{projetos.length} projetos cadastrados</p>
        </div>
        {canCreate && (
          <Link href="/projetos/novo" className="flex items-center gap-2 bg-green-700 text-white px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-green-800 transition shadow-md">
            <Plus className="w-4 h-4" />
            Novo Projeto
          </Link>
        )}
      </div>

      {/* Filters */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nome, código, polo..."
            className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-gray-400" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="border border-gray-200 rounded-lg text-sm px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 bg-white"
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s === "todos" ? "Todos os status" : STATUS_LABELS[s] || s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="bg-white rounded-xl h-16 animate-pulse border border-gray-200" />
          ))}
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-green-700 text-white">
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">Código</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">Projeto</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">Polo</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">Valor</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">Execução</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-12 text-center text-gray-400">Nenhum projeto encontrado</td>
                  </tr>
                ) : (
                  filtered.map((proj, i) => {
                    const pct = calcPercent(proj.vl_executado, proj.vl_previsto);
                    return (
                      <tr key={proj.id} className={`border-b border-gray-100 hover:bg-green-50 transition ${i % 2 ? "bg-gray-50/50" : ""}`}>
                        <td className="px-4 py-3 font-mono text-xs text-gray-600">{proj.codigo}</td>
                        <td className="px-4 py-3">
                          <Link href={`/projetos/${proj.id}`} className="font-medium text-gray-900 hover:text-green-700 transition">
                            {proj.nome}
                          </Link>
                          {proj.entidade_executora && (
                            <p className="text-xs text-gray-400">{proj.entidade_executora}</p>
                          )}
                        </td>
                        <td className="px-4 py-3 text-gray-600 text-xs">{proj.polo_nome}</td>
                        <td className="px-4 py-3"><Badge status={proj.status} /></td>
                        <td className="px-4 py-3 font-medium text-gray-900">{formatCurrency(proj.vl_previsto)}</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <div className="w-20 bg-gray-200 rounded-full h-2">
                              <div className="bg-green-600 h-2 rounded-full" style={{ width: `${pct}%` }} />
                            </div>
                            <span className="text-xs text-gray-600 w-8 text-right">{pct}%</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

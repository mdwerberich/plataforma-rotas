"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { Route, MapPin, FolderKanban, Users, TrendingUp, DollarSign, ExternalLink, Clock } from "lucide-react";
import { StatsCard } from "@/components/cards/StatsCard";
import { Badge } from "@/components/ui/badge";
import { usePolos, MOCK_POLOS } from "@/hooks/usePolos";
import { useProjetos, MOCK_PROJETOS } from "@/hooks/useProjetos";
import { formatCurrency, formatDate } from "@/lib/utils";
import { useAuthStore } from "@/lib/auth";

const MapaRotas = dynamic(() => import("@/components/map/MapaRotas"), {
  ssr: false,
  loading: () => (
    <div className="h-full bg-gray-100 rounded-xl flex items-center justify-center animate-pulse">
      <span className="text-gray-400 text-sm">Carregando mapa...</span>
    </div>
  ),
});

const MOCK_ATENDIMENTOS = [
  { id: 1, protocolo: "ATD-001-2024", titulo: "Dúvida sobre processo de certificação", status: "em_andamento", created_at: "2024-11-10" },
  { id: 2, protocolo: "ATD-002-2024", titulo: "Solicitação de capacitação técnica", status: "aberto", created_at: "2024-11-12" },
  { id: 3, protocolo: "ATD-003-2024", titulo: "Problema com acesso ao sistema", status: "resolvido", created_at: "2024-11-08" },
];

export default function DashboardPage() {
  const { user } = useAuthStore();
  const { data: polosData } = usePolos();
  const { data: projetosData } = useProjetos();
  const polos = polosData?.items ?? MOCK_POLOS;
  const projetos = projetosData?.items ?? MOCK_PROJETOS;

  const totalVlPrevisto = projetos.reduce((s, p) => s + p.vl_previsto, 0);
  const totalVlExecutado = projetos.reduce((s, p) => s + p.vl_executado, 0);
  const percentExec = totalVlPrevisto > 0 ? Math.round((totalVlExecutado / totalVlPrevisto) * 100) : 0;

  const recentProjetos = [...projetos]
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 5);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Olá, {user?.nome?.split(" ")[0]} 👋
        </h1>
        <p className="text-gray-500 text-sm mt-0.5">
          Visão geral da plataforma ROTAS — {new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })}
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Total de Rotas"
          value="10"
          subtitle="5 ativas"
          icon={Route}
          color="green"
          trend={{ value: 15, label: "este ano" }}
        />
        <StatsCard
          title="Total de Polos"
          value={polos.length}
          subtitle="4 estados"
          icon={MapPin}
          color="blue"
          trend={{ value: 8, label: "este ano" }}
        />
        <StatsCard
          title="Projetos Ativos"
          value={projetos.filter((p) => p.status === "em_andamento").length}
          subtitle={`${projetos.length} no total`}
          icon={FolderKanban}
          color="purple"
        />
        <StatsCard
          title="Produtores"
          value="3.120"
          subtitle="+320 este ano"
          icon={Users}
          color="orange"
          trend={{ value: 11, label: "este ano" }}
        />
      </div>

      {/* Budget + Map row */}
      <div className="grid lg:grid-cols-5 gap-6">
        {/* Budget */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <DollarSign className="w-5 h-5 text-green-600" />
              <h2 className="font-semibold text-gray-900">Orçamento Consolidado</h2>
            </div>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">Previsto</span>
                  <span className="font-medium text-gray-900">{formatCurrency(totalVlPrevisto)}</span>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">Executado</span>
                  <span className="font-medium text-green-700">{formatCurrency(totalVlExecutado)}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2.5">
                  <div
                    className="bg-green-600 h-2.5 rounded-full transition-all"
                    style={{ width: `${percentExec}%` }}
                  />
                </div>
                <div className="text-right text-xs text-gray-500 mt-1">{percentExec}% executado</div>
              </div>
            </div>
          </div>

          {/* Recent atendimentos */}
          <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-blue-600" />
                <h2 className="font-semibold text-gray-900">Atendimentos Recentes</h2>
              </div>
              <Link href="/atendimentos" className="text-xs text-green-700 hover:underline">
                Ver todos
              </Link>
            </div>
            <div className="space-y-3">
              {MOCK_ATENDIMENTOS.map((a) => (
                <Link
                  key={a.id}
                  href={`/atendimentos/${a.id}`}
                  className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0 hover:bg-gray-50 -mx-2 px-2 rounded transition"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-gray-900 truncate">{a.titulo}</p>
                    <p className="text-xs text-gray-400">{a.protocolo}</p>
                  </div>
                  <Badge status={a.status} className="ml-2 flex-shrink-0" />
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Map */}
        <div className="lg:col-span-3 bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-gray-900">Mapa dos Polos</h2>
            <Link
              href="/mapa"
              className="flex items-center gap-1 text-xs text-green-700 hover:underline"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Mapa completo
            </Link>
          </div>
          <MapaRotas polos={polos} height="320px" />
        </div>
      </div>

      {/* Recent projects */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-purple-600" />
            <h2 className="font-semibold text-gray-900">Projetos Recentes</h2>
          </div>
          <Link href="/projetos" className="text-xs text-green-700 hover:underline">
            Ver todos
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Código</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Projeto</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Polo</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Status</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Valor</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Execução</th>
              </tr>
            </thead>
            <tbody>
              {recentProjetos.map((proj, i) => {
                const exec = proj.vl_previsto > 0
                  ? Math.round((proj.vl_executado / proj.vl_previsto) * 100)
                  : 0;
                return (
                  <tr key={proj.id} className={`border-b border-gray-100 hover:bg-green-50 transition ${i % 2 ? "bg-gray-50/50" : ""}`}>
                    <td className="px-4 py-3 font-mono text-xs text-gray-600">{proj.codigo}</td>
                    <td className="px-4 py-3">
                      <Link href={`/projetos/${proj.id}`} className="font-medium text-gray-900 hover:text-green-700 transition">
                        {proj.nome}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-gray-600 text-xs">{proj.polo_nome}</td>
                    <td className="px-4 py-3"><Badge status={proj.status} /></td>
                    <td className="px-4 py-3 text-gray-900 font-medium">{formatCurrency(proj.vl_previsto)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 bg-gray-200 rounded-full h-1.5 min-w-[60px]">
                          <div
                            className="bg-green-600 h-1.5 rounded-full"
                            style={{ width: `${exec}%` }}
                          />
                        </div>
                        <span className="text-xs text-gray-600 w-8 text-right">{exec}%</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

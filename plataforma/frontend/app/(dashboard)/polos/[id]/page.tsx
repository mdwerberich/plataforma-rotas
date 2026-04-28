"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import dynamic from "next/dynamic";
import { ArrowLeft, Edit, MapPin, FolderKanban, Users, FileText, Map, Calendar, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { usePolo, MOCK_POLOS } from "@/hooks/usePolos";
import { useProjetos, MOCK_PROJETOS } from "@/hooks/useProjetos";
import { formatDate, formatCurrency, calcPercent, TIPO_ATOR_LABELS } from "@/lib/utils";
import { DataTable } from "@/components/tables/DataTable";
import { useAuthStore } from "@/lib/auth";

const MapaPolos = dynamic(() => import("@/components/map/MapaPolos"), {
  ssr: false,
  loading: () => <div className="h-64 bg-gray-100 rounded-xl animate-pulse" />,
});

const MOCK_ATORES = [
  { id: 1, nome: "Cooperativa COAPIMEL", tipo: "cooperativa", funcao: "Organização dos apicultores", email: "coapimel@email.com" },
  { id: 2, nome: "EMBRAPA Semiárido", tipo: "academia", funcao: "Pesquisa e desenvolvimento tecnológico", email: "contato@embrapa.br" },
  { id: 3, nome: "Prefeitura Municipal de Quixadá", tipo: "governo_municipal", funcao: "Apoio institucional e logístico", email: "" },
];

const MOCK_REUNIOES = [
  { id: 1, titulo: "Reunião Ordinária do Comitê Gestor", tipo: "ordinaria", data: "2024-11-20", hora_inicio: "09:00", local: "Sede do Polo" },
  { id: 2, titulo: "Visita Técnica EMBRAPA", tipo: "tecnica", data: "2024-11-08", hora_inicio: "14:00", local: "Apiário Modelo" },
];

const TABS = [
  { key: "visao_geral", label: "Visão Geral", icon: MapPin },
  { key: "projetos", label: "Projetos", icon: FolderKanban },
  { key: "atores", label: "Atores", icon: Users },
  { key: "documentos", label: "Documentos", icon: FileText },
  { key: "mapa", label: "Mapa", icon: Map },
  { key: "reunioes", label: "Reuniões", icon: Calendar },
];

export default function PoloDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [activeTab, setActiveTab] = useState("visao_geral");
  const { user } = useAuthStore();

  const { data: polo, isLoading } = usePolo(Number(id));
  const { data: projetosData } = useProjetos({ polo_id: id });

  const poloData = polo ?? MOCK_POLOS[0];
  const projetos = (projetosData?.items ?? MOCK_PROJETOS).filter((p) => p.polo_id === Number(id));

  const canEdit = user?.role === "admin_mdr" || user?.role === "coordenador";
  const scoreColor = poloData.score >= 80 ? "text-green-600 bg-green-50" : poloData.score >= 60 ? "text-yellow-600 bg-yellow-50" : "text-red-600 bg-red-50";

  if (isLoading) return <div className="h-40 bg-gray-100 rounded-xl animate-pulse" />;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="flex items-start gap-3">
          <Link href="/polos" className="p-2 text-gray-500 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition mt-0.5">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <h1 className="text-xl font-bold text-gray-900">{poloData.nome}</h1>
              <Badge status={poloData.status} />
              <Badge status={poloData.prioridade} />
            </div>
            <div className="flex items-center gap-3 text-sm text-gray-500">
              <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{poloData.municipio_sede}, {poloData.uf}</span>
              <span>{poloData.regiao}</span>
              {poloData.rota_nome && (
                <Link href={`/rotas/${poloData.rota_id}`} className="text-green-700 hover:underline text-xs bg-green-50 px-2 py-0.5 rounded-full">
                  {poloData.rota_nome}
                </Link>
              )}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-sm font-bold ${scoreColor}`}>
            <Star className="w-4 h-4" />
            Score: {poloData.score}
          </div>
          {canEdit && (
            <Link href={`/polos/${id}/editar`} className="flex items-center gap-2 border border-gray-300 text-gray-700 px-4 py-2 rounded-xl text-sm font-medium hover:bg-gray-50 transition">
              <Edit className="w-4 h-4" />
              Editar
            </Link>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <div className="flex overflow-x-auto">
          {TABS.map((tab) => (
            <button key={tab.key} onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-1.5 px-4 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${activeTab === tab.key ? "border-green-600 text-green-700" : "border-transparent text-gray-500 hover:text-gray-800"}`}
            >
              <tab.icon className="w-3.5 h-3.5" />{tab.label}
            </button>
          ))}
        </div>
      </div>

      {activeTab === "visao_geral" && (
        <div className="space-y-5">
          <div className="grid sm:grid-cols-3 gap-4">
            <div className="bg-blue-50 text-blue-600 rounded-xl p-4 flex items-center gap-3">
              <FolderKanban className="w-6 h-6" />
              <div><div className="text-2xl font-bold">{poloData.projeto_count}</div><div className="text-sm opacity-80">Projetos</div></div>
            </div>
            <div className="bg-purple-50 text-purple-600 rounded-xl p-4 flex items-center gap-3">
              <Users className="w-6 h-6" />
              <div><div className="text-2xl font-bold">{poloData.ator_count}</div><div className="text-sm opacity-80">Atores</div></div>
            </div>
            <div className="bg-green-50 text-green-600 rounded-xl p-4 flex items-center gap-3">
              <MapPin className="w-6 h-6" />
              <div><div className="text-2xl font-bold">{poloData.municipios.length}</div><div className="text-sm opacity-80">Municípios</div></div>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
            <h3 className="font-semibold text-gray-900 mb-3">Descrição</h3>
            <p className="text-gray-700 leading-relaxed">{poloData.descricao}</p>
          </div>

          <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
            <h3 className="font-semibold text-gray-900 mb-3">Municípios Integrantes</h3>
            <div className="flex flex-wrap gap-2">
              {poloData.municipios.map((m) => (
                <span key={m} className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm">{m}</span>
              ))}
            </div>
          </div>

          {poloData.fundacao && (
            <div className="text-sm text-gray-500">
              Fundado em: <span className="font-medium text-gray-900">{formatDate(poloData.fundacao)}</span>
            </div>
          )}
        </div>
      )}

      {activeTab === "projetos" && (
        <DataTable
          columns={[
            { key: "codigo", header: "Código", render: (r) => <span className="font-mono text-xs">{String(r.codigo)}</span> },
            { key: "nome", header: "Nome", sortable: true, render: (r) => (
              <Link href={`/projetos/${r.id}`} className="text-green-700 font-medium hover:underline">{String(r.nome)}</Link>
            )},
            { key: "status", header: "Status", render: (r) => <Badge status={String(r.status)} /> },
            { key: "vl_previsto", header: "Valor", render: (r) => formatCurrency(Number(r.vl_previsto)) },
            { key: "vl_executado", header: "Exec %", render: (r) => {
              const pct = calcPercent(Number(r.vl_executado), Number(r.vl_previsto));
              return (
                <div className="flex items-center gap-2">
                  <div className="w-16 bg-gray-200 rounded-full h-1.5"><div className="bg-green-600 h-1.5 rounded-full" style={{ width: `${pct}%` }} /></div>
                  <span className="text-xs">{pct}%</span>
                </div>
              );
            }},
          ]}
          data={projetos as unknown as Record<string, unknown>[]}
          emptyMessage="Nenhum projeto neste polo."
        />
      )}

      {activeTab === "atores" && (
        <DataTable
          columns={[
            { key: "nome", header: "Nome", sortable: true },
            { key: "tipo", header: "Tipo", render: (r) => (
              <span className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full">
                {TIPO_ATOR_LABELS[String(r.tipo)] || String(r.tipo)}
              </span>
            )},
            { key: "funcao", header: "Função" },
            { key: "email", header: "E-mail", render: (r) => r.email ? <a href={`mailto:${r.email}`} className="text-green-700 hover:underline">{String(r.email)}</a> : "-" },
          ]}
          data={MOCK_ATORES as unknown as Record<string, unknown>[]}
        />
      )}

      {activeTab === "documentos" && (
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-8 text-center text-gray-400">
          <FileText className="w-10 h-10 mx-auto mb-2 opacity-40" />
          <p>Nenhum documento cadastrado.</p>
          <button className="mt-3 text-sm text-green-700 bg-green-50 px-4 py-2 rounded-lg hover:bg-green-100 transition">
            Upload de Documento
          </button>
        </div>
      )}

      {activeTab === "mapa" && (
        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
          <MapaPolos polo={poloData} height="450px" />
        </div>
      )}

      {activeTab === "reunioes" && (
        <div className="space-y-3">
          {MOCK_REUNIOES.map((r) => (
            <div key={r.id} className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex flex-col items-center justify-center flex-shrink-0">
                <span className="text-xs font-bold text-green-800">{formatDate(r.data, "dd")}</span>
                <span className="text-xs text-green-600">{formatDate(r.data, "MMM")}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-900">{r.titulo}</p>
                <p className="text-xs text-gray-500">{r.hora_inicio} • {r.local}</p>
              </div>
              <Badge status={r.tipo} />
            </div>
          ))}
          <Link href="/reunioes/nova" className="flex items-center justify-center gap-2 border-2 border-dashed border-gray-200 text-gray-500 rounded-xl p-4 hover:border-green-400 hover:text-green-700 transition">
            + Agendar Nova Reunião
          </Link>
        </div>
      )}
    </div>
  );
}

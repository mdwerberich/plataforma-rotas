"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import dynamic from "next/dynamic";
import { ArrowLeft, Edit, MapPin, FolderKanban, Users, FileText, Map, Share2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useRota, MOCK_ROTAS } from "@/hooks/useRotas";
import { usePolos, MOCK_POLOS } from "@/hooks/usePolos";
import { useProjetos, MOCK_PROJETOS } from "@/hooks/useProjetos";
import { formatCurrency, formatDate, AREA_LABELS, calcPercent } from "@/lib/utils";
import { DataTable } from "@/components/tables/DataTable";
import { useAuthStore } from "@/lib/auth";

const MapaRotas = dynamic(() => import("@/components/map/MapaRotas"), {
  ssr: false,
  loading: () => <div className="h-64 bg-gray-100 rounded-xl animate-pulse" />,
});

const MOCK_STAKEHOLDERS = [
  { id: 1, nome: "João Carlos Lima", instituicao: "EMBRAPA", funcao: "Pesquisador Sênior", telefone: "(85) 98765-4321", email: "joao.lima@embrapa.br" },
  { id: 2, nome: "Maria Santos", instituicao: "SEBRAE-CE", funcao: "Consultora de Negócios", telefone: "(85) 91234-5678", email: "maria.santos@sebrae.com.br" },
  { id: 3, nome: "Pedro Alves", instituicao: "Secretaria de Agricultura do CE", funcao: "Diretor de Cadeias Produtivas", telefone: "(85) 3366-9900", email: "pedro.alves@seagri.ce.gov.br" },
];

const MOCK_DOCS = [
  { id: 1, nome: "Plano de Trabalho 2024.pdf", tipo: "PDF", tamanho: 2300000, url: "#", created_at: "2024-01-15" },
  { id: 2, nome: "Relatório de Execução Q3.docx", tipo: "DOCX", tamanho: 850000, url: "#", created_at: "2024-10-01" },
  { id: 3, nome: "Mapa Georreferenciado Polos.kml", tipo: "KML", tamanho: 450000, url: "#", created_at: "2024-03-20" },
];

const TABS = [
  { key: "visao_geral", label: "Visão Geral", icon: MapPin },
  { key: "polos", label: "Polos", icon: MapPin },
  { key: "projetos", label: "Projetos", icon: FolderKanban },
  { key: "documentos", label: "Documentos", icon: FileText },
  { key: "mapa", label: "Mapa", icon: Map },
  { key: "stakeholders", label: "Stakeholders", icon: Share2 },
];

export default function RotaDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [activeTab, setActiveTab] = useState("visao_geral");
  const { user } = useAuthStore();

  const { data: rota, isLoading } = useRota(Number(id));
  const { data: polosData } = usePolos({ rota_id: id });
  const { data: projetosData } = useProjetos({ rota_id: id });

  const rotaData = rota ?? MOCK_ROTAS[0];
  const polos = (polosData?.items ?? MOCK_POLOS).filter((p) => p.rota_id === Number(id));
  const projetos = (projetosData?.items ?? MOCK_PROJETOS).filter((p) => p.rota_id === Number(id));

  const canEdit = user?.role === "admin_mdr" || user?.role === "coordenador";

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 bg-gray-100 rounded animate-pulse" />
        <div className="h-40 bg-gray-100 rounded-xl animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="flex items-start gap-3">
          <Link href="/rotas" className="p-2 text-gray-500 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition mt-0.5">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <h1 className="text-xl font-bold text-gray-900">{rotaData.nome}</h1>
              <Badge status={rotaData.status} />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                {AREA_LABELS[rotaData.projeto_area] || rotaData.projeto_area}
              </span>
              <span className="text-sm text-gray-500">Criada em {formatDate(rotaData.data_criacao)}</span>
            </div>
          </div>
        </div>
        {canEdit && (
          <Link
            href={`/rotas/${id}/editar`}
            className="flex items-center gap-2 border border-gray-300 text-gray-700 px-4 py-2 rounded-xl text-sm font-medium hover:bg-gray-50 transition"
          >
            <Edit className="w-4 h-4" />
            Editar
          </Link>
        )}
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <div className="flex overflow-x-auto">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-1.5 px-4 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                activeTab === tab.key
                  ? "border-green-600 text-green-700"
                  : "border-transparent text-gray-500 hover:text-gray-800"
              }`}
            >
              <tab.icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab content */}
      {activeTab === "visao_geral" && (
        <div className="space-y-6">
          <div className="grid sm:grid-cols-3 gap-4">
            {[
              { label: "Polos", value: rotaData.polo_count, icon: MapPin, color: "text-green-600 bg-green-50" },
              { label: "Projetos", value: rotaData.projeto_count, icon: FolderKanban, color: "text-blue-600 bg-blue-50" },
              { label: "Produtores", value: rotaData.produtor_count, icon: Users, color: "text-purple-600 bg-purple-50" },
            ].map((s) => (
              <div key={s.label} className={`${s.color} rounded-xl p-4 flex items-center gap-3`}>
                <s.icon className="w-6 h-6" />
                <div>
                  <div className="text-2xl font-bold">{s.value}</div>
                  <div className="text-sm opacity-80">{s.label}</div>
                </div>
              </div>
            ))}
          </div>
          <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
            <h3 className="font-semibold text-gray-900 mb-3">Descrição</h3>
            <p className="text-gray-700 leading-relaxed">{rotaData.descricao}</p>
          </div>
        </div>
      )}

      {activeTab === "polos" && (
        <DataTable
          columns={[
            { key: "nome", header: "Nome", sortable: true, render: (r) => (
              <Link href={`/polos/${r.id}`} className="text-green-700 font-medium hover:underline">{String(r.nome)}</Link>
            )},
            { key: "uf", header: "UF" },
            { key: "regiao", header: "Região" },
            { key: "municipio_sede", header: "Sede" },
            { key: "status", header: "Status", render: (r) => <Badge status={String(r.status)} /> },
            { key: "prioridade", header: "Prioridade", render: (r) => <Badge status={String(r.prioridade)} /> },
            { key: "projeto_count", header: "Projetos" },
          ]}
          data={polos as unknown as Record<string, unknown>[]}
          emptyMessage="Nenhum polo vinculado a esta rota."
        />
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
            { key: "vl_executado", header: "Executado %", render: (r) => {
              const pct = calcPercent(Number(r.vl_executado), Number(r.vl_previsto));
              return (
                <div className="flex items-center gap-2">
                  <div className="w-20 bg-gray-200 rounded-full h-1.5">
                    <div className="bg-green-600 h-1.5 rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="text-xs text-gray-600">{pct}%</span>
                </div>
              );
            }},
          ]}
          data={projetos as unknown as Record<string, unknown>[]}
          emptyMessage="Nenhum projeto vinculado a esta rota."
        />
      )}

      {activeTab === "documentos" && (
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <h3 className="font-semibold text-gray-900">Documentos</h3>
            <button className="flex items-center gap-2 text-sm text-green-700 bg-green-50 px-3 py-1.5 rounded-lg hover:bg-green-100 transition">
              Upload
            </button>
          </div>
          <div className="divide-y divide-gray-100">
            {MOCK_DOCS.map((doc) => (
              <div key={doc.id} className="px-5 py-3.5 flex items-center justify-between hover:bg-gray-50">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-red-100 rounded-lg flex items-center justify-center">
                    <FileText className="w-5 h-5 text-red-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{doc.nome}</p>
                    <p className="text-xs text-gray-400">
                      {(doc.tamanho / 1024 / 1024).toFixed(1)} MB • {formatDate(doc.created_at)}
                    </p>
                  </div>
                </div>
                <a href={doc.url} className="text-xs text-green-700 hover:underline">Download</a>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "mapa" && (
        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
          <MapaRotas polos={polos} height="500px" />
        </div>
      )}

      {activeTab === "stakeholders" && (
        <DataTable
          columns={[
            { key: "nome", header: "Nome", sortable: true },
            { key: "instituicao", header: "Instituição" },
            { key: "funcao", header: "Função" },
            { key: "telefone", header: "Telefone" },
            { key: "email", header: "E-mail", render: (r) => (
              <a href={`mailto:${r.email}`} className="text-green-700 hover:underline">{String(r.email)}</a>
            )},
          ]}
          data={MOCK_STAKEHOLDERS as unknown as Record<string, unknown>[]}
        />
      )}
    </div>
  );
}

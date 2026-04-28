"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Edit, DollarSign, Target, BarChart3, BookOpen, FileText, Calendar, CheckCircle, Circle, Plus, Upload } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useProjeto, useMonitoramentos, useCreateMonitoramento, MOCK_PROJETOS } from "@/hooks/useProjetos";
import { formatCurrency, formatDate, calcPercent } from "@/lib/utils";
import { ProjetoCanvas } from "@/components/canvas/ProjetoCanvas";
import { useAuthStore } from "@/lib/auth";
import { toast } from "@/components/ui/toaster";
import { uploadApi } from "@/lib/api";

function MonitoramentoTab({ projetoId, canEdit }: { projetoId: number; canEdit: boolean }) {
  const { data: entradas = [], isLoading } = useMonitoramentos(projetoId);
  const criar = useCreateMonitoramento(projetoId);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ descricao: "", tipo: "visita", data: new Date().toISOString().split("T")[0] });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await criar.mutateAsync(form);
      toast("Registro adicionado!");
      setForm({ descricao: "", tipo: "visita", data: new Date().toISOString().split("T")[0] });
      setShowForm(false);
    } catch {
      toast("Erro ao adicionar registro.");
    }
  };

  if (isLoading) return <div className="h-24 bg-gray-100 rounded-xl animate-pulse" />;

  return (
    <div className="space-y-4">
      {canEdit && (
        <div className="flex justify-end">
          <button onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 bg-green-700 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-green-800 transition">
            <Plus className="w-4 h-4" />Adicionar Registro
          </button>
        </div>
      )}
      {showForm && (
        <form onSubmit={handleSubmit} className="bg-green-50 border border-green-200 rounded-xl p-4 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Tipo</label>
              <select value={form.tipo} onChange={(e) => setForm({ ...form, tipo: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500">
                <option value="visita">Visita Técnica</option>
                <option value="relatorio">Relatório</option>
                <option value="reuniao">Reunião</option>
                <option value="outro">Outro</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Data</label>
              <input type="date" value={form.data} onChange={(e) => setForm({ ...form, data: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Descrição</label>
            <textarea value={form.descricao} onChange={(e) => setForm({ ...form, descricao: e.target.value })}
              rows={3} required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 resize-none"
              placeholder="Descreva o registro de monitoramento..." />
          </div>
          <div className="flex gap-2 justify-end">
            <button type="button" onClick={() => setShowForm(false)}
              className="px-3 py-1.5 border border-gray-300 text-gray-700 rounded-lg text-sm hover:bg-gray-50 transition">Cancelar</button>
            <button type="submit" disabled={criar.isPending}
              className="px-3 py-1.5 bg-green-700 text-white rounded-lg text-sm font-medium hover:bg-green-800 transition disabled:opacity-60">
              {criar.isPending ? "Salvando..." : "Salvar"}
            </button>
          </div>
        </form>
      )}
      <div className="relative space-y-0">
        <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gray-200" />
        {entradas.map((entry) => (
          <div key={entry.id} className="relative pl-16 pb-6">
            <div className="absolute left-5 w-6 h-6 rounded-full bg-green-700 border-2 border-white flex items-center justify-center">
              <div className="w-2 h-2 bg-white rounded-full" />
            </div>
            <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-gray-500">{formatDate(entry.data)}</span>
                <span className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full capitalize">{entry.tipo}</span>
              </div>
              <p className="text-sm text-gray-800">{entry.descricao}</p>
              {entry.autor && <p className="text-xs text-gray-400 mt-2">Por: {entry.autor}</p>}
            </div>
          </div>
        ))}
        {entradas.length === 0 && (
          <div className="text-center py-10 text-gray-400">
            <BarChart3 className="w-10 h-10 mx-auto mb-2 opacity-40" />
            <p>Nenhum registro de monitoramento.</p>
          </div>
        )}
      </div>
    </div>
  );
}

function DocumentosTab({ projetoId, canEdit }: { projetoId: number; canEdit: boolean }) {
  const [uploading, setUploading] = useState(false);
  const [docs, setDocs] = useState(MOCK_DOCS_PROJETO);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      await uploadApi.upload(file, "projeto");
      setDocs((prev) => [...prev, { id: Date.now(), nome: file.name, tamanho: file.size, created_at: new Date().toISOString().split("T")[0] }]);
      toast("Documento enviado!");
    } catch {
      toast("Erro no upload. Tente novamente.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
      <div className="px-5 py-4 border-b border-gray-100 flex justify-between items-center">
        <h3 className="font-semibold text-gray-900">Documentos ({docs.length})</h3>
        {canEdit && (
          <label className="flex items-center gap-2 text-sm text-green-700 bg-green-50 px-3 py-1.5 rounded-lg hover:bg-green-100 transition cursor-pointer">
            <Upload className="w-4 h-4" />
            {uploading ? "Enviando..." : "Upload"}
            <input type="file" className="hidden" onChange={handleUpload} disabled={uploading} accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.png" />
          </label>
        )}
      </div>
      <div className="divide-y divide-gray-100">
        {docs.map((doc) => (
          <div key={doc.id} className="px-5 py-3.5 flex items-center justify-between hover:bg-gray-50">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-red-100 rounded-lg flex items-center justify-center">
                <FileText className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">{doc.nome}</p>
                <p className="text-xs text-gray-400">{(doc.tamanho / 1024 / 1024).toFixed(1)} MB • {formatDate(doc.created_at)}</p>
              </div>
            </div>
            <button className="text-xs text-green-700 hover:underline">Download</button>
          </div>
        ))}
        {docs.length === 0 && (
          <div className="px-5 py-8 text-center text-gray-400 text-sm">Nenhum documento cadastrado.</div>
        )}
      </div>
    </div>
  );
}

const MOCK_DOCS_PROJETO = [
  { id: 1, nome: "Plano de Trabalho 2024.pdf", tamanho: 2300000, created_at: "2024-01-15" },
  { id: 2, nome: "Relatório Q3 2024.docx", tamanho: 890000, created_at: "2024-10-01" },
  { id: 3, nome: "Certidão de Regularidade.pdf", tamanho: 450000, created_at: "2024-03-10" },
];

const MOCK_METAS = [
  { id: 1, descricao: "Capacitar apicultores em boas práticas", indicador: "Apicultores capacitados", valor_meta: 200, valor_realizado: 145, unidade: "pessoas", concluida: false },
  { id: 2, descricao: "Instalar unidades de extração e processamento", indicador: "Unidades instaladas", valor_meta: 3, valor_realizado: 2, unidade: "unidades", concluida: false },
  { id: 3, descricao: "Obter certificação orgânica do produto", indicador: "Certificações obtidas", valor_meta: 1, valor_realizado: 1, unidade: "certificação", concluida: true },
  { id: 4, descricao: "Aumentar produção de mel", indicador: "Produção anual", valor_meta: 50000, valor_realizado: 32000, unidade: "kg", concluida: false },
];

const TABS = [
  { key: "dados", label: "Dados Básicos", icon: BookOpen },
  { key: "orcamento", label: "Orçamento", icon: DollarSign },
  { key: "metas", label: "Metas", icon: Target },
  { key: "canvas", label: "CANVAS", icon: BarChart3 },
  { key: "monitoramento", label: "Monitoramento", icon: BarChart3 },
  { key: "documentos", label: "Documentos", icon: FileText },
  { key: "reunioes", label: "Reuniões", icon: Calendar },
];

export default function ProjetoDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [activeTab, setActiveTab] = useState("dados");
  const { user } = useAuthStore();

  const { data: projeto, isLoading } = useProjeto(Number(id));
  const projetoData = projeto ?? MOCK_PROJETOS[0];

  const canEdit = user?.role === "admin_mdr" || user?.role === "coordenador";
  const pct = calcPercent(projetoData.vl_executado, projetoData.vl_previsto);

  if (isLoading) return <div className="h-40 bg-gray-100 rounded-xl animate-pulse" />;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="flex items-start gap-3">
          <Link href="/projetos" className="p-2 text-gray-500 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition mt-0.5">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <span className="font-mono text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">{projetoData.codigo}</span>
              <Badge status={projetoData.status} />
            </div>
            <h1 className="text-xl font-bold text-gray-900">{projetoData.nome}</h1>
            <div className="flex items-center gap-3 text-sm text-gray-500 mt-0.5">
              {projetoData.polo_nome && (
                <Link href={`/polos/${projetoData.polo_id}`} className="text-green-700 hover:underline">
                  {projetoData.polo_nome}
                </Link>
              )}
              {projetoData.entidade_executora && <span>• {projetoData.entidade_executora}</span>}
            </div>
          </div>
        </div>
        {canEdit && (
          <Link href={`/projetos/${id}/editar`} className="flex items-center gap-2 border border-gray-300 text-gray-700 px-4 py-2 rounded-xl text-sm font-medium hover:bg-gray-50 transition">
            <Edit className="w-4 h-4" />
            Editar
          </Link>
        )}
      </div>

      {/* Budget summary bar */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-600">Execução financeira</span>
          <span className="text-sm font-bold text-green-700">{pct}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div className="bg-green-600 h-3 rounded-full transition-all" style={{ width: `${pct}%` }} />
        </div>
        <div className="flex justify-between text-xs text-gray-500 mt-1.5">
          <span>Executado: <strong className="text-gray-800">{formatCurrency(projetoData.vl_executado)}</strong></span>
          <span>Previsto: <strong className="text-gray-800">{formatCurrency(projetoData.vl_previsto)}</strong></span>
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

      {activeTab === "dados" && (
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm space-y-4">
            <h3 className="font-semibold text-gray-900">Informações Gerais</h3>
            {[
              { label: "Responsável Técnico", value: projetoData.responsavel_tecnico },
              { label: "Entidade Executora", value: projetoData.entidade_executora },
              { label: "Fonte de Recurso", value: projetoData.fonte_recurso },
              { label: "Início", value: projetoData.data_inicio ? formatDate(projetoData.data_inicio) : "-" },
              { label: "Fim Previsto", value: projetoData.data_fim_previsto ? formatDate(projetoData.data_fim_previsto) : "-" },
              { label: "Fim Real", value: projetoData.data_fim_real ? formatDate(projetoData.data_fim_real) : "-" },
            ].map((f) => (
              <div key={f.label}>
                <p className="text-xs text-gray-500 mb-0.5">{f.label}</p>
                <p className="text-sm font-medium text-gray-900">{f.value || "-"}</p>
              </div>
            ))}
          </div>

          <div className="space-y-4">
            <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
              <h3 className="font-semibold text-gray-900 mb-3">Objetivo Geral</h3>
              <p className="text-sm text-gray-700 leading-relaxed">{projetoData.objetivo_geral}</p>
            </div>
            {projetoData.objetivo_especifico && (
              <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
                <h3 className="font-semibold text-gray-900 mb-3">Objetivos Específicos</h3>
                <p className="text-sm text-gray-700 leading-relaxed">{projetoData.objetivo_especifico}</p>
              </div>
            )}
            {projetoData.publico_alvo && (
              <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
                <h3 className="font-semibold text-gray-900 mb-2">Público-Alvo</h3>
                <p className="text-sm text-gray-700">{projetoData.publico_alvo}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === "orcamento" && (
        <div className="space-y-5">
          <div className="grid sm:grid-cols-3 gap-4">
            {[
              { label: "Valor Previsto", value: formatCurrency(projetoData.vl_previsto), color: "bg-blue-50 text-blue-800" },
              { label: "Valor Aprovado", value: projetoData.vl_aprovado ? formatCurrency(projetoData.vl_aprovado) : "-", color: "bg-purple-50 text-purple-800" },
              { label: "Valor Executado", value: formatCurrency(projetoData.vl_executado), color: "bg-green-50 text-green-800" },
            ].map((s) => (
              <div key={s.label} className={`${s.color} rounded-xl p-4`}>
                <p className="text-sm opacity-80 mb-1">{s.label}</p>
                <p className="text-xl font-bold">{s.value}</p>
              </div>
            ))}
          </div>

          <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
            <h3 className="font-semibold text-gray-900 mb-4">Progresso de Execução</h3>
            <div className="w-full bg-gray-200 rounded-full h-4 mb-2">
              <div className="bg-green-600 h-4 rounded-full transition-all flex items-center justify-end pr-2" style={{ width: `${pct}%` }}>
                {pct > 15 && <span className="text-white text-xs font-bold">{pct}%</span>}
              </div>
            </div>
            <div className="flex justify-between text-xs text-gray-500">
              <span>0%</span>
              <span>50%</span>
              <span>100%</span>
            </div>
            {projetoData.fonte_recurso && (
              <p className="text-sm text-gray-600 mt-4">
                <span className="font-medium">Fonte de Recurso:</span> {projetoData.fonte_recurso}
              </p>
            )}
          </div>
        </div>
      )}

      {activeTab === "metas" && (
        <div className="space-y-3">
          {MOCK_METAS.map((meta) => {
            const metaPct = calcPercent(meta.valor_realizado, meta.valor_meta);
            return (
              <div key={meta.id} className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
                <div className="flex items-start gap-3">
                  {meta.concluida
                    ? <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                    : <Circle className="w-5 h-5 text-gray-300 flex-shrink-0 mt-0.5" />
                  }
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{meta.descricao}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{meta.indicador}</p>
                    <div className="flex items-center gap-3 mt-3">
                      <div className="flex-1 bg-gray-200 rounded-full h-2">
                        <div className={`h-2 rounded-full ${meta.concluida ? "bg-green-500" : "bg-blue-500"}`} style={{ width: `${metaPct}%` }} />
                      </div>
                      <span className="text-xs text-gray-600 whitespace-nowrap">
                        {meta.valor_realizado.toLocaleString("pt-BR")} / {meta.valor_meta.toLocaleString("pt-BR")} {meta.unidade} ({metaPct}%)
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {activeTab === "canvas" && <ProjetoCanvas projeto={projetoData} />}

      {activeTab === "monitoramento" && (
        <MonitoramentoTab projetoId={Number(id)} canEdit={canEdit} />
      )}

      {activeTab === "documentos" && (
        <DocumentosTab projetoId={Number(id)} canEdit={canEdit} />
      )}

      {activeTab === "reunioes" && (
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-8 text-center text-gray-400">
          <Calendar className="w-10 h-10 mx-auto mb-2 opacity-40" />
          <p>Nenhuma reunião associada a este projeto.</p>
          <Link href="/reunioes/nova" className="mt-3 inline-block text-sm text-green-700 bg-green-50 px-4 py-2 rounded-lg hover:bg-green-100 transition">
            Agendar Reunião
          </Link>
        </div>
      )}
    </div>
  );
}

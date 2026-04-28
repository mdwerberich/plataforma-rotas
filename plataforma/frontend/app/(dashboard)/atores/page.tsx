"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { DataTable } from "@/components/tables/DataTable";
import { Badge } from "@/components/ui/badge";
import { useAuthStore } from "@/lib/auth";
import { TIPO_ATOR_LABELS } from "@/lib/utils";
import type { Ator } from "@/types";

const MOCK_ATORES: Ator[] = [
  { id: 1, nome: "Cooperativa COAPIMEL", tipo: "cooperativa", instituicao: "COAPIMEL", funcao: "Organização dos apicultores", polo_nome: "Polo Apícola do Sertão", email: "coapimel@email.com", telefone: "(85) 3333-4444", ativo: true, created_at: "2022-06-01" },
  { id: 2, nome: "Dr. João Carlos Lima", tipo: "academia", instituicao: "EMBRAPA Semiárido", funcao: "Pesquisador Sênior", polo_nome: "Polo Apícola do Sertão", email: "joao.lima@embrapa.br", telefone: "(85) 98765-4321", ativo: true, created_at: "2022-07-10" },
  { id: 3, nome: "Maria Santos", tipo: "governo_estadual", instituicao: "SEBRAE-CE", funcao: "Consultora de Negócios", polo_nome: "Polo Apícola do Sertão", email: "maria.santos@sebrae.com.br", ativo: true, created_at: "2022-08-15" },
  { id: 4, nome: "Associação dos Pescadores de Parintins", tipo: "associacao", instituicao: "ASSOPESCA", funcao: "Representação dos pescadores", polo_nome: "Polo Ribeirinho do Médio Amazonas", email: "assopesca@email.com", ativo: true, created_at: "2021-11-01" },
  { id: 5, nome: "Antônio Ferreira", tipo: "produtor_rural", funcao: "Apicultor", polo_nome: "Polo Apícola do Piauí", email: "antonio@email.com", telefone: "(89) 99988-7766", ativo: true, created_at: "2022-09-20" },
];

export default function AtoresPage() {
  const { user } = useAuthStore();
  const [search, setSearch] = useState("");
  const canCreate = user?.role === "admin_mdr" || user?.role === "coordenador";

  const columns = [
    { key: "nome", header: "Nome", sortable: true, render: (r: Record<string, unknown>) => (
      <Link href={`/atores/${r.id}`} className="font-medium text-green-700 hover:underline">{String(r.nome)}</Link>
    )},
    { key: "tipo", header: "Tipo", render: (r: Record<string, unknown>) => (
      <span className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full">{TIPO_ATOR_LABELS[String(r.tipo)] || String(r.tipo)}</span>
    )},
    { key: "instituicao", header: "Instituição", render: (r: Record<string, unknown>) => r.instituicao ? String(r.instituicao) : "-" },
    { key: "funcao", header: "Função" },
    { key: "polo_nome", header: "Polo", render: (r: Record<string, unknown>) => r.polo_nome ? String(r.polo_nome) : "-" },
    { key: "email", header: "E-mail", render: (r: Record<string, unknown>) => r.email ? <a href={`mailto:${r.email}`} className="text-green-700 hover:underline">{String(r.email)}</a> : "-" },
    { key: "ativo", header: "Status", render: (r: Record<string, unknown>) => <Badge status={r.ativo ? "ativo" : "inativo"} /> },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Atores</h1>
          <p className="text-gray-500 text-sm mt-0.5">{MOCK_ATORES.length} atores cadastrados</p>
        </div>
        {canCreate && (
          <Link href="/atores/novo" className="flex items-center gap-2 bg-green-700 text-white px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-green-800 transition shadow-md">
            <Plus className="w-4 h-4" />
            Novo Ator
          </Link>
        )}
      </div>

      <DataTable
        columns={columns}
        data={MOCK_ATORES as unknown as Record<string, unknown>[]}
        searchPlaceholder="Buscar atores..."
      />
    </div>
  );
}

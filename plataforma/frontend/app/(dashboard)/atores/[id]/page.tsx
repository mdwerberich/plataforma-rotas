"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Mail, Phone, MapPin, Building2, Tag, Pencil } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { TIPO_ATOR_LABELS } from "@/lib/utils";
import { useAtor, MOCK_ATORES } from "@/hooks/useAtores";

export default function AtorDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: ator, isLoading } = useAtor(Number(id));

  if (isLoading) return <div className="h-40 bg-gray-100 rounded-xl animate-pulse" />;

  const a = ator || MOCK_ATORES[0];

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <Link href="/atores" className="p-2 text-gray-500 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition mt-0.5">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-xl font-bold text-gray-900">{a.nome}</h1>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full">
                {TIPO_ATOR_LABELS[a.tipo] || a.tipo}
              </span>
              <Badge status={a.ativo ? "ativo" : "inativo"} />
            </div>
          </div>
        </div>
        <Link
          href={`/atores/${id}/editar`}
          className="flex items-center gap-1.5 text-sm text-gray-600 border border-gray-300 px-3 py-1.5 rounded-lg hover:bg-gray-50 transition flex-shrink-0"
        >
          <Pencil className="w-3.5 h-3.5" />
          Editar
        </Link>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6 space-y-4">
        <h2 className="font-semibold text-gray-900 border-b border-gray-100 pb-3">Informações</h2>

        <div className="grid grid-cols-2 gap-4">
          {[
            { icon: Building2, label: "Instituição", value: a.instituicao || "-" },
            { icon: Tag, label: "Função", value: a.funcao || "-" },
            { icon: Mail, label: "E-mail", value: a.email || "-" },
            { icon: Phone, label: "Telefone", value: a.telefone || "-" },
            { icon: MapPin, label: "Localização", value: a.municipio ? `${a.municipio}, ${a.uf}` : "-" },
            { icon: Building2, label: "CPF/CNPJ", value: a.cpf_cnpj || "-" },
          ].map((field) => (
            <div key={field.label} className="flex items-start gap-2">
              <field.icon className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-xs text-gray-500">{field.label}</p>
                <p className="text-sm font-medium text-gray-900">{field.value}</p>
              </div>
            </div>
          ))}
        </div>

        {a.polo_nome && (
          <div className="pt-3 border-t border-gray-100">
            <p className="text-xs text-gray-500 mb-1">Polo Vinculado</p>
            <Link href={`/polos/${a.polo_id}`} className="text-green-700 font-medium hover:underline">
              {a.polo_nome}
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

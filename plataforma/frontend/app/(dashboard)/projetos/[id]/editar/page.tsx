"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";
import { projetoSchema, type ProjetoFormData } from "@/lib/validations";
import { useProjeto, useUpdateProjeto } from "@/hooks/useProjetos";
import { usePolos, MOCK_POLOS } from "@/hooks/usePolos";
import { toast } from "@/components/ui/toaster";

export default function EditarProjetoPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: projeto, isLoading } = useProjeto(Number(id));
  const updateProjeto = useUpdateProjeto();
  const { data: polosData } = usePolos();
  const polos = polosData?.items ?? MOCK_POLOS;

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<ProjetoFormData>({
    resolver: zodResolver(projetoSchema),
  });

  useEffect(() => {
    if (projeto) reset(projeto as unknown as ProjetoFormData);
  }, [projeto, reset]);

  const onSubmit = async (data: ProjetoFormData) => {
    try {
      await updateProjeto.mutateAsync({ id: Number(id), data });
      toast("Projeto atualizado com sucesso!");
      router.push(`/projetos/${id}`);
    } catch {
      toast("Erro ao atualizar projeto.", "error");
    }
  };

  if (isLoading) return <div className="h-40 bg-gray-100 rounded-xl animate-pulse" />;

  return (
    <div className="max-w-3xl mx-auto animate-fade-in">
      <div className="flex items-center gap-3 mb-6">
        <Link href={`/projetos/${id}`} className="p-2 text-gray-500 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-gray-900">Editar Projeto</h1>
          <p className="text-sm text-gray-500">{projeto?.codigo}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6 space-y-4">
          <h2 className="font-semibold text-gray-900 border-b border-gray-100 pb-3">Dados Básicos</h2>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Código *</label>
              <input {...register("codigo")} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
              {errors.codigo && <p className="text-red-500 text-xs mt-1">{errors.codigo.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status *</label>
              <select {...register("status")} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 bg-white">
                <option value="proposta">Proposta</option>
                <option value="aprovado">Aprovado</option>
                <option value="em_andamento">Em Andamento</option>
                <option value="concluido">Concluído</option>
                <option value="cancelado">Cancelado</option>
                <option value="suspenso">Suspenso</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nome do Projeto *</label>
            <input {...register("nome")} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Polo *</label>
            <select {...register("polo_id", { valueAsNumber: true })} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 bg-white">
              {polos.map((p) => <option key={p.id} value={p.id}>{p.nome} ({p.uf})</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Descrição *</label>
            <textarea {...register("descricao")} rows={3} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 resize-none" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Objetivo Geral *</label>
            <textarea {...register("objetivo_geral")} rows={3} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 resize-none" />
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6 space-y-4">
          <h2 className="font-semibold text-gray-900 border-b border-gray-100 pb-3">Financeiro</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Valor Previsto (R$) *</label>
              <input {...register("vl_previsto", { valueAsNumber: true })} type="number" step="0.01" className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Valor Executado (R$)</label>
              <input {...register("vl_executado", { valueAsNumber: true })} type="number" step="0.01" className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <Link href={`/projetos/${id}`} className="flex-1 text-center py-2.5 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition">
            Cancelar
          </Link>
          <button type="submit" disabled={isSubmitting} className="flex-1 flex items-center justify-center gap-2 bg-green-700 text-white py-2.5 rounded-lg text-sm font-semibold hover:bg-green-800 disabled:opacity-70 transition">
            {isSubmitting ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Save className="w-4 h-4" />}
            Salvar
          </button>
        </div>
      </form>
    </div>
  );
}

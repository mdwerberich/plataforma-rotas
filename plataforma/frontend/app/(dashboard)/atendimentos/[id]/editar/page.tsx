"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";
import { atendimentoSchema, type AtendimentoFormData } from "@/lib/validations";
import { useAtendimento, useUpdateAtendimento } from "@/hooks/useAtendimentos";
import { usePolos, MOCK_POLOS } from "@/hooks/usePolos";
import { toast } from "@/components/ui/toaster";

export default function EditarAtendimentoPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: atendimento, isLoading } = useAtendimento(Number(id));
  const updateAtendimento = useUpdateAtendimento();
  const { data: polosData } = usePolos();
  const polos = polosData?.items ?? MOCK_POLOS;

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<AtendimentoFormData>({
    resolver: zodResolver(atendimentoSchema),
  });

  useEffect(() => {
    if (atendimento) {
      reset({
        titulo: atendimento.titulo,
        descricao: atendimento.descricao,
        tipo: atendimento.tipo,
        polo_id: atendimento.polo_id,
      });
    }
  }, [atendimento, reset]);

  const onSubmit = async (data: AtendimentoFormData) => {
    try {
      await updateAtendimento.mutateAsync({ id: Number(id), data });
      toast("Atendimento atualizado com sucesso!");
      router.push(`/atendimentos/${id}`);
    } catch {
      toast("Erro ao atualizar atendimento.", "error");
    }
  };

  if (isLoading) return <div className="h-40 bg-gray-100 rounded-xl animate-pulse" />;

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      <div className="flex items-center gap-3 mb-6">
        <Link href={`/atendimentos/${id}`} className="p-2 text-gray-500 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-gray-900">Editar Atendimento</h1>
          <p className="text-sm text-gray-500 font-mono">{atendimento?.protocolo}</p>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Título *</label>
            <input {...register("titulo")} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
            {errors.titulo && <p className="text-red-500 text-xs mt-1">{errors.titulo.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tipo *</label>
            <select {...register("tipo")} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 bg-white">
              <option value="duvida">Dúvida</option>
              <option value="solicitacao">Solicitação</option>
              <option value="reclamacao">Reclamação</option>
              <option value="sugestao">Sugestão</option>
              <option value="outro">Outro</option>
            </select>
            {errors.tipo && <p className="text-red-500 text-xs mt-1">{errors.tipo.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Polo</label>
            <select {...register("polo_id", { valueAsNumber: true })} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 bg-white">
              <option value="">Sem polo</option>
              {polos.map((p) => <option key={p.id} value={p.id}>{p.nome}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Descrição *</label>
            <textarea {...register("descricao")} rows={5} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 resize-none" />
            {errors.descricao && <p className="text-red-500 text-xs mt-1">{errors.descricao.message}</p>}
          </div>

          <div className="flex gap-3 pt-2">
            <Link href={`/atendimentos/${id}`} className="flex-1 text-center py-2.5 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition">
              Cancelar
            </Link>
            <button type="submit" disabled={isSubmitting} className="flex-1 flex items-center justify-center gap-2 bg-green-700 text-white py-2.5 rounded-lg text-sm font-semibold hover:bg-green-800 disabled:opacity-70 transition">
              {isSubmitting ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Save className="w-4 h-4" />}
              Salvar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

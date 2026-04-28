"use client";

import { useParams, useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";
import { rotaSchema, type RotaFormData } from "@/lib/validations";
import { useRota, useUpdateRota } from "@/hooks/useRotas";
import { toast } from "@/components/ui/toaster";
import { useEffect } from "react";

export default function EditarRotaPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: rota, isLoading } = useRota(Number(id));
  const updateRota = useUpdateRota();

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<RotaFormData>({
    resolver: zodResolver(rotaSchema),
  });

  useEffect(() => {
    if (rota) {
      reset({
        nome: rota.nome,
        descricao: rota.descricao,
        projeto_area: rota.projeto_area,
        status: rota.status,
      });
    }
  }, [rota, reset]);

  const onSubmit = async (data: RotaFormData) => {
    try {
      await updateRota.mutateAsync({ id: Number(id), data });
      toast("Rota atualizada com sucesso!");
      router.push(`/rotas/${id}`);
    } catch {
      toast("Erro ao atualizar rota.", "error");
    }
  };

  if (isLoading) return <div className="h-40 bg-gray-100 rounded-xl animate-pulse" />;

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      <div className="flex items-center gap-3 mb-6">
        <Link href={`/rotas/${id}`} className="p-2 text-gray-500 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-gray-900">Editar Rota</h1>
          <p className="text-sm text-gray-500">{rota?.nome}</p>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nome da Rota *</label>
            <input {...register("nome")} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
            {errors.nome && <p className="text-red-500 text-xs mt-1">{errors.nome.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Descrição *</label>
            <textarea {...register("descricao")} rows={4} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 resize-none" />
            {errors.descricao && <p className="text-red-500 text-xs mt-1">{errors.descricao.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Área de Atuação *</label>
              <select {...register("projeto_area")} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 bg-white">
                <option value="agricola">Agrícola</option>
                <option value="pecuaria">Pecuária</option>
                <option value="turismo">Turismo</option>
                <option value="artesanato">Artesanato</option>
                <option value="aquicultura">Aquicultura</option>
                <option value="florestal">Florestal</option>
                <option value="agroindustria">Agroindústria</option>
                <option value="outro">Outro</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status *</label>
              <select {...register("status")} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 bg-white">
                <option value="ativa">Ativa</option>
                <option value="em_implantacao">Em Implantação</option>
                <option value="inativa">Inativa</option>
              </select>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <Link href={`/rotas/${id}`} className="flex-1 text-center py-2.5 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition">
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

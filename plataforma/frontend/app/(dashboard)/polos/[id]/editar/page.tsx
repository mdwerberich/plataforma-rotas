"use client";

import { useParams, useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";
import { poloSchema, type PoloFormData } from "@/lib/validations";
import { usePolo, useUpdatePolo } from "@/hooks/usePolos";
import { useRotas, MOCK_ROTAS } from "@/hooks/useRotas";
import { toast } from "@/components/ui/toaster";
import { useEffect } from "react";

const UFS = ["AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS","MG","PA","PB","PR","PE","PI","RJ","RN","RS","RO","RR","SC","SP","SE","TO"];

export default function EditarPoloPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: polo, isLoading } = usePolo(Number(id));
  const updatePolo = useUpdatePolo();
  const { data: rotasData } = useRotas();
  const rotas = rotasData?.items ?? MOCK_ROTAS;

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<PoloFormData>({
    resolver: zodResolver(poloSchema),
  });

  useEffect(() => {
    if (polo) {
      reset({
        nome: polo.nome,
        rota_id: polo.rota_id,
        uf: polo.uf,
        regiao: polo.regiao,
        municipio_sede: polo.municipio_sede,
        descricao: polo.descricao,
        status: polo.status,
        prioridade: polo.prioridade,
        lat: polo.lat,
        lon: polo.lon,
      });
    }
  }, [polo, reset]);

  const onSubmit = async (data: PoloFormData) => {
    try {
      await updatePolo.mutateAsync({ id: Number(id), data });
      toast("Polo atualizado com sucesso!");
      router.push(`/polos/${id}`);
    } catch {
      toast("Erro ao atualizar polo.", "error");
    }
  };

  if (isLoading) return <div className="h-40 bg-gray-100 rounded-xl animate-pulse" />;

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      <div className="flex items-center gap-3 mb-6">
        <Link href={`/polos/${id}`} className="p-2 text-gray-500 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-gray-900">Editar Polo</h1>
          <p className="text-sm text-gray-500">{polo?.nome}</p>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nome do Polo *</label>
            <input {...register("nome")} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
            {errors.nome && <p className="text-red-500 text-xs mt-1">{errors.nome.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Rota *</label>
            <select {...register("rota_id", { valueAsNumber: true })} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 bg-white">
              {rotas.map((r) => <option key={r.id} value={r.id}>{r.nome}</option>)}
            </select>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">UF *</label>
              <select {...register("uf")} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 bg-white">
                {UFS.map((uf) => <option key={uf} value={uf}>{uf}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Região *</label>
              <select {...register("regiao")} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 bg-white">
                <option value="Norte">Norte</option>
                <option value="Nordeste">Nordeste</option>
                <option value="Centro-Oeste">Centro-Oeste</option>
                <option value="Sudeste">Sudeste</option>
                <option value="Sul">Sul</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Prioridade</label>
              <select {...register("prioridade")} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 bg-white">
                <option value="alta">Alta</option>
                <option value="media">Média</option>
                <option value="baixa">Baixa</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Município Sede *</label>
            <input {...register("municipio_sede")} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Descrição *</label>
            <textarea {...register("descricao")} rows={3} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 resize-none" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Latitude</label>
              <input {...register("lat", { valueAsNumber: true })} type="number" step="any" className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Longitude</label>
              <input {...register("lon", { valueAsNumber: true })} type="number" step="any" className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select {...register("status")} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 bg-white">
              <option value="ativo">Ativo</option>
              <option value="em_implantacao">Em Implantação</option>
              <option value="inativo">Inativo</option>
            </select>
          </div>

          <div className="flex gap-3 pt-2">
            <Link href={`/polos/${id}`} className="flex-1 text-center py-2.5 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition">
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

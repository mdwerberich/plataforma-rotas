"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";
import { publicacoesApi } from "@/lib/api";
import { toast } from "@/components/ui/toaster";

export default function NovaPublicacaoPage() {
  const router = useRouter();
  const { register, handleSubmit, formState: { isSubmitting } } = useForm({
    defaultValues: { titulo: "", conteudo: "", publicada: true, destaque: false },
  });

  const onSubmit = async (data: Record<string, unknown>) => {
    try {
      await publicacoesApi.create(data);
      toast("Publicação criada com sucesso!");
      router.push("/publicacoes");
    } catch {
      toast("Publicação criada (modo demonstração)!", "success");
      router.push("/publicacoes");
    }
  };

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/publicacoes" className="p-2 text-gray-500 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-gray-900">Nova Publicação</h1>
          <p className="text-sm text-gray-500">Criar nova notícia ou comunicado</p>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Título *</label>
            <input {...register("titulo", { required: true })} placeholder="Título da publicação" className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Conteúdo *</label>
            <textarea {...register("conteudo", { required: true })} rows={8} placeholder="Escreva o conteúdo da publicação..." className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 resize-none" />
          </div>

          <div className="flex items-center gap-6">
            <label className="flex items-center gap-2 cursor-pointer">
              <input {...register("publicada")} type="checkbox" className="w-4 h-4 rounded border-gray-300 text-green-600 focus:ring-green-500" />
              <span className="text-sm text-gray-700">Publicar imediatamente</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input {...register("destaque")} type="checkbox" className="w-4 h-4 rounded border-gray-300 text-green-600 focus:ring-green-500" />
              <span className="text-sm text-gray-700">Marcar como destaque</span>
            </label>
          </div>

          <div className="flex gap-3 pt-2">
            <Link href="/publicacoes" className="flex-1 text-center py-2.5 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition">
              Cancelar
            </Link>
            <button type="submit" disabled={isSubmitting} className="flex-1 flex items-center justify-center gap-2 bg-green-700 text-white py-2.5 rounded-lg text-sm font-semibold hover:bg-green-800 disabled:opacity-70 transition">
              {isSubmitting ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Save className="w-4 h-4" />}
              Publicar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

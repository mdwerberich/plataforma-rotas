"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";
import { produtoSchema, type ProdutoFormData } from "@/lib/validations";
import { useProduto, useUpdateProduto } from "@/hooks/useProdutos";
import { usePolos, MOCK_POLOS } from "@/hooks/usePolos";
import { toast } from "@/components/ui/toaster";

export default function EditarProdutoPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: produto, isLoading } = useProduto(Number(id));
  const updateProduto = useUpdateProduto();
  const { data: polosData } = usePolos();
  const polos = polosData?.items ?? MOCK_POLOS;

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<ProdutoFormData>({
    resolver: zodResolver(produtoSchema),
  });

  useEffect(() => {
    if (produto) {
      reset({
        nome: produto.nome,
        descricao: produto.descricao,
        ator_id: produto.ator_id,
        polo_id: produto.polo_id,
        atividade_produtiva: produto.atividade_produtiva,
        preco_unitario: produto.preco_unitario,
        unidade: produto.unidade,
        estoque_disponivel: produto.estoque_disponivel,
        certificacao: produto.certificacao,
        ativo: produto.ativo,
      });
    }
  }, [produto, reset]);

  const onSubmit = async (data: ProdutoFormData) => {
    try {
      await updateProduto.mutateAsync({ id: Number(id), data });
      toast("Produto atualizado com sucesso!");
      router.push(`/produtos/${id}`);
    } catch {
      toast("Erro ao atualizar produto.", "error");
    }
  };

  if (isLoading) return <div className="h-40 bg-gray-100 rounded-xl animate-pulse" />;

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      <div className="flex items-center gap-3 mb-6">
        <Link href={`/produtos/${id}`} className="p-2 text-gray-500 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-gray-900">Editar Produto</h1>
          <p className="text-sm text-gray-500">{produto?.nome}</p>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nome do Produto *</label>
            <input {...register("nome")} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
            {errors.nome && <p className="text-red-500 text-xs mt-1">{errors.nome.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Descrição *</label>
            <textarea {...register("descricao")} rows={3} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 resize-none" />
            {errors.descricao && <p className="text-red-500 text-xs mt-1">{errors.descricao.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Polo *</label>
              <select {...register("polo_id", { valueAsNumber: true })} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 bg-white">
                <option value="">Selecione o Polo...</option>
                {polos.map((p) => <option key={p.id} value={p.id}>{p.nome}</option>)}
              </select>
              {errors.polo_id && <p className="text-red-500 text-xs mt-1">{errors.polo_id.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Atividade Produtiva *</label>
              <input {...register("atividade_produtiva")} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
              {errors.atividade_produtiva && <p className="text-red-500 text-xs mt-1">{errors.atividade_produtiva.message}</p>}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Preço (R$) *</label>
              <input {...register("preco_unitario", { valueAsNumber: true })} type="number" step="0.01" className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
              {errors.preco_unitario && <p className="text-red-500 text-xs mt-1">{errors.preco_unitario.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Unidade *</label>
              <input {...register("unidade")} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
              {errors.unidade && <p className="text-red-500 text-xs mt-1">{errors.unidade.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Estoque</label>
              <input {...register("estoque_disponivel", { valueAsNumber: true })} type="number" className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Certificação</label>
            <input {...register("certificacao")} placeholder="Ex: Orgânico, SIF..." className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
          </div>

          <div className="flex items-center gap-2 pt-1">
            <input {...register("ativo")} type="checkbox" id="ativo" className="w-4 h-4 accent-green-600" />
            <label htmlFor="ativo" className="text-sm text-gray-700">Produto ativo na bolsa</label>
          </div>

          <div className="flex gap-3 pt-2">
            <Link href={`/produtos/${id}`} className="flex-1 text-center py-2.5 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition">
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

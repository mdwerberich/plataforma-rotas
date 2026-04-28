"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";
import { atorSchema, type AtorFormData } from "@/lib/validations";
import { atoresApi } from "@/lib/api";
import { toast } from "@/components/ui/toaster";
import { usePolos, MOCK_POLOS } from "@/hooks/usePolos";

const UFS = ["AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS","MG","PA","PB","PR","PE","PI","RJ","RN","RS","RO","RR","SC","SP","SE","TO"];

export default function NovoAtorPage() {
  const router = useRouter();
  const { data: polosData } = usePolos();
  const polos = polosData?.items ?? MOCK_POLOS;

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<AtorFormData>({
    resolver: zodResolver(atorSchema),
    defaultValues: { ativo: true },
  });

  const onSubmit = async (data: AtorFormData) => {
    try {
      await atoresApi.create(data);
      toast("Ator cadastrado com sucesso!");
      router.push("/atores");
    } catch {
      toast("Erro ao cadastrar ator.", "error");
    }
  };

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/atores" className="p-2 text-gray-500 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-gray-900">Novo Ator</h1>
          <p className="text-sm text-gray-500">Cadastrar novo ator ou stakeholder</p>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nome *</label>
            <input {...register("nome")} placeholder="Nome completo ou razão social" className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
            {errors.nome && <p className="text-red-500 text-xs mt-1">{errors.nome.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tipo *</label>
              <select {...register("tipo")} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 bg-white">
                <option value="">Selecione...</option>
                <option value="governo_federal">Governo Federal</option>
                <option value="governo_estadual">Governo Estadual</option>
                <option value="governo_municipal">Governo Municipal</option>
                <option value="empresa_privada">Empresa Privada</option>
                <option value="ong">ONG</option>
                <option value="cooperativa">Cooperativa</option>
                <option value="associacao">Associação</option>
                <option value="produtor_rural">Produtor Rural</option>
                <option value="academia">Academia</option>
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
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Instituição</label>
            <input {...register("instituicao")} placeholder="Nome da instituição ou organização" className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Função</label>
            <input {...register("funcao")} placeholder="Cargo ou função exercida" className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">E-mail</label>
              <input {...register("email")} type="email" placeholder="email@exemplo.com" className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Telefone</label>
              <input {...register("telefone")} placeholder="(00) 99999-9999" className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Município</label>
              <input {...register("municipio")} placeholder="Município" className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">UF</label>
              <select {...register("uf")} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 bg-white">
                <option value="">UF</option>
                {UFS.map((uf) => <option key={uf} value={uf}>{uf}</option>)}
              </select>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <Link href="/atores" className="flex-1 text-center py-2.5 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition">
              Cancelar
            </Link>
            <button type="submit" disabled={isSubmitting} className="flex-1 flex items-center justify-center gap-2 bg-green-700 text-white py-2.5 rounded-lg text-sm font-semibold hover:bg-green-800 disabled:opacity-70 transition">
              {isSubmitting ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Save className="w-4 h-4" />}
              Salvar Ator
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

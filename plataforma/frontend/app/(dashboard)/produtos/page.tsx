"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { ProdutoCard } from "@/components/cards/ProdutoCard";
import { useAuthStore } from "@/lib/auth";
import type { Produto } from "@/types";

const MOCK_PRODUTOS: Produto[] = [
  { id: 1, nome: "Mel Silvestre do Sertão Certificado", descricao: "Mel puro de abelhas nativas do semiárido nordestino, produzido de forma sustentável com certificação orgânica.", ator_id: 1, ator_nome: "Cooperativa COAPIMEL", polo_id: 1, polo_nome: "Polo Apícola do Sertão", atividade_produtiva: "Apicultura", preco_unitario: 45.00, unidade: "kg", estoque_disponivel: 850, certificacao: "Orgânico", imagem: undefined, ativo: true, created_at: "2023-01-10" },
  { id: 2, nome: "Própolis Verde Goiano", descricao: "Própolis verde de alta qualidade extraída de alecrim-do-campo do Cerrado goiano.", ator_id: 2, ator_nome: "Associação Apícola de Goiás", polo_id: 3, polo_nome: "Polo Artesanal de Goiás", atividade_produtiva: "Apicultura", preco_unitario: 120.00, unidade: "100ml", estoque_disponivel: 200, certificacao: "SIF", ativo: true, created_at: "2023-02-15" },
  { id: 3, nome: "Pescado Seco Artesanal Amazônico", descricao: "Jaraqui seco produzido por pescadores artesanais ribeirinhos do Médio Amazonas seguindo técnicas tradicionais.", ator_id: 3, ator_nome: "Associação dos Pescadores de Parintins", polo_id: 2, polo_nome: "Polo Ribeirinho do Médio Amazonas", atividade_produtiva: "Pesca Artesanal", preco_unitario: 28.00, unidade: "kg", estoque_disponivel: 320, ativo: true, created_at: "2023-03-01" },
  { id: 4, nome: "Chocolate 70% Cacau Sul Bahia", descricao: "Barra de chocolate artesanal produzida com cacau fino de origem controlada do sul da Bahia, bean-to-bar.", ator_id: 4, ator_nome: "Fazenda Cacaueira São Pedro", polo_id: 5, polo_nome: "Polo Cacaueiro de Ilhéus", atividade_produtiva: "Cacauicultura", preco_unitario: 35.00, unidade: "100g", estoque_disponivel: 500, certificacao: "Rainforest Alliance", ativo: true, created_at: "2023-04-20" },
  { id: 5, nome: "Artesanato em Pedra-Sabão", descricao: "Escultura em pedra-sabão feita por artesão certificado de Pirenópolis, GO. Cada peça é única.", ator_id: 5, ator_nome: "Associação de Artesãos de Pirenópolis", polo_id: 3, polo_nome: "Polo Artesanal de Goiás", atividade_produtiva: "Artesanato", preco_unitario: 180.00, unidade: "peça", estoque_disponivel: 45, ativo: true, created_at: "2023-05-10" },
  { id: 6, nome: "Vinho Colonial Serra Gaúcha", descricao: "Vinho de uva Isabel produzido em pequenas propriedades rurais da Serra Gaúcha com métodos tradicionais italianos.", ator_id: 6, ator_nome: "Vinícola Família Rossi", polo_id: 4, polo_nome: "Polo Turístico Serra Gaúcha", atividade_produtiva: "Viticultura", preco_unitario: 55.00, unidade: "750ml", estoque_disponivel: 600, ativo: true, created_at: "2023-06-01" },
];

export default function ProdutosPage() {
  const { user } = useAuthStore();
  const [search, setSearch] = useState("");
  const [atividade, setAtividade] = useState("Todas");

  const atividades = ["Todas", ...Array.from(new Set(MOCK_PRODUTOS.map((p) => p.atividade_produtiva)))];

  const filtered = MOCK_PRODUTOS.filter((p) => {
    const matchSearch = p.nome.toLowerCase().includes(search.toLowerCase()) || p.ator_nome?.toLowerCase().includes(search.toLowerCase() ?? "");
    const matchAtiv = atividade === "Todas" || p.atividade_produtiva === atividade;
    return matchSearch && matchAtiv;
  });

  const canCreate = user?.role === "admin_mdr" || user?.role === "coordenador" || user?.role === "produtor";

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Produtos</h1>
          <p className="text-gray-500 text-sm mt-0.5">{MOCK_PRODUTOS.length} produtos cadastrados</p>
        </div>
        {canCreate && (
          <Link href="/produtos/novo" className="flex items-center gap-2 bg-green-700 text-white px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-green-800 transition shadow-md">
            <Plus className="w-4 h-4" />
            Novo Produto
          </Link>
        )}
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar produtos..." className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
        </div>
        <select value={atividade} onChange={(e) => setAtividade(e.target.value)} className="border border-gray-200 rounded-lg text-sm px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 bg-white">
          {atividades.map((a) => <option key={a} value={a}>{a}</option>)}
        </select>
      </div>

      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((produto) => <ProdutoCard key={produto.id} produto={produto} />)}
      </div>
    </div>
  );
}

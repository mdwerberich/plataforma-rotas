"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Leaf, ArrowLeft, Search, X, ShoppingCart } from "lucide-react";
import { ProdutoCard } from "@/components/cards/ProdutoCard";
import { produtosApi } from "@/lib/api";
import type { Produto } from "@/types";

const MOCK_PRODUTOS: Produto[] = [
  { id: 1, nome: "Mel Silvestre do Sertão Certificado", descricao: "Mel puro de abelhas nativas do semiárido nordestino, produzido de forma sustentável com certificação orgânica.", ator_id: 1, ator_nome: "Cooperativa COAPIMEL", polo_id: 1, polo_nome: "Polo Apícola do Sertão", atividade_produtiva: "Apicultura", preco_unitario: 45.00, unidade: "kg", estoque_disponivel: 850, certificacao: "Orgânico", ativo: true, created_at: "2023-01-10" },
  { id: 2, nome: "Própolis Verde Goiano", descricao: "Própolis verde de alta qualidade extraída de alecrim-do-campo do Cerrado goiano.", ator_id: 2, ator_nome: "Associação Apícola de Goiás", polo_id: 3, polo_nome: "Polo Artesanal de Goiás", atividade_produtiva: "Apicultura", preco_unitario: 120.00, unidade: "100ml", estoque_disponivel: 200, certificacao: "SIF", ativo: true, created_at: "2023-02-15" },
  { id: 3, nome: "Pescado Seco Artesanal Amazônico", descricao: "Jaraqui seco produzido por pescadores artesanais ribeirinhos do Médio Amazonas seguindo técnicas tradicionais.", ator_id: 3, ator_nome: "Associação dos Pescadores de Parintins", polo_id: 2, polo_nome: "Polo Ribeirinho do Médio Amazonas", atividade_produtiva: "Pesca Artesanal", preco_unitario: 28.00, unidade: "kg", estoque_disponivel: 320, ativo: true, created_at: "2023-03-01" },
  { id: 4, nome: "Chocolate 70% Cacau Sul Bahia", descricao: "Barra de chocolate artesanal bean-to-bar com cacau fino de origem controlada do sul da Bahia.", ator_id: 4, ator_nome: "Fazenda Cacaueira São Pedro", polo_id: 5, polo_nome: "Polo Cacaueiro de Ilhéus", atividade_produtiva: "Cacauicultura", preco_unitario: 35.00, unidade: "100g", estoque_disponivel: 500, certificacao: "Rainforest Alliance", ativo: true, created_at: "2023-04-20" },
  { id: 5, nome: "Artesanato em Pedra-Sabão", descricao: "Escultura artesanal em pedra-sabão feita por artesão certificado de Pirenópolis, GO.", ator_id: 5, ator_nome: "Associação de Artesãos de Pirenópolis", polo_id: 3, polo_nome: "Polo Artesanal de Goiás", atividade_produtiva: "Artesanato", preco_unitario: 180.00, unidade: "peça", estoque_disponivel: 45, ativo: true, created_at: "2023-05-10" },
  { id: 6, nome: "Vinho Colonial Serra Gaúcha", descricao: "Vinho de uva Isabel produzido em pequenas propriedades rurais da Serra Gaúcha.", ator_id: 6, ator_nome: "Vinícola Família Rossi", polo_id: 4, polo_nome: "Polo Turístico Serra Gaúcha", atividade_produtiva: "Viticultura", preco_unitario: 55.00, unidade: "750ml", estoque_disponivel: 600, ativo: true, created_at: "2023-06-01" },
];

interface ContactModalProps {
  produto: Produto;
  onClose: () => void;
}

function ContactModal({ produto, onClose }: ContactModalProps) {
  const [message, setMessage] = useState(`Olá! Tenho interesse em ${produto.nome}. Gostaria de obter mais informações sobre disponibilidade e condições de compra.`);
  const [sent, setSent] = useState(false);

  const handleSend = () => {
    setSent(true);
    setTimeout(() => { setSent(false); onClose(); }, 2000);
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-gray-900">Entrar em Contato</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        {sent ? (
          <div className="text-center py-6">
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <ShoppingCart className="w-6 h-6 text-green-600" />
            </div>
            <p className="font-semibold text-gray-900">Mensagem enviada!</p>
            <p className="text-sm text-gray-500 mt-1">O produtor receberá seu contato em breve.</p>
          </div>
        ) : (
          <>
            <div className="bg-gray-50 rounded-xl p-4 mb-4">
              <p className="font-semibold text-gray-900 text-sm">{produto.nome}</p>
              <p className="text-xs text-gray-500">{produto.ator_nome}</p>
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">Seu nome</label>
              <input type="text" placeholder="Seu nome completo" className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">E-mail</label>
              <input type="email" placeholder="seu@email.com" className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">Mensagem</label>
              <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={4} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 resize-none" />
            </div>
            <div className="flex gap-3">
              <button onClick={onClose} className="flex-1 py-2.5 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition">
                Cancelar
              </button>
              <button onClick={handleSend} className="flex-1 py-2.5 bg-green-700 text-white rounded-lg text-sm font-semibold hover:bg-green-800 transition">
                Enviar Mensagem
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function BolsaPublicaPage() {
  const [search, setSearch] = useState("");
  const [atividade, setAtividade] = useState("Todas");
  const [contactProduct, setContactProduct] = useState<Produto | null>(null);

  const { data: produtosData, isLoading } = useQuery({
    queryKey: ["produtos-publicos"],
    queryFn: async () => {
      try {
        const res = await produtosApi.list({ ativo: true, size: 50 });
        return res.data.items;
      } catch {
        return MOCK_PRODUTOS;
      }
    },
  });
  const produtos = produtosData ?? MOCK_PRODUTOS;

  const atividades = ["Todas", ...Array.from(new Set(produtos.map((p) => p.atividade_produtiva)))];

  const filtered = produtos.filter((p) => {
    const matchSearch = p.nome.toLowerCase().includes(search.toLowerCase());
    const matchAtiv = atividade === "Todas" || p.atividade_produtiva === atividade;
    return matchSearch && matchAtiv;
  });

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Nav */}
      <nav className="bg-green-900 text-white px-6 py-4 flex items-center justify-between sticky top-0 z-30 shadow-lg">
        <Link href="/" className="flex items-center gap-3">
          <div className="w-8 h-8 bg-green-400 rounded-full flex items-center justify-center">
            <Leaf className="w-5 h-5 text-green-900" />
          </div>
          <span className="font-bold">Bolsa de Negócios ROTAS</span>
        </Link>
        <div className="flex items-center gap-4">
          <Link href="/" className="flex items-center gap-1 text-sm text-green-200 hover:text-white transition">
            <ArrowLeft className="w-4 h-4" />
            Início
          </Link>
          <Link href="/login" className="bg-green-600 text-white px-4 py-1.5 rounded-lg text-sm hover:bg-green-500 transition">
            Acessar Plataforma
          </Link>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 md:px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Bolsa de Negócios</h1>
          <p className="text-gray-600">Produtos diretamente dos produtores das Rotas de Integração Nacional</p>
        </div>

        <div className="flex flex-col lg:flex-row gap-6">
          {/* Filters sidebar */}
          <aside className="lg:w-56 flex-shrink-0">
            <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
              <h3 className="font-semibold text-gray-900 mb-3">Filtros</h3>
              <div className="mb-4">
                <label className="block text-xs font-medium text-gray-500 mb-1.5">Atividade Produtiva</label>
                <div className="space-y-1.5">
                  {atividades.map((a) => (
                    <button
                      key={a}
                      onClick={() => setAtividade(a)}
                      className={`w-full text-left text-sm px-3 py-1.5 rounded-lg transition ${atividade === a ? "bg-green-700 text-white" : "text-gray-700 hover:bg-gray-50"}`}
                    >
                      {a}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </aside>

          {/* Main content */}
          <div className="flex-1">
            {/* Search */}
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar produtos..."
                className="w-full pl-9 pr-3 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500 shadow-sm"
              />
            </div>

            <p className="text-sm text-gray-500 mb-4">{isLoading ? "Carregando..." : `${filtered.length} produtos encontrados`}</p>

            {isLoading ? (
              <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm animate-pulse">
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-3" />
                    <div className="h-3 bg-gray-200 rounded w-1/2 mb-2" />
                    <div className="h-3 bg-gray-200 rounded w-full mb-2" />
                    <div className="h-3 bg-gray-200 rounded w-5/6" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {filtered.map((produto) => (
                  <ProdutoCard
                    key={produto.id}
                    produto={produto}
                    onContact={setContactProduct}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {contactProduct && (
        <ContactModal produto={contactProduct} onClose={() => setContactProduct(null)} />
      )}
    </div>
  );
}

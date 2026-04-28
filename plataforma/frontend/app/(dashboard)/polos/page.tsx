"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { PoloCard } from "@/components/cards/PoloCard";
import { usePolos, MOCK_POLOS } from "@/hooks/usePolos";
import { useAuthStore } from "@/lib/auth";

const REGIOES = ["Todos", "Norte", "Nordeste", "Centro-Oeste", "Sudeste", "Sul"];

export default function PolosPage() {
  const { data, isLoading } = usePolos();
  const polos = data?.items ?? MOCK_POLOS;
  const { user } = useAuthStore();
  const [search, setSearch] = useState("");
  const [regiao, setRegiao] = useState("Todos");

  const filtered = polos.filter((p) => {
    const matchSearch =
      p.nome.toLowerCase().includes(search.toLowerCase()) ||
      p.municipio_sede.toLowerCase().includes(search.toLowerCase()) ||
      p.uf.toLowerCase().includes(search.toLowerCase());
    const matchRegiao = regiao === "Todos" || p.regiao === regiao;
    return matchSearch && matchRegiao;
  });

  const canCreate = user?.role === "admin_mdr" || user?.role === "coordenador";

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Polos Produtivos</h1>
          <p className="text-gray-500 text-sm mt-0.5">{polos.length} polos cadastrados</p>
        </div>
        {canCreate && (
          <Link href="/polos/novo" className="flex items-center gap-2 bg-green-700 text-white px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-green-800 transition shadow-md">
            <Plus className="w-4 h-4" />
            Novo Polo
          </Link>
        )}
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar polos..."
            className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>
        <div className="flex gap-1.5 flex-wrap">
          {REGIOES.map((r) => (
            <button
              key={r}
              onClick={() => setRegiao(r)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                regiao === r
                  ? "bg-green-700 text-white"
                  : "border border-gray-200 text-gray-600 hover:bg-gray-50"
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-white rounded-xl h-52 animate-pulse border border-gray-200" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <p className="text-lg">Nenhum polo encontrado</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((polo) => <PoloCard key={polo.id} polo={polo} />)}
        </div>
      )}
    </div>
  );
}

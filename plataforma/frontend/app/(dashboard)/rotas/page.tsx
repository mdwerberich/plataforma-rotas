"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, Search, SlidersHorizontal } from "lucide-react";
import { RotaCard } from "@/components/cards/RotaCard";
import { useRotas, MOCK_ROTAS } from "@/hooks/useRotas";
import { useAuthStore } from "@/lib/auth";
import { AREA_LABELS } from "@/lib/utils";

const AREAS = ["todos", "agricola", "pecuaria", "turismo", "artesanato", "aquicultura", "florestal", "agroindustria", "outro"];

export default function RotasPage() {
  const { data, isLoading } = useRotas();
  const rotas = data?.items ?? MOCK_ROTAS;
  const { user } = useAuthStore();
  const [search, setSearch] = useState("");
  const [areaFilter, setAreaFilter] = useState("todos");

  const filtered = rotas.filter((r) => {
    const matchSearch = r.nome.toLowerCase().includes(search.toLowerCase()) ||
      r.descricao.toLowerCase().includes(search.toLowerCase());
    const matchArea = areaFilter === "todos" || r.projeto_area === areaFilter;
    return matchSearch && matchArea;
  });

  const canCreate = user?.role === "admin_mdr" || user?.role === "coordenador";

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Rotas Nacionais</h1>
          <p className="text-gray-500 text-sm mt-0.5">
            {rotas.length} rotas cadastradas
          </p>
        </div>
        {canCreate && (
          <Link
            href="/rotas/nova"
            className="flex items-center gap-2 bg-green-700 text-white px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-green-800 transition shadow-md"
          >
            <Plus className="w-4 h-4" />
            Nova Rota
          </Link>
        )}
      </div>

      {/* Filters */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar rotas..."
            className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-gray-400" />
          <select
            value={areaFilter}
            onChange={(e) => setAreaFilter(e.target.value)}
            className="border border-gray-200 rounded-lg text-sm px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 bg-white"
          >
            {AREAS.map((a) => (
              <option key={a} value={a}>
                {a === "todos" ? "Todas as áreas" : AREA_LABELS[a] || a}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-white rounded-xl h-64 animate-pulse border border-gray-200" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <p className="text-lg">Nenhuma rota encontrada</p>
          <p className="text-sm mt-1">Tente ajustar os filtros de busca</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((rota) => (
            <RotaCard key={rota.id} rota={rota} />
          ))}
        </div>
      )}
    </div>
  );
}

"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { Filter } from "lucide-react";
import { usePolos, MOCK_POLOS } from "@/hooks/usePolos";
import { useRotas, MOCK_ROTAS } from "@/hooks/useRotas";
import { ROTA_COLORS } from "@/lib/utils";

const MapaRotas = dynamic(() => import("@/components/map/MapaRotas"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full bg-gray-100 flex items-center justify-center animate-pulse">
      <span className="text-gray-400">Carregando mapa...</span>
    </div>
  ),
});

export default function MapaPage() {
  const { data: polosData } = usePolos();
  const { data: rotasData } = useRotas();
  const polos = polosData?.items ?? MOCK_POLOS;
  const rotas = rotasData?.items ?? MOCK_ROTAS;
  const [selectedRotas, setSelectedRotas] = useState<Set<number>>(new Set(rotas.map((r) => r.id)));
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const toggleRota = (id: number) => {
    setSelectedRotas((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const filteredPolos = polos.filter((p) => selectedRotas.has(p.rota_id));

  return (
    <div className="relative flex h-[calc(100vh-8rem)] rounded-xl overflow-hidden border border-gray-200 shadow-md">
      {/* Sidebar */}
      <div className={`flex-shrink-0 bg-white border-r border-gray-200 transition-all duration-300 ${sidebarOpen ? "w-64" : "w-0"} overflow-hidden`}>
        <div className="p-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900 text-sm">Filtrar por Rota</h2>
        </div>
        <div className="p-3 space-y-2 overflow-y-auto h-full">
          {rotas.map((rota, idx) => {
            const color = ROTA_COLORS[idx % ROTA_COLORS.length];
            return (
              <label key={rota.id} className="flex items-center gap-2.5 p-2 hover:bg-gray-50 rounded-lg cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedRotas.has(rota.id)}
                  onChange={() => toggleRota(rota.id)}
                  className="w-4 h-4 rounded"
                  style={{ accentColor: color }}
                />
                <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: color }} />
                <span className="text-xs text-gray-700 leading-snug">{rota.nome}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Map */}
      <div className="flex-1 relative">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="absolute top-3 left-3 z-10 bg-white border border-gray-200 rounded-lg p-2 shadow hover:bg-gray-50 transition"
        >
          <Filter className="w-4 h-4 text-gray-600" />
        </button>
        <MapaRotas polos={filteredPolos} height="100%" zoom={5} />
      </div>
    </div>
  );
}

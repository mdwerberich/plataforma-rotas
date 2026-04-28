"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { Leaf, ArrowLeft } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { dashboardMapaApi } from "@/lib/api";
import { MOCK_POLOS } from "@/hooks/usePolos";

const MapaRotas = dynamic(() => import("@/components/map/MapaRotas"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full bg-gray-100 flex items-center justify-center animate-pulse">
      <span className="text-gray-400">Carregando mapa...</span>
    </div>
  ),
});

export default function MapaPublicoPage() {
  const { data: mapaPolos } = useQuery({
    queryKey: ["mapa-publico"],
    queryFn: async () => {
      try {
        const res = await dashboardMapaApi.mapa();
        return res.data as unknown as typeof MOCK_POLOS;
      } catch {
        return MOCK_POLOS;
      }
    },
  });
  const polos = mapaPolos ?? MOCK_POLOS;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Nav */}
      <nav className="bg-green-900 text-white px-6 py-4 flex items-center justify-between z-10">
        <Link href="/" className="flex items-center gap-3">
          <div className="w-8 h-8 bg-green-400 rounded-full flex items-center justify-center">
            <Leaf className="w-5 h-5 text-green-900" />
          </div>
          <span className="font-bold">ROTAS</span>
        </Link>
        <div className="flex items-center gap-4">
          <Link href="/" className="flex items-center gap-1 text-sm text-green-200 hover:text-white transition">
            <ArrowLeft className="w-4 h-4" />
            Início
          </Link>
          <Link href="/login" className="bg-green-600 text-white px-4 py-1.5 rounded-lg text-sm hover:bg-green-500 transition">
            Acessar
          </Link>
        </div>
      </nav>

      {/* Title */}
      <div className="bg-green-800 text-white px-6 py-4">
        <h1 className="text-xl font-bold">Mapa dos Polos Produtivos</h1>
        <p className="text-green-300 text-sm">Distribuição geográfica dos polos das Rotas de Integração Nacional</p>
      </div>

      {/* Map */}
      <div className="flex-1 relative" style={{ minHeight: "calc(100vh - 140px)" }}>
        <MapaRotas polos={polos} height="100%" zoom={5} className="absolute inset-0" />
      </div>
    </div>
  );
}

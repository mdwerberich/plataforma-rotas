import Link from "next/link";
import { MapPin, FolderKanban, Users, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { AREA_LABELS } from "@/lib/utils";
import type { Rota } from "@/types";

const AREA_COLORS: Record<string, string> = {
  agricola: "bg-green-600",
  pecuaria: "bg-lime-600",
  turismo: "bg-blue-600",
  artesanato: "bg-purple-600",
  aquicultura: "bg-cyan-600",
  florestal: "bg-emerald-700",
  agroindustria: "bg-orange-600",
  outro: "bg-gray-600",
};

interface RotaCardProps {
  rota: Rota;
}

export function RotaCard({ rota }: RotaCardProps) {
  const areaColor = AREA_COLORS[rota.projeto_area] || "bg-gray-600";

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md transition-shadow overflow-hidden group">
      {/* Color bar */}
      <div className={`h-2 ${areaColor}`} />

      <div className="p-5">
        <div className="flex items-start justify-between gap-2 mb-3">
          <h3 className="font-semibold text-gray-900 group-hover:text-green-700 transition-colors leading-snug">
            {rota.nome}
          </h3>
          <Badge status={rota.status} className="flex-shrink-0" />
        </div>

        <p className="text-sm text-gray-500 line-clamp-2 mb-4">{rota.descricao}</p>

        <div className="flex items-center gap-1 mb-4">
          <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">
            {AREA_LABELS[rota.projeto_area] || rota.projeto_area}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-3 mb-4">
          <div className="text-center p-2 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-center gap-1 mb-1">
              <MapPin className="w-3.5 h-3.5 text-green-600" />
            </div>
            <div className="text-lg font-bold text-gray-900">{rota.polo_count}</div>
            <div className="text-xs text-gray-500">Polos</div>
          </div>
          <div className="text-center p-2 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-center gap-1 mb-1">
              <FolderKanban className="w-3.5 h-3.5 text-blue-600" />
            </div>
            <div className="text-lg font-bold text-gray-900">{rota.projeto_count}</div>
            <div className="text-xs text-gray-500">Projetos</div>
          </div>
          <div className="text-center p-2 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-center gap-1 mb-1">
              <Users className="w-3.5 h-3.5 text-purple-600" />
            </div>
            <div className="text-lg font-bold text-gray-900">{rota.produtor_count}</div>
            <div className="text-xs text-gray-500">Produtores</div>
          </div>
        </div>

        <Link
          href={`/rotas/${rota.id}`}
          className="flex items-center justify-center gap-1 w-full py-2 bg-green-50 text-green-700 rounded-lg text-sm font-medium hover:bg-green-100 transition-colors"
        >
          Ver detalhes <ChevronRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}

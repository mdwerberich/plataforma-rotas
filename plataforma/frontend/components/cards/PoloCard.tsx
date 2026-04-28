import Link from "next/link";
import { MapPin, FolderKanban, Users, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Polo } from "@/types";

interface PoloCardProps {
  polo: Polo;
}

export function PoloCard({ polo }: PoloCardProps) {
  const scoreColor =
    polo.score >= 80
      ? "text-green-600 bg-green-50"
      : polo.score >= 60
      ? "text-yellow-600 bg-yellow-50"
      : "text-red-600 bg-red-50";

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md transition-shadow p-5 group">
      <div className="flex items-start justify-between gap-2 mb-2">
        <div>
          <h3 className="font-semibold text-gray-900 group-hover:text-green-700 transition-colors">
            {polo.nome}
          </h3>
          <div className="flex items-center gap-1 text-xs text-gray-500 mt-0.5">
            <MapPin className="w-3 h-3" />
            {polo.municipio_sede}, {polo.uf}
          </div>
        </div>
        <div className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-bold ${scoreColor}`}>
          <Star className="w-3 h-3" />
          {polo.score}
        </div>
      </div>

      <div className="flex items-center gap-2 mb-3">
        <Badge status={polo.status} />
        <Badge status={polo.prioridade} />
      </div>

      {polo.rota_nome && (
        <p className="text-xs text-gray-500 bg-gray-50 rounded-lg px-2 py-1.5 mb-3 truncate">
          {polo.rota_nome}
        </p>
      )}

      <div className="grid grid-cols-2 gap-2 mb-4">
        <div className="flex items-center gap-1.5 text-sm">
          <FolderKanban className="w-4 h-4 text-blue-500" />
          <span className="font-medium text-gray-900">{polo.projeto_count}</span>
          <span className="text-gray-500 text-xs">Projetos</span>
        </div>
        <div className="flex items-center gap-1.5 text-sm">
          <Users className="w-4 h-4 text-purple-500" />
          <span className="font-medium text-gray-900">{polo.ator_count}</span>
          <span className="text-gray-500 text-xs">Atores</span>
        </div>
      </div>

      <Link
        href={`/polos/${polo.id}`}
        className="block text-center py-2 bg-green-50 text-green-700 rounded-lg text-sm font-medium hover:bg-green-100 transition-colors"
      >
        Ver Polo
      </Link>
    </div>
  );
}

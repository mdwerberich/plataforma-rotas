"use client";

import { useState } from "react";
import { ShoppingCart, MapPin, Package, Star } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import type { Produto } from "@/types";

interface ProdutoCardProps {
  produto: Produto;
  onContact?: (produto: Produto) => void;
}

export function ProdutoCard({ produto, onContact }: ProdutoCardProps) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md transition-shadow overflow-hidden">
      {/* Image placeholder */}
      <div className="h-40 bg-gradient-to-br from-green-100 to-green-200 flex items-center justify-center">
        <Package className="w-12 h-12 text-green-500" />
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h3 className="font-semibold text-gray-900 text-sm leading-snug">{produto.nome}</h3>
          {produto.certificacao && (
            <span className="flex items-center gap-0.5 text-xs text-yellow-600 bg-yellow-50 px-1.5 py-0.5 rounded-full flex-shrink-0">
              <Star className="w-2.5 h-2.5" />
              {produto.certificacao}
            </span>
          )}
        </div>

        {produto.ator_nome && (
          <p className="text-xs text-gray-500 mb-1">{produto.ator_nome}</p>
        )}

        {produto.polo_nome && (
          <div className="flex items-center gap-1 text-xs text-gray-400 mb-2">
            <MapPin className="w-3 h-3" />
            {produto.polo_nome}
          </div>
        )}

        <p className="text-xs text-gray-500 line-clamp-2 mb-3">{produto.descricao}</p>

        <div className="flex items-center justify-between mb-3">
          <div>
            <span className="text-lg font-bold text-green-700">
              {formatCurrency(produto.preco_unitario)}
            </span>
            <span className="text-xs text-gray-500">/{produto.unidade}</span>
          </div>
          <span className="text-xs text-gray-500">
            {produto.estoque_disponivel} disponível
          </span>
        </div>

        <button
          onClick={() => onContact?.(produto)}
          className="w-full flex items-center justify-center gap-2 py-2 bg-green-700 text-white rounded-lg text-sm font-medium hover:bg-green-800 transition-colors"
        >
          <ShoppingCart className="w-4 h-4" />
          Entrar em Contato
        </button>
      </div>
    </div>
  );
}

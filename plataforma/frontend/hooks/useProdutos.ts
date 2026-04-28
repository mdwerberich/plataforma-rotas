"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { produtosApi } from "@/lib/api";
import type { Produto } from "@/types";

export function useProdutos(params?: Record<string, unknown>) {
  return useQuery({
    queryKey: ["produtos", params],
    queryFn: async () => {
      try {
        const res = await produtosApi.list(params);
        return res.data;
      } catch {
        return { items: MOCK_PRODUTOS, total: MOCK_PRODUTOS.length, page: 1, size: 20, pages: 1 };
      }
    },
  });
}

export function useProduto(id: number) {
  return useQuery({
    queryKey: ["produtos", id],
    queryFn: async () => {
      try {
        const res = await produtosApi.get(id);
        return res.data;
      } catch {
        return MOCK_PRODUTOS.find((p) => p.id === id) || MOCK_PRODUTOS[0];
      }
    },
    enabled: !!id,
  });
}

export function useCreateProduto() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Produto>) => produtosApi.create(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["produtos"] }),
  });
}

export function useUpdateProduto() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Produto> }) =>
      produtosApi.update(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["produtos"] }),
  });
}

export function useDeleteProduto() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => produtosApi.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["produtos"] }),
  });
}

export const MOCK_PRODUTOS: Produto[] = [
  {
    id: 1, nome: "Mel Silvestre do Sertão Certificado", descricao: "Mel puro de abelhas nativas do semiárido nordestino, produzido de forma sustentável com certificação orgânica.",
    ator_id: 1, ator_nome: "Cooperativa COAPIMEL", polo_id: 1, polo_nome: "Polo Apícola do Sertão",
    atividade_produtiva: "Apicultura", preco_unitario: 45.00, unidade: "kg",
    estoque_disponivel: 850, certificacao: "Orgânico", ativo: true, created_at: "2022-08-10",
  },
  {
    id: 2, nome: "Própolis Extrato Concentrado", descricao: "Extrato de própolis com alto teor de flavonoides, coletado nas flores do bioma caatinga.",
    ator_id: 1, ator_nome: "Cooperativa COAPIMEL", polo_id: 1, polo_nome: "Polo Apícola do Sertão",
    atividade_produtiva: "Apicultura", preco_unitario: 28.00, unidade: "frasco 30ml",
    estoque_disponivel: 320, ativo: true, created_at: "2022-09-05",
  },
  {
    id: 3, nome: "Peixe Defumado Artesanal", descricao: "Peixe da Amazônia defumado artesanalmente, sem conservantes artificiais.",
    ator_id: 2, ator_nome: "Associação dos Pescadores do Amazonas", polo_id: 2, polo_nome: "Polo Ribeirinho do Médio Amazonas",
    atividade_produtiva: "Pesca Artesanal", preco_unitario: 38.00, unidade: "kg",
    estoque_disponivel: 200, ativo: true, created_at: "2023-02-15",
  },
];

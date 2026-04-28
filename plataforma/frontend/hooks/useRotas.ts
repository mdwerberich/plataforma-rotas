"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { rotasApi } from "@/lib/api";
import type { Rota } from "@/types";

export function useRotas(params?: Record<string, unknown>) {
  return useQuery({
    queryKey: ["rotas", params],
    queryFn: async () => {
      try {
        const res = await rotasApi.list(params);
        return res.data;
      } catch {
        return { items: MOCK_ROTAS, total: MOCK_ROTAS.length, page: 1, size: 20, pages: 1 };
      }
    },
  });
}

export function useRota(id: number) {
  return useQuery({
    queryKey: ["rotas", id],
    queryFn: async () => {
      try {
        const res = await rotasApi.get(id);
        return res.data;
      } catch {
        return MOCK_ROTAS.find((r) => r.id === id) || MOCK_ROTAS[0];
      }
    },
    enabled: !!id,
  });
}

export function useCreateRota() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Rota>) => rotasApi.create(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["rotas"] }),
  });
}

export function useUpdateRota() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Rota> }) =>
      rotasApi.update(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["rotas"] }),
  });
}

export function useDeleteRota() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => rotasApi.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["rotas"] }),
  });
}

// Mock data for development
export const MOCK_ROTAS: Rota[] = [
  {
    id: 1,
    nome: "Rota do Mel do Nordeste",
    descricao: "Rota especializada na produção e comercialização de mel natural do semiárido nordestino, integrando apicultores de múltiplos estados.",
    projeto_area: "agricola",
    status: "ativa",
    data_criacao: "2022-03-15",
    polo_count: 6,
    projeto_count: 14,
    produtor_count: 320,
  },
  {
    id: 2,
    nome: "Rota da Pesca Artesanal Amazônica",
    descricao: "Integração das comunidades ribeirinhas da Amazônia para o desenvolvimento sustentável da pesca artesanal e aquicultura.",
    projeto_area: "aquicultura",
    status: "ativa",
    data_criacao: "2021-08-20",
    polo_count: 8,
    projeto_count: 22,
    produtor_count: 450,
  },
  {
    id: 3,
    nome: "Rota do Artesanato do Cerrado",
    descricao: "Valorização do artesanato tradicional das comunidades do Cerrado brasileiro, conectando artesãos ao mercado nacional e internacional.",
    projeto_area: "artesanato",
    status: "ativa",
    data_criacao: "2022-11-10",
    polo_count: 5,
    projeto_count: 18,
    produtor_count: 280,
  },
  {
    id: 4,
    nome: "Rota do Turismo Rural Gaúcho",
    descricao: "Desenvolvimento do ecoturismo e turismo rural na região serrana do Rio Grande do Sul, integrando propriedades familiares.",
    projeto_area: "turismo",
    status: "em_implantacao",
    data_criacao: "2023-04-05",
    polo_count: 4,
    projeto_count: 9,
    produtor_count: 180,
  },
  {
    id: 5,
    nome: "Rota Cacaueira do Sul da Bahia",
    descricao: "Revitalização da cultura cacaueira do sul da Bahia com foco em chocolate fino e turismo gastronômico.",
    projeto_area: "agroindustria",
    status: "ativa",
    data_criacao: "2021-02-28",
    polo_count: 7,
    projeto_count: 25,
    produtor_count: 520,
  },
];

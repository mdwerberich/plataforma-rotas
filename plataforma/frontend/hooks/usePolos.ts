"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { polosApi } from "@/lib/api";
import type { Polo } from "@/types";

export function usePolos(params?: Record<string, unknown>) {
  return useQuery({
    queryKey: ["polos", params],
    queryFn: async () => {
      try {
        const res = await polosApi.list(params);
        return res.data;
      } catch {
        return { items: MOCK_POLOS, total: MOCK_POLOS.length, page: 1, size: 20, pages: 1 };
      }
    },
  });
}

export function usePolo(id: number) {
  return useQuery({
    queryKey: ["polos", id],
    queryFn: async () => {
      try {
        const res = await polosApi.get(id);
        return res.data;
      } catch {
        return MOCK_POLOS.find((p) => p.id === id) || MOCK_POLOS[0];
      }
    },
    enabled: !!id,
  });
}

export function useCreatePolo() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Polo>) => polosApi.create(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["polos"] }),
  });
}

export function useUpdatePolo() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Polo> }) =>
      polosApi.update(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["polos"] }),
  });
}

export function useDeletePolo() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => polosApi.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["polos"] }),
  });
}

export const MOCK_POLOS: Polo[] = [
  {
    id: 1,
    nome: "Polo Apícola do Sertão",
    rota_id: 1,
    rota_nome: "Rota do Mel do Nordeste",
    uf: "CE",
    regiao: "Nordeste",
    municipio_sede: "Quixadá",
    municipios: ["Quixadá", "Quixeramobim", "Senador Pompeu", "Banabuiú"],
    descricao: "Centro de referência da apicultura cearense no semiárido.",
    status: "ativo",
    prioridade: "alta",
    score: 87,
    lat: -4.9714,
    lon: -39.0153,
    fundacao: "2022-06-01",
    projeto_count: 5,
    ator_count: 48,
    created_at: "2022-06-01",
  },
  {
    id: 2,
    nome: "Polo Ribeirinho do Médio Amazonas",
    rota_id: 2,
    rota_nome: "Rota da Pesca Artesanal Amazônica",
    uf: "AM",
    regiao: "Norte",
    municipio_sede: "Parintins",
    municipios: ["Parintins", "Barreirinha", "Maués"],
    descricao: "Polo de pesca artesanal e manejo sustentável na Amazônia.",
    status: "ativo",
    prioridade: "alta",
    score: 79,
    lat: -2.6297,
    lon: -56.7347,
    fundacao: "2021-10-15",
    projeto_count: 7,
    ator_count: 65,
    created_at: "2021-10-15",
  },
  {
    id: 3,
    nome: "Polo Artesanal de Goiás",
    rota_id: 3,
    rota_nome: "Rota do Artesanato do Cerrado",
    uf: "GO",
    regiao: "Centro-Oeste",
    municipio_sede: "Pirenópolis",
    municipios: ["Pirenópolis", "Cocalzinho", "Abadiânia"],
    descricao: "Polo de artesanato em pedra-sabão e cerâmica do Cerrado.",
    status: "ativo",
    prioridade: "media",
    score: 72,
    lat: -15.8517,
    lon: -48.9578,
    fundacao: "2022-12-01",
    projeto_count: 4,
    ator_count: 38,
    created_at: "2022-12-01",
  },
  {
    id: 4,
    nome: "Polo Turístico Serra Gaúcha",
    rota_id: 4,
    rota_nome: "Rota do Turismo Rural Gaúcho",
    uf: "RS",
    regiao: "Sul",
    municipio_sede: "Gramado",
    municipios: ["Gramado", "Canela", "Nova Petrópolis", "Bento Gonçalves"],
    descricao: "Polo ecoturístico integrador da Serra Gaúcha.",
    status: "em_implantacao",
    prioridade: "media",
    score: 65,
    lat: -29.3778,
    lon: -50.8756,
    fundacao: "2023-05-10",
    projeto_count: 3,
    ator_count: 27,
    created_at: "2023-05-10",
  },
  {
    id: 5,
    nome: "Polo Cacaueiro de Ilhéus",
    rota_id: 5,
    rota_nome: "Rota Cacaueira do Sul da Bahia",
    uf: "BA",
    regiao: "Nordeste",
    municipio_sede: "Ilhéus",
    municipios: ["Ilhéus", "Itabuna", "Uruçuca", "Camacan"],
    descricao: "Centro de excelência do cacau fino e chocolate artesanal.",
    status: "ativo",
    prioridade: "alta",
    score: 91,
    lat: -14.7891,
    lon: -39.0325,
    fundacao: "2021-04-20",
    projeto_count: 9,
    ator_count: 82,
    created_at: "2021-04-20",
  },
  {
    id: 6,
    nome: "Polo Apícola do Piauí",
    rota_id: 1,
    rota_nome: "Rota do Mel do Nordeste",
    uf: "PI",
    regiao: "Nordeste",
    municipio_sede: "Picos",
    municipios: ["Picos", "Pio IX", "Simões", "Fronteiras"],
    descricao: "Polo referência em apicultura sustentável do semiárido piauiense.",
    status: "ativo",
    prioridade: "alta",
    score: 83,
    lat: -7.0776,
    lon: -41.4678,
    fundacao: "2022-08-01",
    projeto_count: 4,
    ator_count: 55,
    created_at: "2022-08-01",
  },
];

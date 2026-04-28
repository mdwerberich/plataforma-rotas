"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { reunioesApi } from "@/lib/api";
import type { Reuniao } from "@/types";

export function useReunioes(params?: Record<string, unknown>) {
  return useQuery({
    queryKey: ["reunioes", params],
    queryFn: async () => {
      try {
        const res = await reunioesApi.list(params);
        return res.data;
      } catch {
        return { items: MOCK_REUNIOES, total: MOCK_REUNIOES.length, page: 1, size: 20, pages: 1 };
      }
    },
  });
}

export function useReuniao(id: number) {
  return useQuery({
    queryKey: ["reunioes", id],
    queryFn: async () => {
      try {
        const res = await reunioesApi.get(id);
        return res.data;
      } catch {
        return MOCK_REUNIOES.find((r) => r.id === id) || MOCK_REUNIOES[0];
      }
    },
    enabled: !!id,
  });
}

export function useCreateReuniao() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Reuniao>) => reunioesApi.create(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["reunioes"] }),
  });
}

export function useUpdateReuniao() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Reuniao> }) =>
      reunioesApi.update(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["reunioes"] }),
  });
}

export function useDeleteReuniao() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => reunioesApi.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["reunioes"] }),
  });
}

export const MOCK_REUNIOES: Reuniao[] = [
  {
    id: 1, titulo: "Reunião Ordinária do Comitê Gestor - Rota do Mel", tipo: "ordinaria",
    data: "2024-11-20", hora_inicio: "09:00", hora_fim: "12:00",
    local: "Sede do Polo - Quixadá, CE", polo_id: 1, polo_nome: "Polo Apícola do Sertão",
    pauta: "1. Aprovação das atas anteriores;\n2. Relatório financeiro do trimestre;\n3. Planejamento 2025;\n4. Assuntos gerais.",
    created_at: "2024-11-01",
  },
  {
    id: 2, titulo: "Visita Técnica EMBRAPA - Avaliação de Colmeias", tipo: "tecnica",
    data: "2024-11-25", hora_inicio: "14:00", hora_fim: "17:00",
    local: "Apiário Modelo - Quixeramobim", polo_id: 1, polo_nome: "Polo Apícola do Sertão",
    pauta: "Avaliação do estado sanitário das colmeias e capacitação sobre manejo.",
    created_at: "2024-11-05",
  },
  {
    id: 3, titulo: "Reunião de Planejamento 2025 - Polo Amazônico", tipo: "planejamento",
    data: "2024-12-05", hora_inicio: "10:00",
    local: "Câmara Municipal de Parintins", polo_id: 2, polo_nome: "Polo Ribeirinho do Médio Amazonas",
    pauta: "Definição de metas e orçamento para o ano de 2025.",
    created_at: "2024-11-10",
  },
  {
    id: 4, titulo: "Webinar - Boas Práticas em Apicultura", tipo: "tecnica",
    data: "2024-12-10", hora_inicio: "19:00", hora_fim: "21:00",
    link_virtual: "https://meet.google.com/abc-def-ghi",
    pauta: "Apresentação das melhores práticas para aumento de produtividade apícola.",
    created_at: "2024-11-12",
  },
  {
    id: 5, titulo: "Assembleia Geral - COAPIMEL", tipo: "extraordinaria",
    data: "2024-12-15", hora_inicio: "08:00", hora_fim: "12:00",
    local: "Ginásio Municipal - Picos, PI", polo_id: 6, polo_nome: "Polo Apícola do Piauí",
    pauta: "Eleição de nova diretoria e prestação de contas do exercício.",
    created_at: "2024-11-14",
  },
];

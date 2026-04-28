"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { atoresApi } from "@/lib/api";
import type { Ator } from "@/types";

export function useAtores(params?: Record<string, unknown>) {
  return useQuery({
    queryKey: ["atores", params],
    queryFn: async () => {
      try {
        const res = await atoresApi.list(params);
        return res.data;
      } catch {
        return { items: MOCK_ATORES, total: MOCK_ATORES.length, page: 1, size: 20, pages: 1 };
      }
    },
  });
}

export function useAtor(id: number) {
  return useQuery({
    queryKey: ["atores", id],
    queryFn: async () => {
      try {
        const res = await atoresApi.get(id);
        return res.data;
      } catch {
        return MOCK_ATORES.find((a) => a.id === id) || MOCK_ATORES[0];
      }
    },
    enabled: !!id,
  });
}

export function useCreateAtor() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Ator>) => atoresApi.create(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["atores"] }),
  });
}

export function useUpdateAtor() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Ator> }) =>
      atoresApi.update(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["atores"] }),
  });
}

export function useDeleteAtor() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => atoresApi.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["atores"] }),
  });
}

export const MOCK_ATORES: Ator[] = [
  {
    id: 1, nome: "Cooperativa COAPIMEL", tipo: "cooperativa", instituicao: "COAPIMEL",
    funcao: "Organização dos apicultores", polo_id: 1, polo_nome: "Polo Apícola do Sertão",
    email: "coapimel@email.com", telefone: "(85) 3333-4444", uf: "CE", municipio: "Quixadá",
    cpf_cnpj: "12.345.678/0001-90", ativo: true, created_at: "2022-06-01",
  },
  {
    id: 2, nome: "EMBRAPA Semiárido", tipo: "governo_federal", instituicao: "EMBRAPA",
    funcao: "Pesquisa e desenvolvimento tecnológico", polo_id: 1, polo_nome: "Polo Apícola do Sertão",
    email: "semiarido@embrapa.br", telefone: "(87) 3866-3600", uf: "PE", municipio: "Petrolina",
    ativo: true, created_at: "2022-03-15",
  },
  {
    id: 3, nome: "SEBRAE Ceará", tipo: "outro", instituicao: "SEBRAE",
    funcao: "Apoio técnico e capacitação", polo_id: 2,
    email: "ce@sebrae.com.br", telefone: "(85) 3255-0000", uf: "CE", municipio: "Fortaleza",
    ativo: true, created_at: "2022-04-20",
  },
  {
    id: 4, nome: "Maria da Silva", tipo: "produtor_rural", funcao: "Apicultora",
    polo_id: 1, polo_nome: "Polo Apícola do Sertão", telefone: "(85) 99999-1234",
    uf: "CE", municipio: "Quixeramobim", ativo: true, created_at: "2023-01-10",
  },
];

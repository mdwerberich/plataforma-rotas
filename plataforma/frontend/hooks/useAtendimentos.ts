"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { atendimentosApi } from "@/lib/api";
import type { Atendimento } from "@/types";

export function useAtendimentos(params?: Record<string, unknown>) {
  return useQuery({
    queryKey: ["atendimentos", params],
    queryFn: async () => {
      try {
        const res = await atendimentosApi.list(params);
        return res.data;
      } catch {
        return { items: MOCK_ATENDIMENTOS, total: MOCK_ATENDIMENTOS.length, page: 1, size: 20, pages: 1 };
      }
    },
  });
}

export function useAtendimento(id: number) {
  return useQuery({
    queryKey: ["atendimentos", id],
    queryFn: async () => {
      try {
        const res = await atendimentosApi.get(id);
        return res.data;
      } catch {
        return MOCK_ATENDIMENTOS.find((a) => a.id === id) || MOCK_ATENDIMENTOS[0];
      }
    },
    enabled: !!id,
  });
}

export function useCreateAtendimento() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Atendimento>) => atendimentosApi.create(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["atendimentos"] }),
  });
}

export function useUpdateAtendimento() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Atendimento> }) =>
      atendimentosApi.update(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["atendimentos"] }),
  });
}

export function useResponderAtendimento() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, mensagem }: { id: number; mensagem: string }) =>
      atendimentosApi.responder(id, mensagem),
    onSuccess: (_data, variables) =>
      qc.invalidateQueries({ queryKey: ["atendimentos", variables.id] }),
  });
}

export const MOCK_ATENDIMENTOS: Atendimento[] = [
  {
    id: 1, protocolo: "ATD-001-2024",
    titulo: "Dúvida sobre processo de certificação orgânica",
    descricao: "Preciso de orientação sobre como obter a certificação orgânica para meu apiário.",
    tipo: "duvida", status: "em_andamento",
    solicitante_id: 3, solicitante_nome: "Antônio Ferreira",
    responsavel_id: 2, responsavel_nome: "Dr. João Silva",
    polo_id: 1, polo_nome: "Polo Apícola do Sertão",
    created_at: "2024-11-10T09:00:00", updated_at: "2024-11-12T14:30:00",
    respostas: [
      { id: 1, atendimento_id: 1, autor_nome: "Dr. João Silva", mensagem: "Olá Antônio! Para a certificação orgânica, você precisará seguir as normas do MAPA.", created_at: "2024-11-11T14:00:00" },
      { id: 2, atendimento_id: 1, autor_nome: "Antônio Ferreira", mensagem: "Muito obrigado! Vou providenciar os documentos.", created_at: "2024-11-12T09:30:00" },
    ],
  },
  {
    id: 2, protocolo: "ATD-002-2024",
    titulo: "Solicitação de visita técnica ao apiário",
    descricao: "Gostaria de agendar uma visita técnica para avaliação do meu apiário.",
    tipo: "solicitacao", status: "aberto",
    solicitante_id: 4, solicitante_nome: "Maria Oliveira",
    polo_id: 1, polo_nome: "Polo Apícola do Sertão",
    created_at: "2024-11-14T10:00:00", updated_at: "2024-11-14T10:00:00",
  },
  {
    id: 3, protocolo: "ATD-003-2024",
    titulo: "Problema com acesso ao sistema de comercialização",
    descricao: "Não consigo cadastrar meus produtos na bolsa de negócios.",
    tipo: "reclamacao", status: "resolvido",
    solicitante_id: 5, solicitante_nome: "Carlos Mendes",
    responsavel_id: 1, responsavel_nome: "Ana Coordenadora",
    created_at: "2024-11-08T08:00:00", updated_at: "2024-11-09T16:00:00",
  },
];

"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { projetosApi } from "@/lib/api";
import type { Projeto } from "@/types";

export function useProjetos(params?: Record<string, unknown>) {
  return useQuery({
    queryKey: ["projetos", params],
    queryFn: async () => {
      try {
        const res = await projetosApi.list(params);
        return res.data;
      } catch {
        return { items: MOCK_PROJETOS, total: MOCK_PROJETOS.length, page: 1, size: 20, pages: 1 };
      }
    },
  });
}

export function useProjeto(id: number) {
  return useQuery({
    queryKey: ["projetos", id],
    queryFn: async () => {
      try {
        const res = await projetosApi.get(id);
        return res.data;
      } catch {
        return MOCK_PROJETOS.find((p) => p.id === id) || MOCK_PROJETOS[0];
      }
    },
    enabled: !!id,
  });
}

export function useCreateProjeto() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Projeto>) => projetosApi.create(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["projetos"] }),
  });
}

export function useUpdateProjeto() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Projeto> }) =>
      projetosApi.update(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["projetos"] }),
  });
}

export function useDeleteProjeto() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => projetosApi.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["projetos"] }),
  });
}

export function useMonitoramentos(projetoId: number) {
  return useQuery({
    queryKey: ["monitoramentos", projetoId],
    queryFn: async () => {
      try {
        const res = await projetosApi.monitoramento(projetoId);
        return res.data;
      } catch {
        return MOCK_MONITORAMENTO;
      }
    },
    enabled: !!projetoId,
  });
}

export function useCreateMonitoramento(projetoId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { descricao: string; tipo: string; data: string }) =>
      projetosApi.createMonitoramento(projetoId, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["monitoramentos", projetoId] }),
  });
}

export const MOCK_MONITORAMENTO = [
  { id: 1, projeto_id: 1, data: "2024-11-05", tipo: "visita", descricao: "Visita técnica ao apiário modelo — produção dentro do esperado. Necessidade de reforço nas colmeias do setor norte.", autor: "Dr. João Silva" },
  { id: 2, projeto_id: 1, data: "2024-10-01", tipo: "relatorio", descricao: "Entrega do Relatório de Execução Q3/2024. Execução financeira em 58% do previsto para o período.", autor: "Coordenação EMBRAPA" },
  { id: 3, projeto_id: 1, data: "2024-09-15", tipo: "reuniao", descricao: "Reunião com Cooperativa COAPIMEL para avaliação de indicadores de produção e planejamento de safra.", autor: "Equipe Técnica" },
];

export const MOCK_PROJETOS: Projeto[] = [
  {
    id: 1,
    codigo: "PRJ-2022-001",
    nome: "Estruturação da Cadeia Produtiva do Mel",
    polo_id: 1,
    polo_nome: "Polo Apícola do Sertão",
    rota_id: 1,
    rota_nome: "Rota do Mel do Nordeste",
    status: "em_andamento",
    descricao: "Projeto de estruturação e modernização da cadeia produtiva do mel no semiárido cearense.",
    objetivo_geral: "Fortalecer a cadeia produtiva do mel no semiárido, aumentando produtividade e acesso ao mercado.",
    objetivo_especifico: "Capacitar 200 apicultores; instalar 3 unidades de processamento; certificar produção orgânica.",
    justificativa: "O mel do semiárido possui características únicas mas os produtores enfrentam dificuldades de acesso ao mercado.",
    publico_alvo: "Apicultores familiares do semiárido cearense",
    vl_previsto: 2500000,
    vl_aprovado: 2350000,
    vl_executado: 1450000,
    fonte_recurso: "FNDR / SEBRAE",
    data_inicio: "2022-09-01",
    data_fim_previsto: "2025-08-31",
    responsavel_tecnico: "Dr. João Silva",
    entidade_executora: "EMBRAPA Semiárido",
    canvas_parceiros: "EMBRAPA, SEBRAE, Governo do Estado do Ceará, Cooperativa COAPIMEL",
    canvas_atividades: "Capacitação de apicultores; Instalação de unidades de extração; Certificação orgânica; Feiras de comercialização",
    canvas_proposta_valor: "Mel orgânico certificado do semiárido, com rastreabilidade e identidade territorial",
    canvas_relacionamento: "Assistência técnica contínua, grupos WhatsApp por município, visitas técnicas mensais",
    canvas_segmentos: "Mercado gourmet nacional, exportação Europa, supermercados regionais, feiras orgânicas",
    canvas_recursos: "Técnicos especializados, equipamentos apícolas, infraestrutura de processamento, capital de giro",
    canvas_canais: "Feiras agroecológicas, e-commerce próprio, distribuidores especializados, exportação direta",
    canvas_custos: "Capacitação (30%), Infraestrutura (45%), Certificação (10%), Gestão (15%)",
    canvas_receitas: "Venda de mel (75%), Cera de abelha (10%), Própolis e derivados (15%)",
    created_at: "2022-09-01",
  },
  {
    id: 2,
    codigo: "PRJ-2021-003",
    nome: "Fortalecimento da Pesca Artesanal Amazônica",
    polo_id: 2,
    polo_nome: "Polo Ribeirinho do Médio Amazonas",
    rota_id: 2,
    rota_nome: "Rota da Pesca Artesanal Amazônica",
    status: "em_andamento",
    descricao: "Apoio ao desenvolvimento sustentável da pesca artesanal nas comunidades ribeirinhas do Médio Amazonas.",
    objetivo_geral: "Melhorar as condições de vida e renda das comunidades de pescadores artesanais.",
    justificativa: "As comunidades ribeirinhas enfrentam queda na produção e dificuldade de acesso a mercados.",
    publico_alvo: "Pescadores artesanais ribeirinhos",
    vl_previsto: 3800000,
    vl_aprovado: 3800000,
    vl_executado: 2100000,
    fonte_recurso: "MPA / BNDES",
    data_inicio: "2021-11-01",
    data_fim_previsto: "2024-10-31",
    responsavel_tecnico: "Dra. Maria Santos",
    entidade_executora: "IBAMA / UFAM",
    canvas_proposta_valor: "Pescado fresco e processado com manejo sustentável e rastreabilidade",
    canvas_segmentos: "Restaurantes de Manaus, mercados locais, programa PAA",
    created_at: "2021-11-01",
  },
  {
    id: 3,
    codigo: "PRJ-2023-005",
    nome: "Rota Gastronômica do Cacau",
    polo_id: 5,
    polo_nome: "Polo Cacaueiro de Ilhéus",
    rota_id: 5,
    rota_nome: "Rota Cacaueira do Sul da Bahia",
    status: "aprovado",
    descricao: "Desenvolvimento de roteiro turístico-gastronômico integrado às fazendas cacaueiras históricas do sul da Bahia.",
    objetivo_geral: "Criar um roteiro turístico de alta qualidade baseado na cultura cacaueira para incrementar a renda dos produtores.",
    justificativa: "O sul da Bahia possui fazendas históricas e cultura do cacau que atraem turistas mas carecem de estruturação.",
    publico_alvo: "Turistas nacionais e internacionais interessados em ecoturismo e gastronomia",
    vl_previsto: 1800000,
    vl_executado: 0,
    fonte_recurso: "EMBRATUR / MIN",
    data_inicio: "2023-08-01",
    data_fim_previsto: "2026-07-31",
    responsavel_tecnico: "Arq. Pedro Costa",
    entidade_executora: "BAHIATURSA",
    canvas_proposta_valor: "Experiência imersiva na cultura do cacau, do fruto ao chocolate fino",
    canvas_segmentos: "Turistas gastronômicos, público corporativo, educação vivencial",
    created_at: "2023-08-01",
  },
  {
    id: 4,
    codigo: "PRJ-2022-008",
    nome: "Centro de Artesanato Cerrado Vivo",
    polo_id: 3,
    polo_nome: "Polo Artesanal de Goiás",
    rota_id: 3,
    rota_nome: "Rota do Artesanato do Cerrado",
    status: "concluido",
    descricao: "Criação de centro de referência para artesãos do Cerrado com espaço de produção, exposição e comercialização.",
    objetivo_geral: "Valorizar e comercializar o artesanato tradicional do Cerrado goiano.",
    publico_alvo: "Artesãos tradicionais e turistas culturais",
    vl_previsto: 950000,
    vl_aprovado: 950000,
    vl_executado: 947000,
    fonte_recurso: "PRONATEC / SENAC",
    data_inicio: "2022-03-01",
    data_fim_previsto: "2024-02-28",
    data_fim_real: "2024-01-15",
    responsavel_tecnico: "Ana Lima",
    entidade_executora: "SENAC Goiás",
    canvas_proposta_valor: "Artesanato autêntico do Cerrado com certificação de origem e técnicas tradicionais",
    canvas_segmentos: "Colecionadores, decoradores, turistas, mercado internacional",
    created_at: "2022-03-01",
  },
  {
    id: 5,
    codigo: "PRJ-2023-012",
    nome: "Ecoturismo Serra Gaúcha Integrado",
    polo_id: 4,
    polo_nome: "Polo Turístico Serra Gaúcha",
    rota_id: 4,
    rota_nome: "Rota do Turismo Rural Gaúcho",
    status: "proposta",
    descricao: "Desenvolvimento de produto turístico integrado nas propriedades rurais da Serra Gaúcha com trilhas, vinicultura e culinária típica.",
    objetivo_geral: "Criar rede de turismo rural com identidade única na Serra Gaúcha.",
    publico_alvo: "Turistas nacionais e internacionais",
    vl_previsto: 2200000,
    vl_executado: 0,
    fonte_recurso: "A definir",
    created_at: "2023-09-01",
  },
];

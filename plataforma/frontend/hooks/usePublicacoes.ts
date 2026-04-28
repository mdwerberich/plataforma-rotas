"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { publicacoesApi } from "@/lib/api";
import type { Publicacao } from "@/types";

export function usePublicacoes(params?: Record<string, unknown>) {
  return useQuery({
    queryKey: ["publicacoes", params],
    queryFn: async () => {
      try {
        const res = await publicacoesApi.list(params);
        return res.data;
      } catch {
        return { items: MOCK_PUBLICACOES, total: MOCK_PUBLICACOES.length, page: 1, size: 20, pages: 1 };
      }
    },
  });
}

export function usePublicacao(id: number) {
  return useQuery({
    queryKey: ["publicacoes", id],
    queryFn: async () => {
      try {
        const res = await publicacoesApi.get(id);
        return res.data;
      } catch {
        return MOCK_PUBLICACOES.find((p) => p.id === id) || MOCK_PUBLICACOES[0];
      }
    },
    enabled: !!id,
  });
}

export function useCreatePublicacao() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Publicacao>) => publicacoesApi.create(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["publicacoes"] }),
  });
}

export function useUpdatePublicacao() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Publicacao> }) =>
      publicacoesApi.update(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["publicacoes"] }),
  });
}

export const MOCK_PUBLICACOES: Publicacao[] = [
  {
    id: 1, titulo: "Polo Apícola do Sertão bate recorde de produção em 2024",
    conteudo: "O Polo Apícola do Sertão Cearense registrou um recorde histórico de produção de mel em 2024, com mais de 45 toneladas produzidas pelos apicultores associados à COAPIMEL. O resultado supera em 30% a meta estabelecida no início do ano e representa um marco para a cadeia produtiva do mel no semiárido nordestino.\n\nO coordenador do polo destaca que o investimento em capacitação técnica e a introdução de novas técnicas de manejo foram fundamentais para o resultado. 'Trabalhamos muito na formação dos apicultores e na melhoria das condições das colmeias. O resultado é fruto desse esforço coletivo', afirmou.\n\nO mel produzido no polo já está sendo comercializado em mercados de São Paulo, Rio de Janeiro e também para exportação na Europa.",
    autor_nome: "Equipe MDW", polo_id: 1, publicada: true, destaque: true, created_at: "2024-11-10",
  },
  {
    id: 2, titulo: "Nova rota de comercialização conecta produtores ao mercado paulistano",
    conteudo: "A Plataforma ROTAS firmou parceria com distribuidores de São Paulo para escoamento da produção dos polos nordestinos, beneficiando cerca de 800 produtores. A iniciativa integra produtores de mel, artesanato e pesca artesanal, criando uma cadeia logística eficiente para levar os produtos regionais ao maior mercado consumidor do país.\n\nA parceria prevê contratos de fornecimento por 12 meses, garantindo preço mínimo e segurança para os produtores. Serão realizadas feiras de exposição trimestrais em São Paulo para divulgação dos produtos.",
    autor_nome: "Coordenação ROTAS", publicada: true, destaque: false, created_at: "2024-11-05",
  },
  {
    id: 3, titulo: "Capacitação técnica em apicultura beneficia 150 apicultores no Piauí",
    conteudo: "Curso de boas práticas apícolas realizado em parceria com o SEBRAE beneficiou 150 apicultores do Polo Apícola do Piauí durante o mês de outubro. O curso abordou temas como manejo sustentável das colmeias, controle de pragas e doenças, e técnicas de extração e beneficiamento do mel.\n\nOs participantes receberam certificação e material didático. Uma segunda turma já está sendo organizada para janeiro de 2025.",
    autor_nome: "Dr. João Silva", polo_id: 6, publicada: true, destaque: false, created_at: "2024-10-28",
  },
  {
    id: 4, titulo: "Rota Cacaueira do Sul da Bahia recebe prêmio internacional",
    conteudo: "O chocolate fino produzido pelos fazendeiros do Polo Cacaueiro de Ilhéus foi premiado no International Chocolate Awards 2024, na categoria 'Melhor Chocolate de Origem'. A conquista coloca o cacau baiano no mapa mundial do chocolate premium e abre portas para exportação.\n\nO reconhecimento é resultado de anos de investimento em fermentação e secagem controladas, além do trabalho de extensão rural realizado pelo polo junto às famílias produtoras.",
    autor_nome: "Equipe MDW", polo_id: 5, publicada: true, destaque: true, created_at: "2024-10-15",
  },
];

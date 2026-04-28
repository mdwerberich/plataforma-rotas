-- Fix: descrições de rotas corrompidas durante migração (entidades HTML não decodificadas)
-- Execute no Supabase SQL Editor

UPDATE public.rotas SET descricao = 'O Açaí é um fruto originário da Amazônia e que, nas últimas décadas, se popularizou no País e ganhou mercados m' WHERE id = 1;
UPDATE public.rotas SET descricao = 'A Missão da Rota é estimular o desenvolvimento econômico, social e sustentável das regiões a partir da estruturação da cadeia produtiva de fitomedicamentos' WHERE id = 2;
UPDATE public.rotas SET descricao = 'A cadeia produtiva do cacau e chocolate é estratégica para o desenvolvimento regional pelo grande número de ocupações e postos de trabalho gerados pelo setor, especialmente para a agricultura familiar e extrativistas' WHERE id = 3;
UPDATE public.rotas SET descricao = 'A Rota da TIC é uma estratégia de desenvolvimento regional, urbano e setorial, que tem como propósito apoiar a estruturação de uma rede de polos de tecnologias da informação' WHERE id = 9;

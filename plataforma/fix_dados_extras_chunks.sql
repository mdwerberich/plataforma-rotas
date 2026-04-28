-- Dados extras encontrados em migration_chunk_polos e migration_chunk_atores
-- que nao estavam em migration_data.sql

begin;

-- POLOS EXTRAS
INSERT INTO public.polos (id, nome, id_rota, id_regiao, id_sede_municipio, qt_associacoes, qt_produtores, qt_familias, vl_estimativa_producao, sn_prioritario, ativo, codigo) VALUES (7, 'Polo do Mel de Jandaíra', 12, 2, 20127, 0, 0, 0, 0, true, true, '002') ON CONFLICT (id) DO UPDATE SET nome=EXCLUDED.nome;
INSERT INTO public.polos (id, nome, id_rota, id_regiao, id_sede_municipio, qt_associacoes, qt_produtores, qt_familias, vl_estimativa_producao, sn_prioritario, ativo, codigo) VALUES (8, 'Polo do Mel do Pampa Gaúcho', 12, 5, 20159, 0, 0, 0, 0, true, true, '003') ON CONFLICT (id) DO UPDATE SET nome=EXCLUDED.nome;
INSERT INTO public.polos (id, nome, id_rota, id_regiao, id_sede_municipio, qt_associacoes, qt_produtores, qt_familias, vl_estimativa_producao, sn_prioritario, ativo, codigo) VALUES (10, 'Polo do Mel do Semiárido Piauiense', 12, 2, 14367, 0, 0, 0, 0, true, true, '006') ON CONFLICT (id) DO UPDATE SET nome=EXCLUDED.nome;
INSERT INTO public.polos (id, nome, id_rota, id_regiao, id_sede_municipio, qt_associacoes, qt_produtores, qt_familias, vl_estimativa_producao, sn_prioritario, ativo, codigo) VALUES (11, 'Polo do Mel do Crateús Inhamuns', 12, 2, 11623, 0, 0, 0, 0, true, true, '005') ON CONFLICT (id) DO UPDATE SET nome=EXCLUDED.nome;
INSERT INTO public.polos (id, nome, id_rota, id_regiao, id_sede_municipio, qt_associacoes, qt_produtores, qt_familias, vl_estimativa_producao, sn_prioritario, ativo, codigo) VALUES (15, 'Polo Chapada do Jacaré', 4, 2, 11331, 0, 0, 0, 0, false, true, '001') ON CONFLICT (id) DO UPDATE SET nome=EXCLUDED.nome;
INSERT INTO public.polos (id, nome, id_rota, id_regiao, id_sede_municipio, qt_associacoes, qt_produtores, qt_familias, vl_estimativa_producao, sn_prioritario, ativo, codigo) VALUES (16, 'Polo Bacia do Jacuípe', 4, 2, 11459, 0, 0, 0, 0, true, true, '002') ON CONFLICT (id) DO UPDATE SET nome=EXCLUDED.nome;
INSERT INTO public.polos (id, nome, id_rota, id_regiao, id_sede_municipio, qt_associacoes, qt_produtores, qt_familias, vl_estimativa_producao, sn_prioritario, ativo, codigo) VALUES (18, 'Polo Rio das Contas', 4, 2, 11403, 0, 0, 0, 0, true, true, '004') ON CONFLICT (id) DO UPDATE SET nome=EXCLUDED.nome;
INSERT INTO public.polos (id, nome, id_rota, id_regiao, id_sede_municipio, qt_associacoes, qt_produtores, qt_familias, vl_estimativa_producao, sn_prioritario, ativo, codigo) VALUES (21, 'Polo Vale do Mucuri', 4, 4, 13290, 0, 0, 0, 0, false, true, '007') ON CONFLICT (id) DO UPDATE SET nome=EXCLUDED.nome;
INSERT INTO public.polos (id, nome, id_rota, id_regiao, id_sede_municipio, qt_associacoes, qt_produtores, qt_familias, vl_estimativa_producao, sn_prioritario, ativo, codigo) VALUES (23, 'Polo Sertão do São Francisco', 4, 2, 14164, 0, 0, 0, 0, true, true, '009') ON CONFLICT (id) DO UPDATE SET nome=EXCLUDED.nome;
INSERT INTO public.polos (id, nome, id_rota, id_regiao, id_sede_municipio, qt_associacoes, qt_produtores, qt_familias, vl_estimativa_producao, sn_prioritario, ativo, codigo) VALUES (24, 'Polo Itaparica', 4, 2, 20090, 0, 0, 0, 0, true, true, '010') ON CONFLICT (id) DO UPDATE SET nome=EXCLUDED.nome;
INSERT INTO public.polos (id, nome, id_rota, id_regiao, id_sede_municipio, qt_associacoes, qt_produtores, qt_familias, vl_estimativa_producao, sn_prioritario, ativo, codigo) VALUES (27, 'Polo Fronteira Oeste – Pampa Gaúcho', 4, 5, 14689, 0, 0, 0, 0, true, true, '013') ON CONFLICT (id) DO UPDATE SET nome=EXCLUDED.nome;
INSERT INTO public.polos (id, nome, id_rota, id_regiao, id_sede_municipio, qt_associacoes, qt_produtores, qt_familias, vl_estimativa_producao, sn_prioritario, ativo, codigo) VALUES (38, 'Cerrado Circular', 5, 1, 11157, 0, 0, 0, 0, true, true, '001') ON CONFLICT (id) DO UPDATE SET nome=EXCLUDED.nome;
INSERT INTO public.polos (id, nome, id_rota, id_regiao, id_sede_municipio, qt_associacoes, qt_produtores, qt_familias, vl_estimativa_producao, sn_prioritario, ativo, codigo) VALUES (40, 'Mangue Digital', 9, 2, 14168, 0, 0, 0, 0, true, true, '001') ON CONFLICT (id) DO UPDATE SET nome=EXCLUDED.nome;
INSERT INTO public.polos (id, nome, id_rota, id_regiao, id_sede_municipio, qt_associacoes, qt_produtores, qt_familias, vl_estimativa_producao, sn_prioritario, ativo, codigo) VALUES (41, 'Paraíba Digital', 9, 2, 13569, 0, 0, 0, 0, true, true, '002') ON CONFLICT (id) DO UPDATE SET nome=EXCLUDED.nome;
INSERT INTO public.polos (id, nome, id_rota, id_regiao, id_sede_municipio, qt_associacoes, qt_produtores, qt_familias, vl_estimativa_producao, sn_prioritario, ativo, codigo) VALUES (42, 'Cerrado Digital', 9, 1, 11157, 0, 0, 0, 0, true, true, '003') ON CONFLICT (id) DO UPDATE SET nome=EXCLUDED.nome;
INSERT INTO public.polos (id, nome, id_rota, id_regiao, id_sede_municipio, qt_associacoes, qt_produtores, qt_familias, vl_estimativa_producao, sn_prioritario, ativo, codigo) VALUES (44, 'Sertão Digital', 9, 2, 14164, 0, 0, 0, 0, false, true, '005') ON CONFLICT (id) DO UPDATE SET nome=EXCLUDED.nome;
INSERT INTO public.polos (id, nome, id_rota, id_regiao, id_sede_municipio, qt_associacoes, qt_produtores, qt_familias, vl_estimativa_producao, sn_prioritario, ativo, codigo) VALUES (53, 'Polo do Mel do Semiárido Baiano', 12, 2, 11331, 0, 0, 0, 0, false, true, '07') ON CONFLICT (id) DO UPDATE SET nome=EXCLUDED.nome;
INSERT INTO public.polos (id, nome, id_rota, id_regiao, id_sede_municipio, qt_associacoes, qt_produtores, qt_familias, vl_estimativa_producao, sn_prioritario, ativo, codigo) VALUES (55, 'Polo do Mel do Caparaó e Sul Capixaba', 12, 4, 11772, 0, 0, 0, 0, false, true, '008') ON CONFLICT (id) DO UPDATE SET nome=EXCLUDED.nome;
INSERT INTO public.polos (id, nome, id_rota, id_regiao, id_sede_municipio, qt_associacoes, qt_produtores, qt_familias, vl_estimativa_producao, sn_prioritario, ativo, codigo) VALUES (65, 'Polo de Fruticultura do Vale São Patrício', 6, 1, 11959, 0, 0, 1000, 5000, false, true, '004') ON CONFLICT (id) DO UPDATE SET nome=EXCLUDED.nome;
SELECT setval('public.polos_id_seq', 65, true);

-- ATORES EXTRAS
INSERT INTO public.atores (id, nome, tipo, cpf_cnpj, razao_social, ativo) VALUES (1652, 'Ator 1652', 2, '01052351484', NULL, true) ON CONFLICT (id) DO UPDATE SET nome=EXCLUDED.nome;
SELECT setval('public.atores_id_seq', 1652, true);

commit;

-- =============================================================================
-- Corrige RPCs para usar id_sede_municipio ao invés de polo_municipio (tabela vazia)
-- UF calculada pelos 2 primeiros dígitos do cd_ibge (sem depender da tabela estados)
-- renda_media_pop: média ponderada pela população
-- =============================================================================

create or replace function public.get_dashboard_stats()
returns json language plpgsql security definer set search_path = public as $$
declare result json;
begin
  select json_build_object(
    'total_rotas', (select count(*) from rotas where ativo = true),
    'total_polos', (select count(*) from polos where ativo = true),

    'total_ufs', (
      select count(distinct substring(m.cd_ibge, 1, 2))
      from municipios m
      where m.id in (
        select id_sede_municipio from polos
        where ativo = true and id_sede_municipio is not null
      )
      and m.cd_ibge is not null
    ),

    'total_municipios', (
      select count(distinct id_sede_municipio) from polos
      where ativo = true and id_sede_municipio is not null
    ),

    'total_populacao', (
      select coalesce(sum(m.populacao), 0)
      from municipios m
      where m.id in (
        select id_sede_municipio from polos
        where ativo = true and id_sede_municipio is not null
      )
    ),

    'total_familias', (
      select coalesce(sum(m.num_familias), 0)
      from municipios m
      where m.id in (
        select id_sede_municipio from polos
        where ativo = true and id_sede_municipio is not null
      )
    ),

    'renda_media_pop', (
      select coalesce(
        sum(m.renda_media_pop * coalesce(m.populacao, 0)) /
        nullif(sum(coalesce(m.populacao, 0)), 0),
        0
      )
      from municipios m
      where m.id in (
        select id_sede_municipio from polos
        where ativo = true and id_sede_municipio is not null
      )
      and m.renda_media_pop is not null and m.populacao > 0
    ),

    'total_atores',  (select count(*) from atores where ativo = true),
    'total_membros', (select coalesce(sum(num_membros), 0) from atores where ativo = true),
    'renda_media_atores', (
      select coalesce(avg(renda_media), 0) from atores
      where ativo = true and renda_media is not null
    ),

    'total_volume_producao', (select coalesce(sum(volume), 0) from producao),
    'total_valor_producao',  (select coalesce(sum(valor),  0) from producao),
    'total_itens_producao',  (select count(distinct id_produto) from producao)
  ) into result;
  return result;
end;
$$;

-- ---------------------------------------------------------------------------

create or replace function public.get_polo_stats(polo_id int)
returns json language plpgsql security definer set search_path = public as $$
declare
  result      json;
  sede_mun_id int;
begin
  select id_sede_municipio into sede_mun_id from polos where id = polo_id;

  select json_build_object(
    'total_municipios', case when sede_mun_id is not null then 1 else 0 end,

    'total_populacao', (
      select coalesce(populacao, 0) from municipios where id = sede_mun_id
    ),
    'total_familias', (
      select coalesce(num_familias, 0) from municipios where id = sede_mun_id
    ),

    'total_membros', (
      select coalesce(sum(a.num_membros), 0) from atores a
      join ator_polo ap on ap.id_ator = a.id
      where ap.id_polo = polo_id and a.ativo = true
    ),
    'total_volume', (
      select coalesce(sum(pr.volume), 0) from producao pr
      join ator_polo ap on ap.id_ator = pr.id_ator where ap.id_polo = polo_id
    ),
    'total_valor', (
      select coalesce(sum(pr.valor), 0) from producao pr
      join ator_polo ap on ap.id_ator = pr.id_ator where ap.id_polo = polo_id
    ),
    'total_itens', (
      select count(distinct pr.id_produto) from producao pr
      join ator_polo ap on ap.id_ator = pr.id_ator where ap.id_polo = polo_id
    )
  ) into result;
  return result;
end;
$$;

-- ---------------------------------------------------------------------------

create or replace function public.get_rota_stats(rota_id int)
returns json language plpgsql security definer set search_path = public as $$
declare result json;
begin
  select json_build_object(
    'total_ufs', (
      select count(distinct substring(m.cd_ibge, 1, 2))
      from municipios m
      join polos p on p.id_sede_municipio = m.id
      where p.id_rota = rota_id and p.ativo = true and m.cd_ibge is not null
    ),

    'total_municipios', (
      select count(distinct p.id_sede_municipio) from polos p
      where p.id_rota = rota_id and p.ativo = true and p.id_sede_municipio is not null
    ),

    'total_populacao', (
      select coalesce(sum(m.populacao), 0)
      from municipios m
      join polos p on p.id_sede_municipio = m.id
      where p.id_rota = rota_id and p.ativo = true
    ),

    'total_familias', (
      select coalesce(sum(m.num_familias), 0)
      from municipios m
      join polos p on p.id_sede_municipio = m.id
      where p.id_rota = rota_id and p.ativo = true
    ),

    'total_atores', (
      select count(distinct a.id) from atores a
      join ator_polo ap on ap.id_ator = a.id
      join polos p on p.id = ap.id_polo
      where p.id_rota = rota_id and a.ativo = true
    ),

    'total_membros', (
      select coalesce(sum(a.num_membros), 0) from atores a
      join ator_polo ap on ap.id_ator = a.id
      join polos p on p.id = ap.id_polo
      where p.id_rota = rota_id and a.ativo = true
    ),

    'total_volume', (
      select coalesce(sum(pr.volume), 0) from producao pr
      join ator_polo ap on ap.id_ator = pr.id_ator
      join polos p on p.id = ap.id_polo where p.id_rota = rota_id
    ),
    'total_valor', (
      select coalesce(sum(pr.valor), 0) from producao pr
      join ator_polo ap on ap.id_ator = pr.id_ator
      join polos p on p.id = ap.id_polo where p.id_rota = rota_id
    ),
    'total_itens', (
      select count(distinct pr.id_produto) from producao pr
      join ator_polo ap on ap.id_ator = pr.id_ator
      join polos p on p.id = ap.id_polo where p.id_rota = rota_id
    )
  ) into result;
  return result;
end;
$$;

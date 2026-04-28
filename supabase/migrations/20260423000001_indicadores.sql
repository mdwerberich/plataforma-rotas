-- =============================================================================
-- Indicadores territoriais, de atores e de produção
-- =============================================================================

-- Campos demográficos nos municípios
alter table public.municipios
  add column if not exists populacao       integer,
  add column if not exists num_familias    integer,
  add column if not exists renda_media_pop numeric(12,2);

-- Campos de membros e renda nos atores
alter table public.atores
  add column if not exists num_membros  integer,
  add column if not exists renda_media  numeric(12,2);

-- Tabela de produção
create table if not exists public.producao (
  id             serial primary key,
  id_ator        int not null references public.atores(id) on delete cascade,
  id_produto     int references public.produtos(id),
  volume         numeric(15,3),
  unidade_volume text,
  valor          numeric(15,2),
  periodo        date,
  created_at     timestamptz not null default now()
);

create index if not exists producao_id_ator_idx    on public.producao(id_ator);
create index if not exists producao_id_produto_idx on public.producao(id_produto);
create index if not exists producao_periodo_idx    on public.producao(periodo);

alter table public.producao enable row level security;
drop policy if exists "autenticado pode ler"   on public.producao;
drop policy if exists "autenticado pode criar" on public.producao;
create policy "autenticado pode ler"   on public.producao for select using (auth.role() = 'authenticated');
create policy "autenticado pode criar" on public.producao for insert with check (auth.role() = 'authenticated');

-- RPC: stats globais para o dashboard
create or replace function public.get_dashboard_stats()
returns json language plpgsql security definer set search_path = public as $$
declare result json;
begin
  select json_build_object(
    'total_rotas',          (select count(*) from rotas where ativo = true),
    'total_polos',          (select count(*) from polos where ativo = true),
    'total_ufs', (
      select count(distinct e.id) from estados e
      join municipios m  on m.id_estado   = e.id
      join polo_municipio pm on pm.id_municipio = m.id
      join polos p       on p.id          = pm.id_polo
      where p.ativo = true
    ),
    'total_municipios', (
      select count(distinct m.id) from municipios m
      join polo_municipio pm on pm.id_municipio = m.id
      join polos p on p.id = pm.id_polo where p.ativo = true
    ),
    'total_populacao', (
      select coalesce(sum(m.populacao), 0) from municipios m
      join polo_municipio pm on pm.id_municipio = m.id
      join polos p on p.id = pm.id_polo where p.ativo = true
    ),
    'total_familias', (
      select coalesce(sum(m.num_familias), 0) from municipios m
      join polo_municipio pm on pm.id_municipio = m.id
      join polos p on p.id = pm.id_polo where p.ativo = true
    ),
    'renda_media_pop', (
      select coalesce(avg(m.renda_media_pop), 0) from municipios m
      join polo_municipio pm on pm.id_municipio = m.id
      join polos p on p.id = pm.id_polo
      where p.ativo = true and m.renda_media_pop is not null
    ),
    'total_atores',   (select count(*) from atores where ativo = true),
    'total_membros',  (select coalesce(sum(num_membros), 0) from atores where ativo = true),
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

-- RPC: stats de um polo específico
create or replace function public.get_polo_stats(polo_id int)
returns json language plpgsql security definer set search_path = public as $$
declare result json;
begin
  select json_build_object(
    'total_municipios', (
      select count(distinct id_municipio) from polo_municipio where id_polo = polo_id
    ),
    'total_populacao', (
      select coalesce(sum(m.populacao), 0) from municipios m
      join polo_municipio pm on pm.id_municipio = m.id where pm.id_polo = polo_id
    ),
    'total_familias', (
      select coalesce(sum(m.num_familias), 0) from municipios m
      join polo_municipio pm on pm.id_municipio = m.id where pm.id_polo = polo_id
    ),
    'total_membros', (
      select coalesce(sum(a.num_membros), 0) from atores a
      join ator_polo ap on ap.id_ator = a.id where ap.id_polo = polo_id and a.ativo = true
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

-- RPC: stats de uma rota específica
create or replace function public.get_rota_stats(rota_id int)
returns json language plpgsql security definer set search_path = public as $$
declare result json;
begin
  select json_build_object(
    'total_ufs', (
      select count(distinct e.id) from estados e
      join municipios m  on m.id_estado   = e.id
      join polo_municipio pm on pm.id_municipio = m.id
      join polos p on p.id = pm.id_polo
      where p.id_rota = rota_id and p.ativo = true
    ),
    'total_municipios', (
      select count(distinct m.id) from municipios m
      join polo_municipio pm on pm.id_municipio = m.id
      join polos p on p.id = pm.id_polo
      where p.id_rota = rota_id and p.ativo = true
    ),
    'total_populacao', (
      select coalesce(sum(m.populacao), 0) from municipios m
      join polo_municipio pm on pm.id_municipio = m.id
      join polos p on p.id = pm.id_polo
      where p.id_rota = rota_id and p.ativo = true
    ),
    'total_familias', (
      select coalesce(sum(m.num_familias), 0) from municipios m
      join polo_municipio pm on pm.id_municipio = m.id
      join polos p on p.id = pm.id_polo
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

-- ============================================================
-- ROTAS Platform — Supabase Schema
-- Run this in Supabase SQL Editor (Project > SQL Editor)
-- ============================================================

-- ── Profiles (extends auth.users) ───────────────────────────
create table if not exists public.profiles (
  id         uuid primary key references auth.users(id) on delete cascade,
  nome       text not null,
  "role"     text not null default 'publico'
               check ("role" in ('admin_mdr','coordenador','comite_gestor','produtor','publico')),
  cpf        text,
  telefone   text,
  ativo      boolean not null default true,
  created_at timestamptz not null default now()
);

-- ── Helper: role do usuário logado ──────────────────────────
create or replace function public.current_user_role()
returns text language plpgsql security definer set search_path = public as $$
declare
  v_role text;
begin
  select "role" into v_role from public.profiles where id = auth.uid();
  return v_role;
end;
$$;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, nome, role)
  values (new.id, coalesce(new.raw_user_meta_data->>'nome', new.email), 'publico');
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ── Regiões ──────────────────────────────────────────────────
create table if not exists public.regioes (
  id         serial primary key,
  nome       text not null,
  descricao  text,
  created_at timestamptz not null default now()
);

-- ── Estados ──────────────────────────────────────────────────
create table if not exists public.estados (
  id         serial primary key,
  nome       text not null,
  sigla      char(2) not null unique,
  created_at timestamptz not null default now()
);

-- ── Municípios ───────────────────────────────────────────────
create table if not exists public.municipios (
  id         serial primary key,
  nome       text not null,
  id_estado  int references public.estados(id),
  cd_ibge    text,
  cep        text,
  created_at timestamptz not null default now()
);

create index if not exists municipios_cd_ibge_idx on public.municipios(cd_ibge);
create index if not exists municipios_id_estado_idx on public.municipios(id_estado);

-- ── Regiao-Estado (junction) ─────────────────────────────────
create table if not exists public.regiao_estado (
  id         serial primary key,
  id_regiao  int not null references public.regioes(id) on delete cascade,
  id_estado  int not null references public.estados(id) on delete cascade,
  unique (id_regiao, id_estado)
);

-- ── Rotas ────────────────────────────────────────────────────
create table if not exists public.rotas (
  id         serial primary key,
  nome       text not null,
  descricao  text,
  ativo      boolean not null default true,
  created_at timestamptz not null default now()
);

-- ── Eixos ────────────────────────────────────────────────────
create table if not exists public.eixos (
  id         serial primary key,
  nome       text not null,
  descricao  text,
  created_at timestamptz not null default now()
);

-- ── Tipos de Ator ────────────────────────────────────────────
create table if not exists public.ator_tipos (
  id         serial primary key,
  nome       text not null,
  descricao  text,
  created_at timestamptz not null default now()
);

-- ── Polos ────────────────────────────────────────────────────
create table if not exists public.polos (
  id                      serial primary key,
  nome                    text not null,
  codigo                  text,
  descricao               text,
  id_rota                 int references public.rotas(id),
  id_regiao               int references public.regioes(id),
  id_sede_municipio       int references public.municipios(id),
  qt_associacoes          int default 0,
  qt_produtores           int default 0,
  qt_familias             int default 0,
  vl_estimativa_producao  numeric(15,2) default 0,
  sn_prioritario          boolean default false,
  dt_fundacao             date,
  score                   smallint check (score between 0 and 3),
  ativo                   boolean not null default true,
  created_at              timestamptz not null default now()
);

create index if not exists polos_id_rota_idx on public.polos(id_rota);

-- ── Polo-Municipio (junction) ────────────────────────────────
create table if not exists public.polo_municipio (
  id           serial primary key,
  id_polo      int not null references public.polos(id) on delete cascade,
  id_municipio int not null references public.municipios(id) on delete cascade,
  unique (id_polo, id_municipio)
);

create index if not exists polo_municipio_id_polo_idx on public.polo_municipio(id_polo);

-- ── Atores ───────────────────────────────────────────────────
create table if not exists public.atores (
  id           serial primary key,
  nome         text not null,
  tipo         int references public.ator_tipos(id),
  cpf_cnpj     text,
  razao_social text,
  email        text,
  telefone     text,
  ativo        boolean not null default true,
  created_at   timestamptz not null default now()
);

-- ── Ator-Polo (junction) ─────────────────────────────────────
create table if not exists public.ator_polo (
  id_ator  int not null references public.atores(id) on delete cascade,
  id_polo  int not null references public.polos(id) on delete cascade,
  obs      text,
  primary key (id_ator, id_polo)
);

create index if not exists ator_polo_id_polo_idx on public.ator_polo(id_polo);
create index if not exists ator_polo_id_ator_idx on public.ator_polo(id_ator);

-- ── Produtos ─────────────────────────────────────────────────
create table if not exists public.produtos (
  id         serial primary key,
  nome       text not null,
  descricao  text,
  ativo      boolean not null default true,
  created_at timestamptz not null default now()
);

-- ── Ator-Produtos (junction) ─────────────────────────────────
create table if not exists public.ator_produtos (
  id         serial primary key,
  id_ator    int not null references public.atores(id) on delete cascade,
  id_produto int not null references public.produtos(id) on delete cascade,
  unique (id_ator, id_produto)
);

-- ── Ator-Produto Contatos ────────────────────────────────────
create table if not exists public.ator_produto_contatos (
  id         serial primary key,
  id_ator_produto int not null references public.ator_produtos(id) on delete cascade,
  tipo       text,
  valor      text,
  created_at timestamptz not null default now()
);

-- ── Projetos ─────────────────────────────────────────────────
create table if not exists public.projetos (
  id             serial primary key,
  nome           text not null,
  codigo         text,
  objetivo       text,
  justificativa  text,
  beneficiarios  text,
  status         text not null default 'planejamento'
                   check (status in ('planejamento','em_execucao','concluido','suspenso','cancelado')),
  id_rota        int references public.rotas(id),
  id_polo        int references public.polos(id),
  id_eixo        int references public.eixos(id),
  vl_previsto    numeric(15,2),
  vl_executado   numeric(15,2),
  periodo_inicio timestamptz,
  periodo_fim    timestamptz,
  created_at     timestamptz not null default now()
);

create index if not exists projetos_id_rota_idx on public.projetos(id_rota);
create index if not exists projetos_status_idx  on public.projetos(status);

-- ── Projeto Documentos ───────────────────────────────────────
create table if not exists public.projeto_documentos (
  id         serial primary key,
  id_projeto int not null references public.projetos(id) on delete cascade,
  nome       text not null,
  url        text,
  tipo       text,
  created_at timestamptz not null default now()
);

-- ── Rota-Polo Documentos ─────────────────────────────────────
create table if not exists public.rota_polo_documentos (
  id         serial primary key,
  id_polo    int references public.polos(id) on delete cascade,
  id_rota    int references public.rotas(id) on delete cascade,
  nome       text not null,
  url        text,
  tipo       text,
  created_at timestamptz not null default now()
);

-- ── Stakeholders ─────────────────────────────────────────────
create table if not exists public.stakeholders (
  id         serial primary key,
  nome       text not null,
  tipo       text,
  contato    text,
  created_at timestamptz not null default now()
);

-- ── Reuniões ─────────────────────────────────────────────────
create table if not exists public.reunioes (
  id         serial primary key,
  titulo     text not null,
  descricao  text,
  data       timestamptz,
  local      text,
  id_polo    int references public.polos(id),
  id_projeto int references public.projetos(id),
  created_at timestamptz not null default now()
);

-- ── Reunião Participantes ────────────────────────────────────
create table if not exists public.reuniao_participantes (
  id         serial primary key,
  id_reuniao int not null references public.reunioes(id) on delete cascade,
  id_ator    int references public.atores(id),
  nome       text,
  created_at timestamptz not null default now()
);

-- ── Monitoramentos ───────────────────────────────────────────
create table if not exists public.monitoramentos (
  id         serial primary key,
  id_polo    int references public.polos(id),
  id_projeto int references public.projetos(id),
  descricao  text,
  data       timestamptz,
  created_at timestamptz not null default now()
);

-- ── Atividades Produtivas ────────────────────────────────────
create table if not exists public.atividades_produtivas (
  id         serial primary key,
  nome       text not null,
  descricao  text,
  created_at timestamptz not null default now()
);

-- ── Atividade Produtiva Itens ────────────────────────────────
create table if not exists public.atividade_produtiva_itens (
  id                    serial primary key,
  id_atividade_produtiva int not null references public.atividades_produtivas(id) on delete cascade,
  nome                  text not null,
  created_at            timestamptz not null default now()
);

-- ── Atendimentos ─────────────────────────────────────────────
create table if not exists public.atendimentos (
  id             serial primary key,
  descricao      text not null,
  tipo           text,
  classificacao  text,
  status         text not null default 'aberto'
                   check (status in ('aberto','em_atendimento','encerrado')),
  id_solicitante int references public.atores(id),
  id_polo        int references public.polos(id),
  id_projeto     int references public.projetos(id),
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create index if not exists atendimentos_status_idx on public.atendimentos(status);

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end;
$$;

drop trigger if exists atendimentos_updated_at on public.atendimentos;
create trigger atendimentos_updated_at
  before update on public.atendimentos
  for each row execute function public.set_updated_at();

-- ── Atendimento Respostas ────────────────────────────────────
create table if not exists public.atendimento_respostas (
  id             serial primary key,
  id_atendimento int not null references public.atendimentos(id) on delete cascade,
  resposta       text not null,
  id_autor       uuid references auth.users(id),
  created_at     timestamptz not null default now()
);

-- ── Publicações ──────────────────────────────────────────────
create table if not exists public.publicacoes (
  id           serial primary key,
  titulo       text not null,
  conteudo     text not null,
  tipo         text not null default 'noticia',
  autor        text,
  imagem_url   text,
  published_at timestamptz,
  created_at   timestamptz not null default now()
);

create index if not exists publicacoes_published_at_idx on public.publicacoes(published_at desc);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

alter table public.profiles              enable row level security;
alter table public.regioes               enable row level security;
alter table public.estados               enable row level security;
alter table public.municipios            enable row level security;
alter table public.regiao_estado         enable row level security;
alter table public.rotas                 enable row level security;
alter table public.eixos                 enable row level security;
alter table public.ator_tipos            enable row level security;
alter table public.polos                 enable row level security;
alter table public.polo_municipio        enable row level security;
alter table public.atores                enable row level security;
alter table public.ator_polo             enable row level security;
alter table public.produtos              enable row level security;
alter table public.ator_produtos         enable row level security;
alter table public.ator_produto_contatos enable row level security;
alter table public.projetos              enable row level security;
alter table public.projeto_documentos    enable row level security;
alter table public.rota_polo_documentos  enable row level security;
alter table public.stakeholders          enable row level security;
alter table public.reunioes              enable row level security;
alter table public.reuniao_participantes enable row level security;
alter table public.monitoramentos        enable row level security;
alter table public.atividades_produtivas enable row level security;
alter table public.atividade_produtiva_itens enable row level security;
alter table public.atendimentos          enable row level security;
alter table public.atendimento_respostas enable row level security;
alter table public.publicacoes           enable row level security;

-- Profiles: cada usuário vê/edita só o próprio
drop policy if exists "profiles_select" on public.profiles;
drop policy if exists "profiles_update" on public.profiles;
create policy "profiles_select" on public.profiles for select to authenticated
  using (auth.uid() = id);
create policy "profiles_update" on public.profiles for update to authenticated
  using (auth.uid() = id);

-- Leitura autenticada para tabelas de referência e conteúdo
do $$
declare
  t text;
begin
  foreach t in array array[
    'regioes','estados','municipios','regiao_estado',
    'rotas','eixos','ator_tipos','polos','polo_municipio',
    'atores','ator_polo','produtos','ator_produtos',
    'projetos','publicacoes','stakeholders'
  ] loop
    execute format('drop policy if exists "%s_select" on public.%s', t, t);
    execute format('drop policy if exists "%s_write" on public.%s', t, t);
    execute format(
      'create policy "%s_select" on public.%s for select to authenticated using (true)',
      t, t
    );
    execute format(
      'create policy "%s_write" on public.%s for all to authenticated using (current_user_role() in (''admin_mdr'',''coordenador'',''comite_gestor''))',
      t, t
    );
  end loop;
end;
$$;

-- Atendimentos
drop policy if exists "atendimentos_select" on public.atendimentos;
drop policy if exists "atendimentos_insert" on public.atendimentos;
drop policy if exists "atendimentos_update" on public.atendimentos;
create policy "atendimentos_select" on public.atendimentos for select to authenticated using (true);
create policy "atendimentos_insert" on public.atendimentos for insert to authenticated
  with check (true);
create policy "atendimentos_update" on public.atendimentos for update to authenticated
  using (current_user_role() in ('admin_mdr','coordenador','comite_gestor'));

drop policy if exists "atendimento_respostas_select" on public.atendimento_respostas;
drop policy if exists "atendimento_respostas_insert" on public.atendimento_respostas;
create policy "atendimento_respostas_select" on public.atendimento_respostas for select to authenticated using (true);
create policy "atendimento_respostas_insert" on public.atendimento_respostas for insert to authenticated
  with check (current_user_role() in ('admin_mdr','coordenador','comite_gestor'));

-- ============================================================
-- STORAGE BUCKET para uploads
-- ============================================================
insert into storage.buckets (id, name, public)
values ('documentos', 'documentos', false)
on conflict (id) do nothing;

drop policy if exists "documentos_select" on storage.objects;
drop policy if exists "documentos_insert" on storage.objects;
drop policy if exists "documentos_delete" on storage.objects;
create policy "documentos_select" on storage.objects for select to authenticated
  using (bucket_id = 'documentos');
create policy "documentos_insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'documentos' and current_user_role() in ('admin_mdr','coordenador','comite_gestor'));
create policy "documentos_delete" on storage.objects for delete to authenticated
  using (bucket_id = 'documentos' and current_user_role() in ('admin_mdr','coordenador'));

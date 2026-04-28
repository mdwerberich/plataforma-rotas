-- =============================================================================
-- ROTAS — Schema inicial
-- Reconstruído a partir dos types TypeScript e queries Supabase do app mobile
-- =============================================================================

-- ---------------------------------------------------------------------------
-- PROFILES (linked to auth.users)
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id         uuid primary key references auth.users(id) on delete cascade,
  nome       text not null,
  role       text not null default 'publico',
  cpf        text,
  telefone   text,
  ativo      boolean not null default true,
  created_at timestamptz not null default now()
);

-- Cria profile automaticamente ao criar usuário no auth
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

-- ---------------------------------------------------------------------------
-- REGIÕES
-- ---------------------------------------------------------------------------
create table if not exists public.regioes (
  id         serial primary key,
  nome       text not null,
  sigla      text,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- ESTADOS
-- ---------------------------------------------------------------------------
create table if not exists public.estados (
  id         serial primary key,
  nome       text not null,
  sigla      char(2) not null unique,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- MUNICÍPIOS
-- ---------------------------------------------------------------------------
create table if not exists public.municipios (
  id         serial primary key,
  nome       text not null,
  cd_ibge    text,
  estado_id  int references public.estados(id),
  created_at timestamptz not null default now()
);

create index if not exists municipios_cd_ibge_idx on public.municipios(cd_ibge);

-- ---------------------------------------------------------------------------
-- ROTAS
-- ---------------------------------------------------------------------------
create table if not exists public.rotas (
  id         serial primary key,
  nome       text not null,
  descricao  text,
  regiao_id  int references public.regioes(id),
  ativo      boolean not null default true,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- EIXOS (temas/eixos temáticos de projetos)
-- ---------------------------------------------------------------------------
create table if not exists public.eixos (
  id         serial primary key,
  nome       text not null,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- POLOS
-- ---------------------------------------------------------------------------
create table if not exists public.polos (
  id                serial primary key,
  nome              text not null,
  codigo            text,
  descricao         text,
  id_rota           int references public.rotas(id),
  id_sede_municipio int references public.municipios(id),
  id_regiao         int references public.regioes(id),
  latitude          numeric(10, 6),
  longitude         numeric(10, 6),
  dt_fundacao       date,
  score             smallint check (score between 0 and 3),
  ativo             boolean not null default true,
  created_at        timestamptz not null default now()
);

create index if not exists polos_id_rota_idx on public.polos(id_rota);

-- ---------------------------------------------------------------------------
-- TIPOS DE ATOR
-- ---------------------------------------------------------------------------
create table if not exists public.ator_tipos (
  id         serial primary key,
  nome       text not null,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- ATORES
-- ---------------------------------------------------------------------------
create table if not exists public.atores (
  id          serial primary key,
  nome        text not null,
  razao_social text,
  tipo        int references public.ator_tipos(id),
  cpf_cnpj    text,
  email       text,
  telefone    text,
  ativo       boolean not null default true,
  created_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- JUNCTIONS
-- ---------------------------------------------------------------------------
create table if not exists public.ator_polo (
  id       serial primary key,
  id_ator  int not null references public.atores(id) on delete cascade,
  id_polo  int not null references public.polos(id) on delete cascade,
  unique (id_ator, id_polo)
);

create index if not exists ator_polo_id_polo_idx on public.ator_polo(id_polo);
create index if not exists ator_polo_id_ator_idx on public.ator_polo(id_ator);

create table if not exists public.polo_municipio (
  id           serial primary key,
  id_polo      int not null references public.polos(id) on delete cascade,
  id_municipio int not null references public.municipios(id) on delete cascade,
  unique (id_polo, id_municipio)
);

create index if not exists polo_municipio_id_polo_idx on public.polo_municipio(id_polo);

-- ---------------------------------------------------------------------------
-- PROJETOS
-- ---------------------------------------------------------------------------
do $$ begin
  create type projeto_status as enum ('planejamento', 'em_execucao', 'concluido', 'suspenso', 'cancelado');
exception when duplicate_object then null; end $$;

create table if not exists public.projetos (
  id            serial primary key,
  codigo        text,
  nome          text not null,
  objetivo      text,
  justificativa text,
  beneficiarios text,
  status        projeto_status not null default 'planejamento',
  id_rota       int references public.rotas(id),
  id_polo       int references public.polos(id),
  id_eixo       int references public.eixos(id),
  vl_previsto   numeric(15, 2),
  vl_executado  numeric(15, 2),
  periodo_inicio date,
  periodo_fim    date,
  sort_key       text generated always as (
    case status
      when 'em_execucao'  then '1'
      when 'planejamento' then '2'
      when 'suspenso'     then '3'
      when 'concluido'    then '4'
      when 'cancelado'    then '5'
      else '9'
    end || nome
  ) stored,
  created_at    timestamptz not null default now()
);

create index if not exists projetos_id_rota_idx on public.projetos(id_rota);
create index if not exists projetos_status_idx  on public.projetos(status);

-- ---------------------------------------------------------------------------
-- ATENDIMENTOS
-- ---------------------------------------------------------------------------
do $$ begin
  create type atendimento_tipo as enum ('duvida', 'reclamacao', 'sugestao', 'solicitacao', 'elogio');
exception when duplicate_object then null; end $$;
do $$ begin
  create type atendimento_classificacao as enum ('tecnico', 'administrativo', 'comercial', 'juridico', 'outro');
exception when duplicate_object then null; end $$;
do $$ begin
  create type atendimento_status as enum ('aberto', 'em_atendimento', 'encerrado');
exception when duplicate_object then null; end $$;

create table if not exists public.atendimentos (
  id             serial primary key,
  descricao      text not null,
  tipo           atendimento_tipo,
  classificacao  atendimento_classificacao,
  status         atendimento_status not null default 'aberto',
  id_solicitante int references public.atores(id),
  id_polo        int references public.polos(id),
  id_projeto     int references public.projetos(id),
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create index if not exists atendimentos_status_idx on public.atendimentos(status);

-- Atualiza updated_at automaticamente
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists atendimentos_updated_at on public.atendimentos;
create trigger atendimentos_updated_at
  before update on public.atendimentos
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- PUBLICAÇÕES / NOTÍCIAS
-- ---------------------------------------------------------------------------
create table if not exists public.publicacoes (
  id           serial primary key,
  titulo       text not null,
  conteudo     text not null,
  tipo         text not null default 'noticia',
  autor        text,
  imagem_url   text,
  publicado    boolean not null default false,
  published_at timestamptz,
  created_at   timestamptz not null default now()
);

create index if not exists publicacoes_published_at_idx on public.publicacoes(published_at desc);

-- ---------------------------------------------------------------------------
-- VIEW: rotas_com_stats
-- ---------------------------------------------------------------------------
create or replace view public.rotas_com_stats as
select
  r.*,
  count(distinct p.id)  as total_polos,
  count(distinct ap.id_ator) as total_atores
from public.rotas r
left join public.polos p  on p.id_rota = r.id and p.ativo = true
left join public.ator_polo ap on ap.id_polo = p.id
group by r.id;

-- ---------------------------------------------------------------------------
-- ROW LEVEL SECURITY
-- ---------------------------------------------------------------------------
alter table public.profiles      enable row level security;
alter table public.regioes       enable row level security;
alter table public.estados       enable row level security;
alter table public.municipios    enable row level security;
alter table public.rotas         enable row level security;
alter table public.polos         enable row level security;
alter table public.ator_tipos    enable row level security;
alter table public.atores        enable row level security;
alter table public.ator_polo     enable row level security;
alter table public.polo_municipio enable row level security;
alter table public.eixos         enable row level security;
alter table public.projetos      enable row level security;
alter table public.atendimentos  enable row level security;
alter table public.publicacoes   enable row level security;

-- Leitura pública autenticada para tabelas de referência
drop policy if exists "autenticado pode ler" on public.regioes;
drop policy if exists "autenticado pode ler" on public.estados;
drop policy if exists "autenticado pode ler" on public.municipios;
drop policy if exists "autenticado pode ler" on public.rotas;
drop policy if exists "autenticado pode ler" on public.polos;
drop policy if exists "autenticado pode ler" on public.ator_tipos;
drop policy if exists "autenticado pode ler" on public.atores;
drop policy if exists "autenticado pode ler" on public.ator_polo;
drop policy if exists "autenticado pode ler" on public.polo_municipio;
drop policy if exists "autenticado pode ler" on public.eixos;
drop policy if exists "autenticado pode ler" on public.projetos;
drop policy if exists "autenticado pode ler" on public.publicacoes;
create policy "autenticado pode ler" on public.regioes      for select using (auth.role() = 'authenticated');
create policy "autenticado pode ler" on public.estados      for select using (auth.role() = 'authenticated');
create policy "autenticado pode ler" on public.municipios   for select using (auth.role() = 'authenticated');
create policy "autenticado pode ler" on public.rotas        for select using (auth.role() = 'authenticated');
create policy "autenticado pode ler" on public.polos        for select using (auth.role() = 'authenticated');
create policy "autenticado pode ler" on public.ator_tipos   for select using (auth.role() = 'authenticated');
create policy "autenticado pode ler" on public.atores       for select using (auth.role() = 'authenticated');
create policy "autenticado pode ler" on public.ator_polo    for select using (auth.role() = 'authenticated');
create policy "autenticado pode ler" on public.polo_municipio for select using (auth.role() = 'authenticated');
create policy "autenticado pode ler" on public.eixos        for select using (auth.role() = 'authenticated');
create policy "autenticado pode ler" on public.projetos     for select using (auth.role() = 'authenticated');
create policy "autenticado pode ler" on public.publicacoes  for select using (auth.role() = 'authenticated');

-- Profile: cada usuário vê/edita/insere só o próprio
drop policy if exists "usuario ve proprio perfil"     on public.profiles;
drop policy if exists "usuario edita proprio perfil"  on public.profiles;
drop policy if exists "usuario insere proprio perfil" on public.profiles;
create policy "usuario ve proprio perfil"     on public.profiles for select using (auth.uid() = id);
create policy "usuario edita proprio perfil"  on public.profiles for update using (auth.uid() = id);
create policy "usuario insere proprio perfil" on public.profiles for insert with check (auth.uid() = id);

-- Atendimentos: autenticado cria e lê
drop policy if exists "autenticado pode ler"   on public.atendimentos;
drop policy if exists "autenticado pode criar" on public.atendimentos;
create policy "autenticado pode ler"  on public.atendimentos for select using (auth.role() = 'authenticated');
create policy "autenticado pode criar" on public.atendimentos for insert with check (auth.role() = 'authenticated');

-- Atores: autenticado cria e edita
drop policy if exists "autenticado pode criar"  on public.atores;
drop policy if exists "autenticado pode editar" on public.atores;
create policy "autenticado pode criar" on public.atores for insert with check (auth.role() = 'authenticated');
create policy "autenticado pode editar" on public.atores for update using (auth.role() = 'authenticated');

-- Projetos: autenticado cria
drop policy if exists "autenticado pode criar" on public.projetos;
create policy "autenticado pode criar" on public.projetos for insert with check (auth.role() = 'authenticated');

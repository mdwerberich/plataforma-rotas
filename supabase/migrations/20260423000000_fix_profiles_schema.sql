-- =============================================================================
-- Corrige schema do profiles: remove tabelas de outro projeto e recria
-- profiles com as colunas corretas para o app mobile ROTAS.
-- =============================================================================

-- Remove tabelas de outro projeto que referenciam profiles
drop table if exists public.order_items  cascade;
drop table if exists public.orders       cascade;
drop table if exists public.reviews      cascade;
drop table if exists public.producers    cascade;
drop table if exists public.products     cascade;

-- Recria profiles com o schema correto
drop table if exists public.profiles cascade;

create table public.profiles (
  id         uuid primary key references auth.users(id) on delete cascade,
  nome       text not null,
  role       text not null default 'publico',
  cpf        text,
  telefone   text,
  ativo      boolean not null default true,
  created_at timestamptz not null default now()
);

-- Atualiza trigger para usar colunas corretas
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

-- RLS
alter table public.profiles enable row level security;

drop policy if exists "usuario ve proprio perfil"     on public.profiles;
drop policy if exists "usuario edita proprio perfil"  on public.profiles;
drop policy if exists "usuario insere proprio perfil" on public.profiles;
create policy "usuario ve proprio perfil"     on public.profiles for select using (auth.uid() = id);
create policy "usuario edita proprio perfil"  on public.profiles for update using (auth.uid() = id);
create policy "usuario insere proprio perfil" on public.profiles for insert with check (auth.uid() = id);

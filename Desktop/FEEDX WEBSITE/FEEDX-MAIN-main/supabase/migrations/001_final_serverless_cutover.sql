create extension if not exists pgcrypto;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  username text not null unique,
  name text not null,
  phone text default '',
  pin text default '',
  role text not null default 'admin',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.admin_activity_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid,
  actor_email text,
  actor_name text,
  type text not null,
  action text not null,
  resource text not null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.login_logs (
  id uuid primary key default gen_random_uuid(),
  email text,
  success boolean not null default true,
  ip_address text,
  user_agent text,
  details jsonb,
  created_at timestamptz not null default now()
);

alter table if exists public.admin_users enable row level security;
alter table if exists public.admin_activity_logs enable row level security;
alter table if exists public.login_logs enable row level security;

drop policy if exists "admin_users_authenticated_read" on public.admin_users;
create policy "admin_users_authenticated_read"
on public.admin_users
for select
to authenticated
using (true);

drop policy if exists "admin_activity_logs_authenticated_read" on public.admin_activity_logs;
create policy "admin_activity_logs_authenticated_read"
on public.admin_activity_logs
for select
to authenticated
using (true);

drop policy if exists "login_logs_authenticated_read" on public.login_logs;
create policy "login_logs_authenticated_read"
on public.login_logs
for select
to authenticated
using (true);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_admin_users_updated_at on public.admin_users;
create trigger set_admin_users_updated_at
before update on public.admin_users
for each row execute function public.set_updated_at();

insert into storage.buckets (id, name, public)
values ('uploads', 'uploads', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('images', 'images', true)
on conflict (id) do nothing;

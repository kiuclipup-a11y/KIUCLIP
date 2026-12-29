-- Pantalla Publicaciones: cola e historial por usuario, con el plan
-- registrado al crear cada publicación.

create table if not exists public.publications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  account_id uuid references public.accounts(id) on delete set null,
  clip_id uuid references public.clips(id) on delete set null,
  source_id uuid references public.sources(id) on delete set null,
  title text not null default '',
  description text not null default '',
  visibility text not null default 'Público'
    check (visibility in ('Público', 'Oculto', 'Privado')),
  platforms text[] not null default '{}',
  mode text not null default 'now' check (mode in ('now', 'schedule')),
  scheduled_at timestamptz,
  status text not null default 'queued'
    check (status in ('queued', 'scheduled', 'publishing', 'published', 'failed', 'canceled')),
  plan text not null default 'kiu' check (plan in ('kiu', 'kiu_pro')),
  auto_publish boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists publications_user_idx on public.publications (user_id, created_at desc);

drop trigger if exists publications_set_updated_at on public.publications;
create trigger publications_set_updated_at before update on public.publications
  for each row execute function public.set_updated_at();

create table if not exists public.pub_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  account_id uuid references public.accounts(id) on delete set null,
  auto_enabled boolean not null default false,
  niche text not null default '',
  reference_channels text[] not null default '{}',
  auto_hashtags text[] not null default '{}',
  analyzed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists pub_settings_set_updated_at on public.pub_settings;
create trigger pub_settings_set_updated_at before update on public.pub_settings
  for each row execute function public.set_updated_at();

alter table public.publications enable row level security;
alter table public.pub_settings enable row level security;

drop policy if exists publications_select_own on public.publications;
create policy publications_select_own on public.publications
  for select to authenticated using (user_id = auth.uid());
drop policy if exists publications_insert_own on public.publications;
create policy publications_insert_own on public.publications
  for insert to authenticated with check (user_id = auth.uid());
drop policy if exists publications_update_own on public.publications;
create policy publications_update_own on public.publications
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists publications_delete_own on public.publications;
create policy publications_delete_own on public.publications
  for delete to authenticated using (user_id = auth.uid());

drop policy if exists pub_settings_select_own on public.pub_settings;
create policy pub_settings_select_own on public.pub_settings
  for select to authenticated using (user_id = auth.uid());
drop policy if exists pub_settings_insert_own on public.pub_settings;
create policy pub_settings_insert_own on public.pub_settings
  for insert to authenticated with check (user_id = auth.uid());
drop policy if exists pub_settings_update_own on public.pub_settings;
create policy pub_settings_update_own on public.pub_settings
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists pub_settings_delete_own on public.pub_settings;
create policy pub_settings_delete_own on public.pub_settings
  for delete to authenticated using (user_id = auth.uid());

grant select, insert, update, delete on public.publications to authenticated;
grant select, insert, update, delete on public.pub_settings to authenticated;
grant all on public.publications to service_role;
grant all on public.pub_settings to service_role;

insert into public.pub_settings (user_id)
select id from auth.users
on conflict (user_id) do nothing;

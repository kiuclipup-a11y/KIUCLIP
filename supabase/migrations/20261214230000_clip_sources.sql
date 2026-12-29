-- Pantalla 1 (CLIP): Inicio / Centro de Captura
-- Fuentes conectables (OBS / URL LINK) y sesiones de captura del pipeline.

create table if not exists public.sources (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  account_id uuid references public.accounts(id) on delete set null,
  name text not null,
  mode text not null check (mode in ('OBS', 'URL LINK')),
  url text not null default '',
  obs_server_url text not null default '',
  quality text not null default 'Captura 720/480',
  clip_count int not null default 2 check (clip_count between 1 and 50),
  min_duration_sec int not null default 5 check (min_duration_sec between 1 and 300),
  max_duration_sec int not null default 60 check (max_duration_sec between 5 and 600),
  status text not null default 'connected'
    check (status in ('connecting', 'connected', 'disconnected', 'error')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (min_duration_sec < max_duration_sec)
);

create table if not exists public.capture_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  account_id uuid references public.accounts(id) on delete set null,
  source_id uuid not null references public.sources(id) on delete cascade,
  status text not null default 'capturing'
    check (status in ('capturing', 'editing', 'delivered', 'failed', 'canceled')),
  clip_count_target int not null default 2,
  quality text not null default 'Captura 720/480',
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists sources_user_idx on public.sources (user_id, created_at);
create index if not exists capture_sessions_user_idx on public.capture_sessions (user_id, started_at desc);
create index if not exists capture_sessions_source_idx on public.capture_sessions (source_id, started_at desc);

drop trigger if exists sources_set_updated_at on public.sources;
create trigger sources_set_updated_at before update on public.sources
  for each row execute function public.set_updated_at();
drop trigger if exists capture_sessions_set_updated_at on public.capture_sessions;
create trigger capture_sessions_set_updated_at before update on public.capture_sessions
  for each row execute function public.set_updated_at();

alter table public.sources enable row level security;
alter table public.capture_sessions enable row level security;

drop policy if exists sources_select_own on public.sources;
create policy sources_select_own on public.sources
  for select to authenticated using (user_id = auth.uid());
drop policy if exists sources_insert_own on public.sources;
create policy sources_insert_own on public.sources
  for insert to authenticated with check (user_id = auth.uid());
drop policy if exists sources_update_own on public.sources;
create policy sources_update_own on public.sources
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists sources_delete_own on public.sources;
create policy sources_delete_own on public.sources
  for delete to authenticated using (user_id = auth.uid());

drop policy if exists capture_sessions_select_own on public.capture_sessions;
create policy capture_sessions_select_own on public.capture_sessions
  for select to authenticated using (user_id = auth.uid());
drop policy if exists capture_sessions_insert_own on public.capture_sessions;
create policy capture_sessions_insert_own on public.capture_sessions
  for insert to authenticated with check (user_id = auth.uid());
drop policy if exists capture_sessions_update_own on public.capture_sessions;
create policy capture_sessions_update_own on public.capture_sessions
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists capture_sessions_delete_own on public.capture_sessions;
create policy capture_sessions_delete_own on public.capture_sessions
  for delete to authenticated using (user_id = auth.uid());

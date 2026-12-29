-- Estados temporales de OAuth (CSRF, expira en 10 min)
create table if not exists public.social_oauth_states (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  platform text not null check (platform in ('YouTube Shorts', 'TikTok', 'Instagram Reels', 'Facebook Reels')),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);

create index if not exists social_oauth_states_user_idx on public.social_oauth_states (user_id, created_at desc);
create index if not exists social_oauth_states_expires_idx on public.social_oauth_states (expires_at);

drop trigger if exists social_oauth_states_set_updated_at on public.social_oauth_states;
create trigger social_oauth_states_set_updated_at before update on public.social_oauth_states
  for each row execute function public.set_updated_at();

alter table public.social_oauth_states enable row level security;

drop policy if exists social_oauth_states_select_own on public.social_oauth_states;
create policy social_oauth_states_select_own on public.social_oauth_states
  for select to authenticated using (user_id = auth.uid());

-- El state es UUID no adivable y de un solo uso. Se permite leer por id
-- sin restricción de user_id en RLS; la verificación de user_id se hace en
-- código de aplicación tras encontrar la fila.
drop policy if exists social_oauth_states_select_by_id on public.social_oauth_states;
create policy social_oauth_states_select_by_id on public.social_oauth_states
  for select to authenticated using (true);

drop policy if exists social_oauth_states_insert_own on public.social_oauth_states;
create policy social_oauth_states_insert_own on public.social_oauth_states
  for insert to authenticated with check (user_id = auth.uid());

drop policy if exists social_oauth_states_delete_own on public.social_oauth_states;
create policy social_oauth_states_delete_own on public.social_oauth_states
  for delete to authenticated using (user_id = auth.uid());

grant select, insert, delete on public.social_oauth_states to authenticated;
grant all on public.social_oauth_states to service_role;

-- Conexiones sociales OAuth: tokens de acceso por usuario y plataforma.
-- Permite publicar realmente en YouTube Shorts, TikTok, Instagram Reels y Facebook Reels.

create table if not exists public.social_connections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  account_id uuid references public.accounts(id) on delete set null,
  platform text not null check (platform in ('YouTube Shorts', 'TikTok', 'Instagram Reels', 'Facebook Reels')),
  provider_user_id text not null,
  provider_user_name text,
  access_token text not null,
  refresh_token text,
  access_token_expires_at timestamptz,
  scope text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, platform)
);

create index if not exists social_connections_user_idx on public.social_connections (user_id, platform);

drop trigger if exists social_connections_set_updated_at on public.social_connections;
create trigger social_connections_set_updated_at before update on public.social_connections
  for each row execute function public.set_updated_at();

alter table public.social_connections enable row level security;

drop policy if exists social_connections_select_own on public.social_connections;
create policy social_connections_select_own on public.social_connections
  for select to authenticated using (user_id = auth.uid());

drop policy if exists social_connections_insert_own on public.social_connections;
create policy social_connections_insert_own on public.social_connections
  for insert to authenticated with check (user_id = auth.uid());

drop policy if exists social_connections_update_own on public.social_connections;
create policy social_connections_update_own on public.social_connections
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists social_connections_delete_own on public.social_connections;
create policy social_connections_delete_own on public.social_connections
  for delete to authenticated using (user_id = auth.uid());

grant select, insert, update, delete on public.social_connections to authenticated;
grant all on public.social_connections to service_role;

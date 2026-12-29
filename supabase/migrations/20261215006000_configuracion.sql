-- Configuración por cuenta: niveles pro-clip, calidad y duraciones
-- predeterminadas, destinos conectados, señales y avisos.

create table if not exists public.app_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  account_id uuid references public.accounts(id) on delete set null,
  levels jsonb not null default '{}'::jsonb,
  default_quality text not null default '720/480',
  default_min int not null default 5 check (default_min between 1 and 300),
  default_max int not null default 60 check (default_max between 5 and 1800),
  obs_ws text not null default 'ws://127.0.0.1:4455',
  connected_platforms text[] not null default '{}',
  signals text[] not null default '{}',
  auto_subs boolean not null default true,
  notifications boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists app_settings_set_updated_at on public.app_settings;
create trigger app_settings_set_updated_at before update on public.app_settings
  for each row execute function public.set_updated_at();

alter table public.app_settings enable row level security;

drop policy if exists app_settings_select_own on public.app_settings;
create policy app_settings_select_own on public.app_settings
  for select to authenticated using (user_id = auth.uid());
drop policy if exists app_settings_insert_own on public.app_settings;
create policy app_settings_insert_own on public.app_settings
  for insert to authenticated with check (user_id = auth.uid());
drop policy if exists app_settings_update_own on public.app_settings;
create policy app_settings_update_own on public.app_settings
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists app_settings_delete_own on public.app_settings;
create policy app_settings_delete_own on public.app_settings
  for delete to authenticated using (user_id = auth.uid());

grant select, insert, update, delete on public.app_settings to authenticated;
grant all on public.app_settings to service_role;

insert into public.app_settings (user_id)
select id from auth.users
on conflict (user_id) do nothing;

-- Calendario: ajustes por carpeta (fuente). Cada carpeta tiene su propia
-- auto-publicación independiente. Las entradas del calendario son las
-- publicaciones programadas de la tabla publications.

create table if not exists public.cal_folder_settings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  account_id uuid references public.accounts(id) on delete set null,
  source_id uuid not null references public.sources(id) on delete cascade,
  auto_active boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, source_id)
);

create index if not exists cal_folder_settings_user_idx
  on public.cal_folder_settings (user_id, source_id);

drop trigger if exists cal_folder_settings_set_updated_at on public.cal_folder_settings;
create trigger cal_folder_settings_set_updated_at before update on public.cal_folder_settings
  for each row execute function public.set_updated_at();

alter table public.cal_folder_settings enable row level security;

drop policy if exists cal_folder_settings_select_own on public.cal_folder_settings;
create policy cal_folder_settings_select_own on public.cal_folder_settings
  for select to authenticated using (user_id = auth.uid());
drop policy if exists cal_folder_settings_insert_own on public.cal_folder_settings;
create policy cal_folder_settings_insert_own on public.cal_folder_settings
  for insert to authenticated with check (user_id = auth.uid());
drop policy if exists cal_folder_settings_update_own on public.cal_folder_settings;
create policy cal_folder_settings_update_own on public.cal_folder_settings
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists cal_folder_settings_delete_own on public.cal_folder_settings;
create policy cal_folder_settings_delete_own on public.cal_folder_settings
  for delete to authenticated using (user_id = auth.uid());

grant select, insert, update, delete on public.cal_folder_settings to authenticated;
grant all on public.cal_folder_settings to service_role;

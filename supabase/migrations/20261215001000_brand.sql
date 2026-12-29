-- Pantalla Mi marca: identidad visual automática para todos los clips.
-- Logo (galería de hasta 4 PNG) + posición/escala y estilo de subtítulos.

create table if not exists public.brand_logos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  account_id uuid references public.accounts(id) on delete set null,
  slot int not null check (slot between 0 and 3),
  storage_path text not null,
  file_name text not null default '',
  content_type text not null default 'image/png',
  size_bytes int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, slot)
);

create index if not exists brand_logos_user_idx on public.brand_logos (user_id, slot);

drop trigger if exists brand_logos_set_updated_at on public.brand_logos;
create trigger brand_logos_set_updated_at before update on public.brand_logos
  for each row execute function public.set_updated_at();

create table if not exists public.brand_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  account_id uuid references public.accounts(id) on delete set null,
  last_source_name text not null default '',
  active_logo_id uuid references public.brand_logos(id) on delete set null,
  logo_scale int not null default 100 check (logo_scale between 1 and 1000),
  logo_x int not null default 50 check (logo_x between 0 and 1000),
  logo_y int not null default 18 check (logo_y between 0 and 1000),
  subtitle_assign boolean not null default true,
  subtitle_font_class text not null default 'font-headline font-bold',
  subtitle_position text not null default 'center'
    check (subtitle_position in ('center', 'start', 'end')),
  subtitle_color text not null default '#D3BBFF',
  subtitle_size int not null default 18 check (subtitle_size between 1 and 200),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists brand_settings_set_updated_at on public.brand_settings;
create trigger brand_settings_set_updated_at before update on public.brand_settings
  for each row execute function public.set_updated_at();

alter table public.brand_logos enable row level security;
alter table public.brand_settings enable row level security;

drop policy if exists brand_logos_select_own on public.brand_logos;
create policy brand_logos_select_own on public.brand_logos
  for select to authenticated using (user_id = auth.uid());
drop policy if exists brand_logos_insert_own on public.brand_logos;
create policy brand_logos_insert_own on public.brand_logos
  for insert to authenticated with check (user_id = auth.uid());
drop policy if exists brand_logos_update_own on public.brand_logos;
create policy brand_logos_update_own on public.brand_logos
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists brand_logos_delete_own on public.brand_logos;
create policy brand_logos_delete_own on public.brand_logos
  for delete to authenticated using (user_id = auth.uid());

drop policy if exists brand_settings_select_own on public.brand_settings;
create policy brand_settings_select_own on public.brand_settings
  for select to authenticated using (user_id = auth.uid());
drop policy if exists brand_settings_insert_own on public.brand_settings;
create policy brand_settings_insert_own on public.brand_settings
  for insert to authenticated with check (user_id = auth.uid());
drop policy if exists brand_settings_update_own on public.brand_settings;
create policy brand_settings_update_own on public.brand_settings
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists brand_settings_delete_own on public.brand_settings;
create policy brand_settings_delete_own on public.brand_settings
  for delete to authenticated using (user_id = auth.uid());

insert into public.brand_settings (user_id)
select id from auth.users
on conflict (user_id) do nothing;

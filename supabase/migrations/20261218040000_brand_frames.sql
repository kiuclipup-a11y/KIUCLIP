-- Frames decorativos para Mi marca.
-- Se guardan en el bucket branding, bajo el folder del usuario.

create table if not exists public.brand_frames (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  account_id uuid references public.accounts(id) on delete set null,
  storage_path text not null,
  file_name text not null default '',
  content_type text not null default 'image/png',
  size_bytes int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists brand_frames_user_idx
  on public.brand_frames (user_id, created_at desc);

drop trigger if exists brand_frames_set_updated_at on public.brand_frames;
create trigger brand_frames_set_updated_at before update on public.brand_frames
  for each row execute function public.set_updated_at();

alter table public.brand_frames enable row level security;

drop policy if exists brand_frames_select_own on public.brand_frames;
create policy brand_frames_select_own on public.brand_frames
  for select to authenticated using (user_id = auth.uid());

drop policy if exists brand_frames_insert_own on public.brand_frames;
create policy brand_frames_insert_own on public.brand_frames
  for insert to authenticated with check (user_id = auth.uid());

drop policy if exists brand_frames_update_own on public.brand_frames;
create policy brand_frames_update_own on public.brand_frames
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists brand_frames_delete_own on public.brand_frames;
create policy brand_frames_delete_own on public.brand_frames
  for delete to authenticated using (user_id = auth.uid());

grant select, insert, update, delete on public.brand_frames to authenticated, service_role;

alter table public.brand_settings
  add column if not exists active_frame_id text,
  add column if not exists frame_scale int not null default 100
    check (frame_scale between 1 and 1000),
  add column if not exists frame_x int not null default 50
    check (frame_x between 0 and 100),
  add column if not exists frame_y int not null default 50
    check (frame_y between 0 and 100);
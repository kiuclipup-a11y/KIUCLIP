-- Pantalla 1 (CLIP): clips entregados por las sesiones de captura.
-- La cuadrícula «Revisar clips» de Inicio se alimenta de esta tabla.

create table if not exists public.clips (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  account_id uuid references public.accounts(id) on delete set null,
  source_id uuid not null references public.sources(id) on delete cascade,
  session_id uuid not null references public.capture_sessions(id) on delete cascade,
  title text not null default '',
  status text not null default 'ready' check (status in ('processing', 'ready', 'failed')),
  review_status text not null default 'pending'
    check (review_status in ('pending', 'approved', 'discarded')),
  file_url text not null,
  thumbnail_url text not null default '',
  duration_sec numeric,
  trim_start_sec numeric not null default 0,
  trim_end_sec numeric,
  width int,
  height int,
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists clips_user_idx on public.clips (user_id, created_at desc);
create index if not exists clips_session_idx on public.clips (session_id, created_at);
create index if not exists clips_source_idx on public.clips (source_id, created_at desc);

drop trigger if exists clips_set_updated_at on public.clips;
create trigger clips_set_updated_at before update on public.clips
  for each row execute function public.set_updated_at();

alter table public.clips enable row level security;

drop policy if exists clips_select_own on public.clips;
create policy clips_select_own on public.clips
  for select to authenticated using (user_id = auth.uid());
drop policy if exists clips_insert_own on public.clips;
create policy clips_insert_own on public.clips
  for insert to authenticated with check (user_id = auth.uid());
drop policy if exists clips_update_own on public.clips;
create policy clips_update_own on public.clips
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists clips_delete_own on public.clips;
create policy clips_delete_own on public.clips
  for delete to authenticated using (user_id = auth.uid());

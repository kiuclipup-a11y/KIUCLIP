-- Módulo KIU: director audiovisual autónomo, historial de producciones,
-- decisiones internas, chat natural e integración opcional con CLIP sin doble captura.

create table if not exists public.kiu_productions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  account_id uuid references public.accounts(id) on delete set null,
  title text not null default 'Producción KIU',
  status text not null default 'active'
    check (status in ('idle', 'active', 'paused', 'stopped', 'error')),
  obs_status text not null default 'disconnected'
    check (obs_status in ('disconnected', 'connecting', 'connected', 'streaming', 'error')),
  connect_clip boolean not null default false,
  clip_source_id uuid references public.sources(id) on delete set null,
  clip_session_id uuid references public.capture_sessions(id) on delete set null,
  active_scene text not null default '',
  focused_participant text not null default '',
  shot_type text not null default 'general'
    check (shot_type in ('primer_plano', 'plano_medio', 'general', 'grupal')),
  participants jsonb not null default '[]'::jsonb,
  cameras jsonb not null default '[]'::jsonb,
  scenes jsonb not null default '[]'::jsonb,
  min_hold_ms int not null default 4500 check (min_hold_ms between 1500 and 30000),
  last_switch_at timestamptz,
  summary text not null default '',
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists kiu_productions_user_idx
  on public.kiu_productions (user_id, created_at desc);

drop trigger if exists kiu_productions_set_updated_at on public.kiu_productions;
create trigger kiu_productions_set_updated_at before update on public.kiu_productions
  for each row execute function public.set_updated_at();

create table if not exists public.kiu_events (
  id uuid primary key default gen_random_uuid(),
  production_id uuid not null references public.kiu_productions(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null default 'decision',
  message text not null,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists kiu_events_prod_idx
  on public.kiu_events (production_id, created_at desc);

create table if not exists public.kiu_chat_messages (
  id uuid primary key default gen_random_uuid(),
  production_id uuid not null references public.kiu_productions(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  created_at timestamptz not null default now()
);

create index if not exists kiu_chat_prod_idx
  on public.kiu_chat_messages (production_id, created_at asc);

alter table public.kiu_productions enable row level security;
alter table public.kiu_events enable row level security;
alter table public.kiu_chat_messages enable row level security;

drop policy if exists kiu_productions_own on public.kiu_productions;
create policy kiu_productions_own on public.kiu_productions
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists kiu_events_own on public.kiu_events;
create policy kiu_events_own on public.kiu_events
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists kiu_chat_own on public.kiu_chat_messages;
create policy kiu_chat_own on public.kiu_chat_messages
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

grant select, insert, update, delete on public.kiu_productions to authenticated;
grant select, insert, update, delete on public.kiu_events to authenticated;
grant select, insert, update, delete on public.kiu_chat_messages to authenticated;
grant all on public.kiu_productions to service_role;
grant all on public.kiu_events to service_role;
grant all on public.kiu_chat_messages to service_role;

-- Fase 0: fundación backend KIU CLIP
-- Cuentas, perfiles, membresías, suscripciones, pagos, jobs, auditoría y notificaciones.
-- RLS activado en todo; las escrituras sensibles (membresía/suscripción/pagos) solo vía service role.

create extension if not exists pgcrypto;

create table if not exists public.accounts (
  id uuid primary key default gen_random_uuid(),
  owner_user_id uuid not null unique references auth.users(id) on delete cascade,
  name text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.account_members (
  account_id uuid not null references public.accounts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'collaborator'
    check (role in ('owner', 'admin', 'operator', 'editor', 'reviewer', 'collaborator')),
  created_at timestamptz not null default now(),
  primary key (account_id, user_id)
);

create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  email text not null default '',
  payment_method_type text check (payment_method_type in ('paypal')),
  paypal_email text,
  paypal_payer_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.memberships (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  account_id uuid references public.accounts(id) on delete set null,
  plan text not null default 'kiu' check (plan in ('kiu', 'kiu_pro')),
  billing text not null default 'monthly' check (billing in ('monthly', 'annual')),
  status text not null default 'trial'
    check (status in ('trial', 'active', 'past_due', 'canceled', 'expired')),
  trial_start timestamptz,
  trial_ends_at timestamptz,
  current_period_start timestamptz,
  current_period_end timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  account_id uuid references public.accounts(id) on delete set null,
  paypal_subscription_id text unique,
  paypal_plan_id text,
  status text not null default 'pending',
  plan text not null default 'kiu' check (plan in ('kiu', 'kiu_pro')),
  billing text not null default 'monthly' check (billing in ('monthly', 'annual')),
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.billing_plans (
  id uuid primary key default gen_random_uuid(),
  plan text not null check (plan in ('kiu', 'kiu_pro')),
  billing text not null check (billing in ('monthly', 'annual')),
  paypal_product_id text,
  paypal_plan_id text unique,
  price numeric(10, 2) not null,
  currency text not null default 'USD',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (plan, billing)
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  account_id uuid references public.accounts(id) on delete set null,
  kind text not null default 'order' check (kind in ('order', 'subscription_sale')),
  paypal_order_id text,
  paypal_capture_id text unique,
  paypal_subscription_id text,
  amount numeric(12, 2) not null,
  currency text not null default 'USD',
  status text not null,
  plan text check (plan in ('kiu', 'kiu_pro')),
  billing text check (billing in ('monthly', 'annual')),
  raw jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.jobs (
  id uuid primary key default gen_random_uuid(),
  account_id uuid references public.accounts(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  type text not null,
  status text not null default 'pending'
    check (status in ('pending', 'running', 'completed', 'failed', 'canceled')),
  payload jsonb not null default '{}'::jsonb,
  result jsonb,
  error text,
  attempts int not null default 0,
  scheduled_at timestamptz not null default now(),
  started_at timestamptz,
  finished_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  account_id uuid references public.accounts(id) on delete set null,
  actor_user_id uuid references auth.users(id) on delete set null,
  action text not null,
  target text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  type text not null,
  title text not null,
  body text not null default '',
  is_read boolean not null default false,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.paypal_webhook_events (
  id text primary key,
  event_type text not null,
  resource jsonb not null default '{}'::jsonb,
  received_at timestamptz not null default now(),
  processed_at timestamptz
);

create index if not exists payments_user_idx on public.payments (user_id, created_at desc);
create index if not exists jobs_status_idx on public.jobs (status, scheduled_at);
create index if not exists notifications_user_idx on public.notifications (user_id, is_read);
create index if not exists audit_account_idx on public.audit_logs (account_id, created_at desc);
create index if not exists subscriptions_paypal_idx on public.subscriptions (paypal_subscription_id);

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists accounts_set_updated_at on public.accounts;
create trigger accounts_set_updated_at before update on public.accounts
  for each row execute function public.set_updated_at();
drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();
drop trigger if exists memberships_set_updated_at on public.memberships;
create trigger memberships_set_updated_at before update on public.memberships
  for each row execute function public.set_updated_at();
drop trigger if exists subscriptions_set_updated_at on public.subscriptions;
create trigger subscriptions_set_updated_at before update on public.subscriptions
  for each row execute function public.set_updated_at();
drop trigger if exists billing_plans_set_updated_at on public.billing_plans;
create trigger billing_plans_set_updated_at before update on public.billing_plans
  for each row execute function public.set_updated_at();
drop trigger if exists jobs_set_updated_at on public.jobs;
create trigger jobs_set_updated_at before update on public.jobs
  for each row execute function public.set_updated_at();

alter table public.accounts enable row level security;
alter table public.account_members enable row level security;
alter table public.profiles enable row level security;
alter table public.memberships enable row level security;
alter table public.subscriptions enable row level security;
alter table public.billing_plans enable row level security;
alter table public.payments enable row level security;
alter table public.jobs enable row level security;
alter table public.audit_logs enable row level security;
alter table public.notifications enable row level security;
alter table public.paypal_webhook_events enable row level security;

drop policy if exists profiles_select_own on public.profiles;
create policy profiles_select_own on public.profiles
  for select to authenticated using (user_id = auth.uid());
drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists accounts_select_member on public.accounts;
create policy accounts_select_member on public.accounts
  for select to authenticated using (
    owner_user_id = auth.uid()
    or exists (select 1 from public.account_members m where m.account_id = accounts.id and m.user_id = auth.uid())
  );

drop policy if exists account_members_select_member on public.account_members;
create policy account_members_select_member on public.account_members
  for select to authenticated using (
    exists (select 1 from public.account_members m where m.account_id = account_members.account_id and m.user_id = auth.uid())
  );

drop policy if exists memberships_select_own on public.memberships;
create policy memberships_select_own on public.memberships
  for select to authenticated using (user_id = auth.uid());

drop policy if exists subscriptions_select_own on public.subscriptions;
create policy subscriptions_select_own on public.subscriptions
  for select to authenticated using (user_id = auth.uid());

drop policy if exists billing_plans_select_authenticated on public.billing_plans;
create policy billing_plans_select_authenticated on public.billing_plans
  for select to authenticated using (true);

drop policy if exists payments_select_own on public.payments;
create policy payments_select_own on public.payments
  for select to authenticated using (user_id = auth.uid());

drop policy if exists jobs_select_own on public.jobs;
create policy jobs_select_own on public.jobs
  for select to authenticated using (user_id = auth.uid());
drop policy if exists jobs_insert_own on public.jobs;
create policy jobs_insert_own on public.jobs
  for insert to authenticated with check (user_id = auth.uid());

drop policy if exists audit_select_account_member on public.audit_logs;
create policy audit_select_account_member on public.audit_logs
  for select to authenticated using (
    actor_user_id = auth.uid()
    or exists (select 1 from public.account_members m where m.account_id = audit_logs.account_id and m.user_id = auth.uid())
  );

drop policy if exists notifications_select_own on public.notifications;
create policy notifications_select_own on public.notifications
  for select to authenticated using (user_id = auth.uid());
drop policy if exists notifications_update_own on public.notifications;
create policy notifications_update_own on public.notifications
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_plan text;
  v_billing text;
  v_account uuid;
begin
  v_plan := coalesce(new.raw_user_meta_data->>'plan', 'pro');
  if v_plan not in ('pro', 'estudio') then v_plan := 'pro'; end if;
  v_billing := coalesce(new.raw_user_meta_data->>'billing', 'monthly');
  if v_billing not in ('monthly', 'annual') then v_billing := 'monthly'; end if;

  insert into public.accounts (owner_user_id, name)
  values (new.id, coalesce(new.raw_user_meta_data->>'name', ''))
  returning id into v_account;

  insert into public.account_members (account_id, user_id, role)
  values (v_account, new.id, 'owner');

  insert into public.profiles (user_id, display_name, email)
  values (new.id, coalesce(new.raw_user_meta_data->>'name', ''), coalesce(new.email, ''));

  insert into public.memberships (user_id, account_id, plan, billing, status, trial_start, trial_ends_at)
  values (new.id, v_account, v_plan, v_billing, 'trial', new.created_at, new.created_at + interval '24 hours')
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

insert into public.accounts (owner_user_id, name)
select id, coalesce(raw_user_meta_data->>'name', '')
from auth.users u
where not exists (select 1 from public.accounts a where a.owner_user_id = u.id)
on conflict (owner_user_id) do nothing;

insert into public.account_members (account_id, user_id, role)
select a.id, a.owner_user_id, 'owner'
from public.accounts a
where not exists (
  select 1 from public.account_members m
  where m.account_id = a.id and m.user_id = a.owner_user_id
);

insert into public.profiles (user_id, display_name, email)
select id, coalesce(raw_user_meta_data->>'name', ''), coalesce(email, '')
from auth.users
on conflict (user_id) do nothing;

insert into public.memberships (
  user_id, account_id, plan, billing, status,
  trial_start, trial_ends_at, current_period_start, current_period_end
)
select
  u.id,
  a.id,
  case when coalesce(u.raw_app_meta_data->>'plan', u.raw_user_meta_data->>'plan') in ('pro', 'estudio')
       then coalesce(u.raw_app_meta_data->>'plan', u.raw_user_meta_data->>'plan') else 'pro' end,
  case when coalesce(u.raw_app_meta_data->>'billing', u.raw_user_meta_data->>'billing') in ('monthly', 'annual')
       then coalesce(u.raw_app_meta_data->>'billing', u.raw_user_meta_data->>'billing') else 'monthly' end,
  case when u.raw_app_meta_data->>'status' = 'active' then 'active' else 'trial' end,
  u.created_at,
  u.created_at + interval '24 hours',
  case when u.raw_app_meta_data->>'status' = 'active'
       then coalesce((u.raw_app_meta_data->>'paid_at')::timestamptz, u.created_at) end,
  case when u.raw_app_meta_data->>'status' = 'active' then
    coalesce((u.raw_app_meta_data->>'paid_at')::timestamptz, u.created_at)
    + case when coalesce(u.raw_app_meta_data->>'billing', u.raw_user_meta_data->>'billing') = 'annual'
           then interval '1 year' else interval '1 month' end
  end
from auth.users u
join public.accounts a on a.owner_user_id = u.id
on conflict (user_id) do nothing;

insert into storage.buckets (id, name, public)
values ('media', 'media', false), ('clips', 'clips', false), ('branding', 'branding', false)
on conflict (id) do nothing;

drop policy if exists storage_own_folder_all on storage.objects;
create policy storage_own_folder_all on storage.objects
  for all to authenticated
  using (
    bucket_id in ('media', 'clips', 'branding')
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id in ('media', 'clips', 'branding')
    and (storage.foldername(name))[1] = auth.uid()::text
  );

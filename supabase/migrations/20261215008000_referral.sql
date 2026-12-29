-- Gana con KIU: código de referido por cuenta, comisiones del 10%
-- y solicitudes de retiro (mínimo $100 USD).

alter table public.profiles
  add column if not exists referral_code text unique,
  add column if not exists referred_by uuid references auth.users(id) on delete set null,
  add column if not exists payout_method text,
  add column if not exists payout_account text;

create table if not exists public.referral_earnings (
  id uuid primary key default gen_random_uuid(),
  referrer_id uuid not null references auth.users(id) on delete cascade,
  referred_id uuid not null references auth.users(id) on delete cascade,
  amount numeric(10,2) not null check (amount > 0),
  source_capture_id text unique,
  created_at timestamptz not null default now()
);

create table if not exists public.payout_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  amount numeric(10,2) not null check (amount > 0),
  method text not null,
  account text not null,
  status text not null default 'pending'
    check (status in ('pending', 'paid', 'rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists payout_requests_set_updated_at on public.payout_requests;
create trigger payout_requests_set_updated_at before update on public.payout_requests
  for each row execute function public.set_updated_at();

alter table public.referral_earnings enable row level security;
alter table public.payout_requests enable row level security;

drop policy if exists referral_earnings_select_own on public.referral_earnings;
create policy referral_earnings_select_own on public.referral_earnings
  for select to authenticated using (referrer_id = auth.uid());
drop policy if exists referral_earnings_insert_own on public.referral_earnings;
create policy referral_earnings_insert_own on public.referral_earnings
  for insert to authenticated with check (referrer_id = auth.uid());

drop policy if exists payout_requests_select_own on public.payout_requests;
create policy payout_requests_select_own on public.payout_requests
  for select to authenticated using (user_id = auth.uid());
drop policy if exists payout_requests_insert_own on public.payout_requests;
create policy payout_requests_insert_own on public.payout_requests
  for insert to authenticated with check (user_id = auth.uid());
drop policy if exists payout_requests_update_own on public.payout_requests;
create policy payout_requests_update_own on public.payout_requests
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

grant select, insert on public.referral_earnings to authenticated;
grant select, insert, update on public.payout_requests to authenticated;
grant select, insert, update, delete on public.profiles to authenticated;
grant all on public.referral_earnings to service_role;
grant all on public.payout_requests to service_role;

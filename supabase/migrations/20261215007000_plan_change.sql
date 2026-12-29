alter table public.memberships
  add column if not exists pending_plan text
    check (pending_plan in ('kiu', 'kiu_pro')),
  add column if not exists pending_billing text
    check (pending_billing in ('monthly', 'annual')),
  add column if not exists pending_effective_at timestamptz;

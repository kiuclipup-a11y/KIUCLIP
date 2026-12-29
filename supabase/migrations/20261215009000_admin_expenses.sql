-- Admin KIU (solo superadmin): gastos de servicios del proyecto.
-- El acceso lo controla la API con service role; sin políticas para authenticated.

create table if not exists public.admin_expenses (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  cat text not null default 'Otro gasto',
  amount numeric(10,2) not null check (amount > 0),
  day int not null default 1 check (day between 1 and 28),
  auto boolean not null default true,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.admin_settings (
  id int primary key check (id = 1),
  project_paypal_email text not null default 'finanzas@kiuclip.com',
  auto_expense_enabled boolean not null default true,
  updated_at timestamptz not null default now()
);

insert into public.admin_settings (id)
values (1)
on conflict (id) do nothing;

drop trigger if exists admin_expenses_set_updated_at on public.admin_expenses;
create trigger admin_expenses_set_updated_at before update on public.admin_expenses
  for each row execute function public.set_updated_at();

drop trigger if exists admin_settings_set_updated_at on public.admin_settings;
create trigger admin_settings_set_updated_at before update on public.admin_settings
  for each row execute function public.set_updated_at();

alter table public.admin_expenses enable row level security;
alter table public.admin_settings enable row level security;

grant all on public.admin_expenses to service_role;
grant all on public.admin_settings to service_role;

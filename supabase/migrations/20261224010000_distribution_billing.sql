-- Resultados por plataforma y estado parcial para publicaciones.
alter table public.publications
  add column if not exists platform_results jsonb not null default '{}'::jsonb,
  add column if not exists last_error text;

do $$
begin
  alter table public.publications drop constraint if exists publications_status_check;
  alter table public.publications
    add constraint publications_status_check
    check (status in ('queued', 'scheduled', 'publishing', 'published', 'partial', 'failed', 'canceled'));
exception
  when others then null;
end $$;

-- Idempotencia de webhooks de PayPal: reclamo atómico con reintentos.
alter table public.paypal_webhook_events
  add column if not exists attempts int not null default 0,
  add column if not exists last_error text;

create or replace function public.paypal_webhook_claim(
  p_id text,
  p_event_type text,
  p_resource jsonb
) returns boolean
language plpgsql as $$
declare
  v public.paypal_webhook_events;
begin
  insert into public.paypal_webhook_events (id, event_type, resource)
  values (p_id, p_event_type, coalesce(p_resource, '{}'::jsonb))
  on conflict (id) do nothing;

  select * into v
  from public.paypal_webhook_events
  where id = p_id
  for update;

  if v.processed_at is not null then
    return false;
  end if;

  if v.attempts >= 5 then
    return false;
  end if;

  update public.paypal_webhook_events
     set attempts = v.attempts + 1
   where id = p_id;

  return true;
end;
$$;

create or replace function public.paypal_webhook_finish(
  p_id text,
  p_success boolean,
  p_error text default null
) returns void
language plpgsql as $$
begin
  if p_success then
    update public.paypal_webhook_events
       set processed_at = now(), last_error = null
     where id = p_id;
  else
    update public.paypal_webhook_events
       set last_error = left(coalesce(p_error, 'fallo de procesamiento'), 1000)
     where id = p_id;
  end if;
end;
$$;
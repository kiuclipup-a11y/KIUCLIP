-- Permisos de acceso a tablas para los roles de la aplicación.
-- Sin estos GRANT, Supabase rechaza leer/escribir las tablas vía API
-- aunque las políticas RLS sean correctas.

grant select, insert, update, delete on public.accounts to authenticated;
grant select, insert, update, delete on public.account_members to authenticated;
grant select, insert, update, delete on public.profiles to authenticated;
grant select, insert, update, delete on public.memberships to authenticated;
grant select, insert, update, delete on public.subscriptions to authenticated;
grant select on public.billing_plans to authenticated;
grant select, insert, update, delete on public.payments to authenticated;
grant select, insert, update, delete on public.jobs to authenticated;
grant select, insert, update, delete on public.audit_logs to authenticated;
grant select, insert, update, delete on public.notifications to authenticated;
grant select, insert, update, delete on public.paypal_webhook_events to authenticated;
grant select, insert, update, delete on public.sources to authenticated;
grant select, insert, update, delete on public.capture_sessions to authenticated;
grant select, insert, update, delete on public.clips to authenticated;
grant select, insert, update, delete on public.brand_logos to authenticated;
grant select, insert, update, delete on public.brand_settings to authenticated;

grant all on public.accounts to service_role;
grant all on public.account_members to service_role;
grant all on public.profiles to service_role;
grant all on public.memberships to service_role;
grant all on public.subscriptions to service_role;
grant all on public.billing_plans to service_role;
grant all on public.payments to service_role;
grant all on public.jobs to service_role;
grant all on public.audit_logs to service_role;
grant all on public.notifications to service_role;
grant all on public.paypal_webhook_events to service_role;
grant all on public.sources to service_role;
grant all on public.capture_sessions to service_role;
grant all on public.clips to service_role;
grant all on public.brand_logos to service_role;
grant all on public.brand_settings to service_role;

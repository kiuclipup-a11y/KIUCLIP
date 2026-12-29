-- KIUCLIP ahora captura únicamente mediante URL pública.
-- Se desactivan fuentes OBS antiguas sin borrar los registros del usuario.
update public.sources
set status = 'disconnected', mode = 'URL LINK', url = ''
where mode = 'OBS';

alter table public.sources drop constraint if exists sources_mode_check;
alter table public.sources
  add constraint sources_mode_check check (mode = 'URL LINK');
alter table public.sources drop column if exists obs_server_url;
alter table public.app_settings drop column if exists obs_ws;

-- El director autónomo KIU ya no forma parte del producto.
drop table if exists public.kiu_chat_messages;
drop table if exists public.kiu_events;
drop table if exists public.kiu_productions;

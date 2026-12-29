-- Editor de subtítulos: líneas guardadas por clip y estilo de mayúsculas
-- dentro del estilo global de marca.

alter table public.clips
  add column if not exists subtitle_cues jsonb not null default '[]'::jsonb;

alter table public.brand_settings
  add column if not exists subtitle_caps boolean not null default false;

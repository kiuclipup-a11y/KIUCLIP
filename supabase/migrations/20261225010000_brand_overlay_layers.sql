-- Persistencia de una segunda imagen independiente en la composición de marca.
alter table public.brand_settings
  add column if not exists active_logo_2_id uuid references public.brand_logos(id) on delete set null,
  add column if not exists logo_2_scale int,
  add column if not exists logo_2_x int,
  add column if not exists logo_2_y int;

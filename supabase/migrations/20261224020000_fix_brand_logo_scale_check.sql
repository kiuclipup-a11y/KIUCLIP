-- Permite guardar cualquier tamaño y posición elegidos en Mi marca
-- (el slider usa 10-300%, las esquinas 10-500%, y el canvas 0-100%).
alter table public.brand_settings
  drop constraint if exists brand_settings_logo_scale_check,
  drop constraint if exists brand_settings_logo_x_check,
  drop constraint if exists brand_settings_logo_y_check,
  drop constraint if exists brand_settings_frame_scale_check,
  drop constraint if exists brand_settings_frame_x_check,
  drop constraint if exists brand_settings_frame_y_check,
  drop constraint if exists brand_settings_subtitle_size_check;

alter table public.brand_settings
  add constraint brand_settings_logo_scale_check check (logo_scale between 1 and 1000),
  add constraint brand_settings_logo_x_check check (logo_x between 0 and 1000),
  add constraint brand_settings_logo_y_check check (logo_y between 0 and 1000),
  add constraint brand_settings_frame_scale_check check (frame_scale between 1 and 1000),
  add constraint brand_settings_frame_x_check check (frame_x between 0 and 1000),
  add constraint brand_settings_frame_y_check check (frame_y between 0 and 1000),
  add constraint brand_settings_subtitle_size_check check (subtitle_size between 1 and 200);

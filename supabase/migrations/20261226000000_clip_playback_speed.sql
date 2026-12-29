alter table public.clips
  add column if not exists playback_speed numeric(3, 2) not null default 1.00
  check (playback_speed >= 0.25 and playback_speed <= 4.00);

notify pgrst, 'reload schema';

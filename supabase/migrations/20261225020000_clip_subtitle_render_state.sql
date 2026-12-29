alter table public.clips
  add column if not exists subtitles_burned_at timestamptz;

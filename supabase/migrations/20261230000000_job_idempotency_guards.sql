-- Idempotencia/recuperación de jobs y publicaciones (segura, re-ejecutable).

-- Evita duplicar clips del mismo segmento dentro de una sesión.
create unique index if not exists clips_session_segment_uidx
  on public.clips (session_id, trim_start_sec, trim_end_sec)
  where session_id is not null and trim_start_sec is not null and trim_end_sec is not null;

-- Evita encolar la misma publicación automática de un clip activo más de una vez.
create unique index if not exists publications_auto_clip_active_uidx
  on public.publications (clip_id)
  where auto_publish = true and status in ('queued', 'scheduled', 'publishing', 'published', 'partial');

-- Evita jobs de publicación duplicados para la misma publicación.
create unique index if not exists jobs_publication_publish_uidx
  on public.jobs ((payload->>'publicationId'))
  where type = 'publication_publish' and (payload->>'publicationId') is not null
    and status in ('pending', 'running', 'completed');

-- Evita jobs de generación duplicados para la misma sesión.
create unique index if not exists jobs_clip_generation_session_uidx
  on public.jobs ((payload->>'sessionId'))
  where type = 'clip_generation' and (payload->>'sessionId') is not null
    and status in ('pending', 'running');

-- Ayuda a recovery/consultas de jobs pendientes.
create index if not exists jobs_status_type_created_idx
  on public.jobs (status, type, created_at);

notify pgrst, 'reload schema';

import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase-server";

const REVIEW_STATUSES = ["pending", "approved", "discarded"];
const STATUSES = ["processing", "ready", "failed"];

interface ClipTimingRow {
  duration_sec: number | null;
  trim_start_sec: number | null;
  trim_end_sec: number | null;
}

function numOrUndefined(v: unknown): number | undefined {
  if (v === undefined || v === null || v === "") return undefined;
  const n = Number(v);
  return Number.isFinite(n) ? n : undefined;
}

interface SubtitleCue {
  start: number;
  end: number;
  text: string;
}

function parseSubtitleCues(raw: unknown): SubtitleCue[] | { error: string } {
  if (!Array.isArray(raw)) return { error: "Las líneas de subtítulos no son válidas" };
  if (raw.length > 500) return { error: "El clip supera el máximo de 500 líneas de subtítulos" };
  const cues: SubtitleCue[] = [];
  for (const item of raw) {
    const cue = (item && typeof item === "object" ? item : {}) as Record<string, unknown>;
    const start = Number(cue.start);
    const end = Number(cue.end);
    const text = typeof cue.text === "string" ? cue.text.trim().slice(0, 200) : "";
    if (
      !Number.isFinite(start) ||
      !Number.isFinite(end) ||
      start < 0 ||
      end <= start ||
      !text
    ) {
      return { error: "Cada línea debe tener inicio, fin válido y texto" };
    }
    cues.push({ start, end, text });
  }
  cues.sort((a, b) => a.start - b.start);
  return cues;
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const updates: Record<string, unknown> = {};

  if (typeof body.title === "string") updates.title = body.title.trim();
  if (typeof body.notes === "string") updates.notes = body.notes;
  if (typeof body.reviewStatus === "string") {
    if (!REVIEW_STATUSES.includes(body.reviewStatus)) {
      return NextResponse.json({ error: "Estado de revisión inválido" }, { status: 400 });
    }
    updates.review_status = body.reviewStatus;
  }
  if (typeof body.status === "string") {
    if (!STATUSES.includes(body.status)) {
      return NextResponse.json({ error: "Estado inválido" }, { status: 400 });
    }
    updates.status = body.status;
  }
  const rawTrimStart = body.trimStartSec;
  const rawTrimEnd = body.trimEndSec;
  const hasTrim =
    (rawTrimStart !== undefined && rawTrimStart !== null) ||
    (rawTrimEnd !== undefined && rawTrimEnd !== null);
  const trimStart = numOrUndefined(rawTrimStart);
  const trimEnd = numOrUndefined(rawTrimEnd);
  if (
    (rawTrimStart !== undefined && rawTrimStart !== null && trimStart === undefined) ||
    (rawTrimEnd !== undefined && rawTrimEnd !== null && trimEnd === undefined)
  ) {
    return NextResponse.json({ error: "Los tiempos de recorte deben ser números" }, { status: 400 });
  }

  const hasCues = body.subtitleCues !== undefined;
  const needsCurrent = hasTrim || hasCues;

  let current: ClipTimingRow | null = null;

  if (needsCurrent) {
    const { data, error } = await supabase
      .from("clips")
      .select("duration_sec, trim_start_sec, trim_end_sec")
      .eq("id", id)
      .eq("user_id", user.id)
      .maybeSingle();
    if (error) {
      return NextResponse.json({ error: "No se pudo consultar el clip" }, { status: 500 });
    }
    if (!data) {
      return NextResponse.json({ error: "Clip no encontrado" }, { status: 404 });
    }
    current = data as ClipTimingRow;
  }

  const duration = current?.duration_sec == null ? Number.NaN : Number(current.duration_sec);
  const durationFinite = Number.isFinite(duration) && duration > 0;

  if (hasTrim) {
    const start = trimStart ?? Number(current?.trim_start_sec ?? 0);
    const end =
      trimEnd ??
      (current?.trim_end_sec == null ? Number.NaN : Number(current.trim_end_sec));
    if (!Number.isFinite(start) || !Number.isFinite(end)) {
      return NextResponse.json({ error: "El recorte no es válido" }, { status: 400 });
    }

    let clampedStart = Math.max(0, start);
    let clampedEnd = Math.max(0, end);
    if (durationFinite) {
      clampedStart = Math.min(duration, clampedStart);
      clampedEnd = Math.min(duration, clampedEnd);
    }

    if (clampedEnd <= clampedStart) {
      if (durationFinite && clampedStart < duration) {
        clampedEnd = Math.min(duration, clampedStart + 0.5);
      } else {
        return NextResponse.json({ error: "El recorte no es válido" }, { status: 400 });
      }
    }

    updates.trim_start_sec = clampedStart;
    updates.trim_end_sec = clampedEnd;
  }

  if (body.playbackSpeed !== undefined && body.playbackSpeed !== null) {
    const speed = Number(body.playbackSpeed);
    if (!Number.isFinite(speed)) {
      return NextResponse.json({ error: "La velocidad de reproducción debe ser un número" }, { status: 400 });
    }
    updates.playback_speed = Math.min(4, Math.max(0.25, speed));
  }
  if (hasCues) {
    const parsed = parseSubtitleCues(body.subtitleCues);
    if ("error" in parsed) {
      return NextResponse.json({ error: parsed.error }, { status: 400 });
    }
    const cues = durationFinite
      ? parsed
          .map((cue) => ({
            ...cue,
            start: Math.min(duration, Math.max(0, cue.start)),
            end: Math.min(duration, Math.max(0, cue.end)),
          }))
          .filter((cue) => cue.end > cue.start && cue.start < duration)
      : parsed;
    updates.subtitle_cues = cues;
    updates.subtitles_burned_at = null;
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ error: "Sin cambios" }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("clips")
    .update(updates)
    .eq("id", id)
    .eq("user_id", user.id)
    .select("*")
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: "No se pudo actualizar el clip" }, { status: 500 });
  }
  if (!data) {
    return NextResponse.json({ error: "Clip no encontrado" }, { status: 404 });
  }

  return NextResponse.json({ clip: data });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const { error } = await supabase
    .from("clips")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return NextResponse.json({ error: "No se pudo borrar el clip" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}

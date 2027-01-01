import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { isAllowedClipFileUrl, parseMediaUrl } from "@/lib/media-storage";

interface ClipInput {
  title: string;
  fileUrl: string;
  thumbnailUrl: string;
  durationSec: number | null;
  trimStartSec: number;
  trimEndSec: number | null;
  width: number | null;
  height: number | null;
}

export function parseClipInput(raw: unknown, index: number): ClipInput | { error: string } {
  const body = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const fileUrl = typeof body.fileUrl === "string" ? body.fileUrl.trim() : "";
  if (!fileUrl) return { error: `El clip ${index + 1} no tiene archivo (fileUrl)` };
  if (!parseMediaUrl(fileUrl)) {
    try {
      new URL(fileUrl);
    } catch {
      return { error: `La URL del clip ${index + 1} no es válida` };
    }
  }

  const num = (v: unknown) => {
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  };
  const durationSec = num(body.durationSec);
  const trimStartSec = num(body.trimStartSec) ?? 0;
  const trimEndSec = num(body.trimEndSec);
  if (trimStartSec < 0 || (trimEndSec !== null && trimEndSec <= trimStartSec)) {
    return { error: `Los tiempos de recorte del clip ${index + 1} no son válidos` };
  }

  return {
    title: typeof body.title === "string" ? body.title.trim() : "",
    fileUrl,
    thumbnailUrl: typeof body.thumbnailUrl === "string" ? body.thumbnailUrl.trim() : "",
    durationSec,
    trimStartSec,
    trimEndSec,
    width: num(body.width),
    height: num(body.height),
  };
}

export async function GET(request: Request) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const url = new URL(request.url);
  const sessionId = url.searchParams.get("sessionId") || "";
  const sourceId = url.searchParams.get("sourceId") || "";
  const limitParam = Number(url.searchParams.get("limit") ?? 50);
  const limit = Number.isFinite(limitParam)
    ? Math.min(Math.max(Math.floor(limitParam), 1), 100)
    : 50;

  let query = supabase
    .from("clips")
    .select("*, source:source_id(name, mode)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: true })
    .limit(limit);

  if (sessionId) query = query.eq("session_id", sessionId);
  if (sourceId) query = query.eq("source_id", sourceId);

  const { data, error } = await query;
  if (error) {
    return NextResponse.json(
      { error: "No se pudieron cargar los clips" },
      { status: 500 }
    );
  }

  return NextResponse.json({ clips: data ?? [] });
}

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const sessionId = typeof body.sessionId === "string" ? body.sessionId : "";
  if (!sessionId) {
    return NextResponse.json({ error: "Falta la sesión de captura" }, { status: 400 });
  }

  const parsed = parseClipInput(body, 0);
  if ("error" in parsed) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }
  if (!(await isAllowedClipFileUrl(parsed.fileUrl))) {
    return NextResponse.json({ error: "La URL del archivo no es segura" }, { status: 400 });
  }

  const { data: session } = await supabase
    .from("capture_sessions")
    .select("id, source_id, account_id")
    .eq("id", sessionId)
    .eq("user_id", user.id)
    .maybeSingle();
  if (!session) {
    return NextResponse.json({ error: "Sesión no encontrada" }, { status: 404 });
  }

  const { data, error } = await supabase
    .from("clips")
    .insert({
      user_id: user.id,
      account_id: session.account_id ?? null,
      source_id: session.source_id,
      session_id: session.id,
      title: parsed.title,
      file_url: parsed.fileUrl,
      thumbnail_url: parsed.thumbnailUrl,
      duration_sec: parsed.durationSec,
      trim_start_sec: parsed.trimStartSec,
      trim_end_sec: parsed.trimEndSec,
      width: parsed.width,
      height: parsed.height,
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: "No se pudo registrar el clip" }, { status: 500 });
  }

  return NextResponse.json({ clip: data }, { status: 201 });
}

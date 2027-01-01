import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { parseClipInput } from "@/app/api/clips/route";
import { isAllowedClipFileUrl } from "@/lib/media-storage";

export async function POST(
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

  const body = (await request.json().catch(() => ({}))) as {
    clips?: unknown[];
  };
  const rawClips = Array.isArray(body.clips) ? body.clips : [];
  if (rawClips.length === 0) {
    return NextResponse.json(
      { error: "La entrega necesita al menos un clip" },
      { status: 400 }
    );
  }

  const parsed: ReturnType<typeof parseClipInput>[] = [];
  for (let i = 0; i < rawClips.length; i++) {
    const p = parseClipInput(rawClips[i], i);
    if ("error" in p) {
      return NextResponse.json({ error: p.error }, { status: 400 });
    }
    if (!(await isAllowedClipFileUrl(p.fileUrl))) {
      return NextResponse.json(
        { error: `La URL del clip ${i + 1} no es segura` },
        { status: 400 }
      );
    }
    parsed.push(p);
  }

  const { data: session } = await supabase
    .from("capture_sessions")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();
  if (!session) {
    return NextResponse.json({ error: "Sesión no encontrada" }, { status: 404 });
  }
  if (session.status === "delivered") {
    return NextResponse.json({ error: "Esta sesión ya fue entregada" }, { status: 409 });
  }
  if (session.status !== "capturing" && session.status !== "editing") {
    return NextResponse.json(
      { error: `No se puede entregar una sesión ${session.status}` },
      { status: 400 }
    );
  }

  const rows = (
    parsed.filter((p) => "fileUrl" in p) as Array<{
      title: string;
      fileUrl: string;
      thumbnailUrl: string;
      durationSec: number | null;
      trimStartSec: number;
      trimEndSec: number | null;
      width: number | null;
      height: number | null;
    }>
  ).map((p) => ({
    user_id: user.id,
    account_id: session.account_id ?? null,
    source_id: session.source_id,
    session_id: session.id,
    title: p.title,
    file_url: p.fileUrl,
    thumbnail_url: p.thumbnailUrl,
    duration_sec: p.durationSec,
    trim_start_sec: p.trimStartSec,
    trim_end_sec: p.trimEndSec,
    width: p.width,
    height: p.height,
  }));

  const { data: clips, error: clipsError } = await supabase
    .from("clips")
    .insert(rows)
    .select("*");

  if (clipsError) {
    return NextResponse.json(
      { error: "No se pudieron registrar los clips entregados" },
      { status: 500 }
    );
  }

  const { data: updated, error: sessionError } = await supabase
    .from("capture_sessions")
    .update({ status: "delivered", finished_at: new Date().toISOString() })
    .eq("id", id)
    .eq("user_id", user.id)
    .select("*")
    .maybeSingle();

  if (sessionError || !updated) {
    return NextResponse.json(
      { error: "Los clips se registraron pero no se pudo cerrar la entrega" },
      { status: 500 }
    );
  }

  return NextResponse.json({ session: updated, clips: clips ?? [] });
}

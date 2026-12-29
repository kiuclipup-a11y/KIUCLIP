import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { processSession } from "@/lib/clip-engine";

export const maxDuration = 900;

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = (await request.json().catch(() => ({}))) as {
    incremental?: boolean;
  };
  const incremental = body.incremental === true;
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const { data: session } = await supabase
    .from("capture_sessions")
    .select("id, status")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();
  if (!session) {
    return NextResponse.json({ error: "Sesión no encontrada" }, { status: 404 });
  }
  if (session.status !== "capturing" && session.status !== "editing") {
    return NextResponse.json(
      { error: `No se puede procesar una sesión ${session.status}` },
      { status: 409 }
    );
  }

  const result = await processSession(id, { incremental });

  switch (result.mode) {
    case "completed":
      return NextResponse.json({
        mode: "completed" as const,
        clips: result.clips,
        totalClips: result.totalClips,
        status: "delivered",
      });
    case "generated":
      return NextResponse.json({
        mode: "generated" as const,
        clips: result.clips,
        totalClips: result.totalClips,
        status: "capturing",
      });
    case "waiting":
      return NextResponse.json({
        mode: "waiting" as const,
        status: "capturing",
      });
    case "queued":
      return NextResponse.json({
        mode: "queued" as const,
        jobId: result.jobId,
        status: incremental ? "capturing" : "editing",
      });
    case "failed":
      if (incremental) {
        return NextResponse.json({
          mode: "failed" as const,
          error: result.error,
          status: "capturing",
        });
      }
      return NextResponse.json(
        { mode: "failed" as const, error: result.error, status: "failed" },
        { status: 500 }
      );
    case "not-found":
      return NextResponse.json({ error: "Sesión no encontrada" }, { status: 404 });
    case "source-not-found":
      return NextResponse.json({ error: "Fuente no encontrada" }, { status: 404 });
    case "invalid-status":
      return NextResponse.json(
        { error: `No se puede procesar una sesión ${result.status}` },
        { status: 409 }
      );
    default:
      return NextResponse.json({ error: "No se pudo procesar la sesión" }, { status: 500 });
  }
}

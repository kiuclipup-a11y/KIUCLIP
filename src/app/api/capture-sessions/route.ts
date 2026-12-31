import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase-server";

export async function GET(request: Request) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const url = new URL(request.url);
  const active = url.searchParams.get("active") === "1";
  const statusParam = url.searchParams.get("status") || "";
  const limitParam = Number(url.searchParams.get("limit") ?? 20);
  const limit = Number.isFinite(limitParam)
    ? Math.min(Math.max(Math.floor(limitParam), 1), 50)
    : 20;

  let query = supabase
    .from("capture_sessions")
    .select("*")
    .eq("user_id", user.id)
    .order("started_at", { ascending: false })
    .limit(limit);

  if (active) {
    // Una captura activa solo es real si su fuente sigue conectada.
    const { data: connectedSources } = await supabase
      .from("sources")
      .select("id")
      .eq("user_id", user.id)
      .eq("status", "connected");
    const connectedIds = (connectedSources ?? []).map((s) => s.id);
    if (connectedIds.length === 0) {
      return NextResponse.json({ sessions: [] });
    }
    query = query
      .in("status", ["capturing", "editing"])
      .in("source_id", connectedIds);
  } else if (
    ["capturing", "editing", "delivered", "failed", "canceled"].includes(
      statusParam
    )
  ) {
    query = query.eq("status", statusParam);
  }

  const { data, error } = await query;
  if (error) {
    return NextResponse.json(
      { error: "No se pudieron cargar las sesiones" },
      { status: 500 }
    );
  }

  return NextResponse.json({ sessions: data ?? [] });
}

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const body = (await request.json().catch(() => ({}))) as {
    sourceId?: string;
  };
  const sourceId = typeof body.sourceId === "string" ? body.sourceId : "";
  if (!sourceId) {
    return NextResponse.json({ error: "Falta la fuente" }, { status: 400 });
  }

  const { data: source } = await supabase
    .from("sources")
    .select("*")
    .eq("id", sourceId)
    .eq("user_id", user.id)
    .maybeSingle();
  if (!source) {
    return NextResponse.json({ error: "Fuente no encontrada" }, { status: 404 });
  }

  // Una captura activa por fuente; varias fuentes pueden capturar a la vez.
  const { data: activeForSource } = await supabase
    .from("capture_sessions")
    .select("*")
    .eq("user_id", user.id)
    .eq("source_id", source.id)
    .in("status", ["capturing", "editing"])
    .order("started_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (activeForSource) {
    return NextResponse.json({ session: activeForSource });
  }

  const { data, error } = await supabase
    .from("capture_sessions")
    .insert({
      user_id: user.id,
      account_id: source.account_id ?? null,
      source_id: source.id,
      status: "capturing",
      clip_count_target: source.clip_count,
      quality: source.quality,
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json(
      { error: "No se pudo iniciar la captura" },
      { status: 500 }
    );
  }

  return NextResponse.json({ session: data }, { status: 201 });
}

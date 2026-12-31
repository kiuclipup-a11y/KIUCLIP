import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { validateSourceInput, SOURCE_QUALITIES } from "../route";

const STATUSES = ["connecting", "connected", "disconnected", "error"];

async function cancelActiveSessionsForSource(
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>,
  sourceId: string,
  userId: string
): Promise<void> {
  await supabase
    .from("capture_sessions")
    .update({
      status: "canceled",
      finished_at: new Date().toISOString(),
      error: "Fuente desconectada",
    })
    .eq("source_id", sourceId)
    .eq("user_id", userId)
    .in("status", ["capturing", "editing"]);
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

  const body = (await request.json().catch(() => ({}))) as Record<
    string,
    unknown
  >;

  const updates: Record<string, unknown> = {};

  if (typeof body.status === "string") {
    if (!STATUSES.includes(body.status)) {
      return NextResponse.json({ error: "Estado inválido" }, { status: 400 });
    }
    updates.status = body.status;
  }

  const touchesConfig =
    body.name !== undefined ||
    body.mode !== undefined ||
    body.url !== undefined ||
    body.quality !== undefined ||
    body.clipCount !== undefined ||
    body.minDuration !== undefined ||
    body.maxDuration !== undefined;

  if (touchesConfig) {
    const { data: current } = await supabase
      .from("sources")
      .select("*")
      .eq("id", id)
      .eq("user_id", user.id)
      .maybeSingle();
    if (!current) {
      return NextResponse.json({ error: "Fuente no encontrada" }, { status: 404 });
    }

    const validation = validateSourceInput({
      name: body.name ?? current.name,
      mode: body.mode ?? current.mode,
      url: body.url ?? current.url,
      quality: body.quality ?? current.quality,
      clipCount: body.clipCount ?? current.clip_count,
      minDuration: body.minDuration ?? current.min_duration_sec,
      maxDuration: body.maxDuration ?? current.max_duration_sec,
    });
    if ("error" in validation) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }
    const v = validation.value;
    updates.name = v.name;
    updates.mode = v.mode;
    updates.url = v.url;
    updates.quality = v.quality;
    updates.clip_count = v.clipCount;
    updates.min_duration_sec = v.minDuration;
    updates.max_duration_sec = v.maxDuration;
  } else if (
    typeof body.quality === "string" &&
    !(SOURCE_QUALITIES as readonly string[]).includes(body.quality)
  ) {
    return NextResponse.json({ error: "Calidad inválida" }, { status: 400 });
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ error: "Sin cambios" }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("sources")
    .update(updates)
    .eq("id", id)
    .eq("user_id", user.id)
    .select("*")
    .maybeSingle();

  if (error) {
    return NextResponse.json(
      { error: "No se pudo actualizar la fuente" },
      { status: 500 }
    );
  }
  if (!data) {
    return NextResponse.json({ error: "Fuente no encontrada" }, { status: 404 });
  }

  if (data.status === "disconnected") {
    await cancelActiveSessionsForSource(supabase, id, user.id);
  }

  return NextResponse.json({ source: data });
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

  // Si la fuente ya tiene clips o sesiones, desconectar NO la borra:
  // solo pasa a "disconnected" para que sus clips queden guardados en su carpeta.
  const [{ count: clipCount }, { count: sessionCount }] = await Promise.all([
    supabase
      .from("clips")
      .select("id", { count: "exact", head: true })
      .eq("source_id", id)
      .eq("user_id", user.id),
    supabase
      .from("capture_sessions")
      .select("id", { count: "exact", head: true })
      .eq("source_id", id)
      .eq("user_id", user.id),
  ]);

  if ((clipCount ?? 0) > 0 || (sessionCount ?? 0) > 0) {
    const { error: updateError } = await supabase
      .from("sources")
      .update({ status: "disconnected" })
      .eq("id", id)
      .eq("user_id", user.id);
    if (updateError) {
      return NextResponse.json(
        { error: "No se pudo desconectar la fuente" },
        { status: 500 }
      );
    }
    await cancelActiveSessionsForSource(supabase, id, user.id);
    return NextResponse.json({ ok: true, disconnected: true });
  }

  const { error } = await supabase
    .from("sources")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return NextResponse.json(
      { error: "No se pudo desconectar la fuente" },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true });
}

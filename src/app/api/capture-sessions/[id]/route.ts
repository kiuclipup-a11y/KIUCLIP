import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase-server";

const STATUSES = ["capturing", "editing", "delivered", "failed", "canceled"];

const TRANSITIONS: Record<string, string[]> = {
  capturing: ["editing", "delivered", "failed", "canceled"],
  editing: ["delivered", "failed", "canceled"],
  delivered: [],
  failed: [],
  canceled: [],
};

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

  const body = (await request.json().catch(() => ({}))) as {
    status?: string;
    error?: string;
  };
  const status = typeof body.status === "string" ? body.status : "";
  if (!STATUSES.includes(status)) {
    return NextResponse.json({ error: "Estado inválido" }, { status: 400 });
  }

  const { data: current } = await supabase
    .from("capture_sessions")
    .select("status")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();
  if (!current) {
    return NextResponse.json({ error: "Sesión no encontrada" }, { status: 404 });
  }

  const allowed = TRANSITIONS[current.status as string] || [];
  if (!allowed.includes(status)) {
    return NextResponse.json(
      { error: `No se puede pasar de ${current.status} a ${status}` },
      { status: 400 }
    );
  }

  const updates: Record<string, unknown> = { status };
  if (status === "delivered" || status === "failed" || status === "canceled") {
    updates.finished_at = new Date().toISOString();
  }
  if (typeof body.error === "string") updates.error = body.error;

  const { data, error } = await supabase
    .from("capture_sessions")
    .update(updates)
    .eq("id", id)
    .eq("user_id", user.id)
    .select("*")
    .maybeSingle();

  if (error) {
    return NextResponse.json(
      { error: "No se pudo actualizar la sesión" },
      { status: 500 }
    );
  }

  return NextResponse.json({ session: data });
}

import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase-server";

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
  if (body.status !== "canceled") {
    return NextResponse.json({ error: "Acción no válida" }, { status: 400 });
  }

  const { data: publication } = await supabase
    .from("publications")
    .select("id, status")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();
  if (!publication) {
    return NextResponse.json({ error: "Publicación no encontrada" }, { status: 404 });
  }
  if (publication.status !== "queued" && publication.status !== "scheduled") {
    return NextResponse.json(
      { error: "Esta publicación ya no se puede cancelar" },
      { status: 409 }
    );
  }

  const { error } = await supabase
    .from("publications")
    .update({ status: "canceled" })
    .eq("id", id)
    .eq("user_id", user.id);
  if (error) {
    console.error("publication cancel failed:", error);
    return NextResponse.json(
      { error: "No se pudo cancelar la publicación" },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true, id, status: "canceled" });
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
    .from("publications")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    console.error("publication delete failed:", error);
    return NextResponse.json(
      { error: "No se pudo eliminar la publicación" },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true, id });
}

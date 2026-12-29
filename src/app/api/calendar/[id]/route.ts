import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase-server";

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

  const { data: publication } = await supabase
    .from("publications")
    .select("id, status")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();
  if (!publication) {
    return NextResponse.json({ error: "Horario no encontrado" }, { status: 404 });
  }
  if (publication.status !== "scheduled" && publication.status !== "queued") {
    return NextResponse.json(
      { error: "Este horario ya no se puede quitar" },
      { status: 409 }
    );
  }

  const { error } = await supabase
    .from("publications")
    .update({ status: "canceled" })
    .eq("id", id)
    .eq("user_id", user.id);
  if (error) {
    console.error("calendar entry cancel failed:", error);
    return NextResponse.json(
      { error: "No se pudo quitar del calendario" },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true, id, status: "canceled" });
}

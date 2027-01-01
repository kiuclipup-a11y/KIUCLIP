import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { removeMedia } from "@/lib/media-storage";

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

  const { data: logo } = await supabase
    .from("brand_logos")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();
  if (!logo) {
    // El registro ya fue borrado (por ejemplo, desde Supabase): limpiar el archivo
    // y responder OK para que la interfaz pueda quitar la marca sin quedarse atascada.
    await removeMedia("branding", [`${user.id}/${id}.png`]);
    return NextResponse.json({ ok: true, alreadyDeleted: true });
  }

  const { error } = await supabase
    .from("brand_logos")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);
  if (error) {
    return NextResponse.json({ error: "No se pudo borrar el logo" }, { status: 500 });
  }

  await removeMedia("branding", [logo.storage_path as string]);

  return NextResponse.json({ ok: true });
}

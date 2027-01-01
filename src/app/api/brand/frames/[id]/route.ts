import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { createSupabaseAdminClient } from "@/lib/supabase-admin";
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

  const admin = createSupabaseAdminClient();
  const { data: frame } = await admin
    .from("brand_frames")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();
  if (!frame) {
    return NextResponse.json({ error: "Marco no encontrado" }, { status: 404 });
  }

  const { error } = await admin
    .from("brand_frames")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);
  if (error) {
    return NextResponse.json({ error: "No se pudo borrar el marco" }, { status: 500 });
  }

  await removeMedia("branding", [String(frame.storage_path)]);

  return NextResponse.json({ ok: true });
}
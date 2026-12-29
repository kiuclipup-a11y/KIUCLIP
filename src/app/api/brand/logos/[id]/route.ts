import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { createSupabaseAdminClient } from "@/lib/supabase-admin";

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
    return NextResponse.json({ error: "Logo no encontrado" }, { status: 404 });
  }

  const { error } = await supabase
    .from("brand_logos")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);
  if (error) {
    return NextResponse.json({ error: "No se pudo borrar el logo" }, { status: 500 });
  }

  const admin = createSupabaseAdminClient();
  await admin.storage.from("branding").remove([logo.storage_path as string]);

  return NextResponse.json({ ok: true });
}

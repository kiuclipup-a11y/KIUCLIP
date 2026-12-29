import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { getEntitlementForUser } from "@/lib/account";

export async function PUT(request: Request) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const entitlement = await getEntitlementForUser(user, supabase);
  if (entitlement.plan !== "kiu_pro" && !entitlement.superadmin) {
    return NextResponse.json(
      { error: "La auto-publicación requiere plan Kiu Pro" },
      { status: 403 }
    );
  }
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const sourceId = typeof body.sourceId === "string" ? body.sourceId.trim() : "";
  if (!sourceId) {
    return NextResponse.json({ error: "Falta la carpeta" }, { status: 400 });
  }
  const autoActive = body.autoActive === true;

  const { data: source } = await supabase
    .from("sources")
    .select("id")
    .eq("id", sourceId)
    .eq("user_id", user.id)
    .maybeSingle();
  if (!source) {
    return NextResponse.json({ error: "La carpeta no existe" }, { status: 404 });
  }

  const { data: membership } = await supabase
    .from("memberships")
    .select("account_id")
    .eq("user_id", user.id)
    .maybeSingle();

  const { error } = await supabase.from("cal_folder_settings").upsert(
    {
      user_id: user.id,
      account_id: membership?.account_id ?? null,
      source_id: sourceId,
      auto_active: autoActive,
    },
    { onConflict: "user_id,source_id" }
  );
  if (error) {
    console.error("calendar folder settings save failed:", error);
    return NextResponse.json(
      { error: "No se pudo guardar la auto-publicación de la carpeta" },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true, sourceId, autoActive });
}

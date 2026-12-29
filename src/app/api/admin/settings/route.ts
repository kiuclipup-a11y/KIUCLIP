import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { createSupabaseAdminClient } from "@/lib/supabase-admin";
import { isSuperadmin } from "@/lib/account";

export async function PUT(request: Request) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }
  if (!isSuperadmin(user)) {
    return NextResponse.json(
      { error: "Solo el superadmin puede cambiar estos ajustes." },
      { status: 403 }
    );
  }

  const body = (await request.json().catch(() => ({}))) as {
    projectPaypalEmail?: string;
    autoEnabled?: boolean;
  };
  const update: Record<string, unknown> = {};
  if (typeof body.projectPaypalEmail === "string") {
    const email = body.projectPaypalEmail.trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      return NextResponse.json(
        { error: "Ingresa un correo PayPal válido" },
        { status: 400 }
      );
    }
    update.project_paypal_email = email;
  }
  if (typeof body.autoEnabled === "boolean") {
    update.auto_expense_enabled = body.autoEnabled;
  }
  if (Object.keys(update).length === 0) {
    return NextResponse.json({ error: "Sin cambios" }, { status: 400 });
  }

  const admin = createSupabaseAdminClient();
  const { error } = await admin
    .from("admin_settings")
    .upsert({ id: 1, ...update }, { onConflict: "id" });
  if (error) {
    return NextResponse.json({ error: "No se pudo guardar el ajuste" }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}

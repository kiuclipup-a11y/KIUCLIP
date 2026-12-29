import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { createSupabaseAdminClient } from "@/lib/supabase-admin";
import { isSuperadmin } from "@/lib/account";

const EXPENSE_CATEGORIES = [
  "Base de datos",
  "Internet y red",
  "GPU / Cómputo",
  "Almacenamiento / CDN",
  "APIs / Correo",
  "Otro gasto",
] as const;

async function requireSuperadmin() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { error: NextResponse.json({ error: "No autenticado" }, { status: 401 }) };
  }
  if (!isSuperadmin(user)) {
    return {
      error: NextResponse.json(
        { error: "Solo el superadmin puede gestionar gastos." },
        { status: 403 }
      ),
    };
  }
  return { user, admin: createSupabaseAdminClient() };
}

export async function GET() {
  const auth = await requireSuperadmin();
  if ("error" in auth) return auth.error;

  const [{ data: expenses }, { data: settings }] = await Promise.all([
    auth.admin
      .from("admin_expenses")
      .select("id, name, cat, amount, day, auto, paid_at")
      .order("created_at", { ascending: false }),
    auth.admin
      .from("admin_settings")
      .select("project_paypal_email, auto_expense_enabled")
      .eq("id", 1)
      .maybeSingle(),
  ]);

  return NextResponse.json({
    expenses: expenses ?? [],
    projectPaypalEmail: settings?.project_paypal_email || "finanzas@kiuclip.com",
    autoEnabled: settings ? settings.auto_expense_enabled !== false : true,
  });
}

export async function POST(request: Request) {
  const auth = await requireSuperadmin();
  if ("error" in auth) return auth.error;

  const body = (await request.json().catch(() => ({}))) as {
    name?: string;
    cat?: string;
    amount?: number;
    day?: number;
  };
  const name = (body.name || "").trim();
  const amount = Number(body.amount);
  const day = Math.min(28, Math.max(1, Math.floor(Number(body.day) || 1)));
  const cat = (EXPENSE_CATEGORIES as readonly string[]).includes(body.cat || "")
    ? (body.cat as string)
    : "Otro gasto";

  if (!name || !(amount > 0)) {
    return NextResponse.json(
      { error: "Ingresa nombre del servicio y monto mensual válido" },
      { status: 400 }
    );
  }

  const { error } = await auth.admin.from("admin_expenses").insert({
    name,
    cat,
    amount,
    day,
    auto: true,
    paid_at: null,
  });
  if (error) {
    return NextResponse.json({ error: "No se pudo vincular el gasto" }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}

export async function PATCH(request: Request) {
  const auth = await requireSuperadmin();
  if ("error" in auth) return auth.error;

  const body = (await request.json().catch(() => ({}))) as {
    id?: string;
    auto?: boolean;
    paid?: boolean;
  };
  if (!body.id) {
    return NextResponse.json({ error: "Falta el gasto" }, { status: 400 });
  }

  const update: Record<string, unknown> = {};
  if (typeof body.auto === "boolean") update.auto = body.auto;
  if (body.paid === true) update.paid_at = new Date().toISOString();
  if (Object.keys(update).length === 0) {
    return NextResponse.json({ error: "Sin cambios" }, { status: 400 });
  }

  const { error } = await auth.admin
    .from("admin_expenses")
    .update(update)
    .eq("id", body.id);
  if (error) {
    return NextResponse.json({ error: "No se pudo actualizar el gasto" }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  const auth = await requireSuperadmin();
  if ("error" in auth) return auth.error;

  const body = (await request.json().catch(() => ({}))) as { id?: string };
  if (!body.id) {
    return NextResponse.json({ error: "Falta el gasto" }, { status: 400 });
  }

  const { error } = await auth.admin
    .from("admin_expenses")
    .delete()
    .eq("id", body.id);
  if (error) {
    return NextResponse.json({ error: "No se pudo quitar el gasto" }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}

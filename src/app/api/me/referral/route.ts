import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { createSupabaseAdminClient } from "@/lib/supabase-admin";
import {
  PAYOUT_METHODS,
  getReferralSummary,
  type PayoutMethod,
} from "@/lib/referral";

async function requireUser() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

export async function GET() {
  const user = await requireUser();
  if (!user) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const admin = createSupabaseAdminClient();
  const summary = await getReferralSummary(admin, user.id);
  return NextResponse.json(summary);
}

export async function PUT(request: Request) {
  const user = await requireUser();
  if (!user) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const body = (await request.json().catch(() => ({}))) as {
    method?: string;
    account?: string;
  };
  const method = body.method as PayoutMethod;
  const account = (body.account || "").trim();

  if (!(PAYOUT_METHODS as readonly string[]).includes(method)) {
    return NextResponse.json({ error: "Vía de cobro inválida" }, { status: 400 });
  }
  if (account.length < 3) {
    return NextResponse.json(
      { error: "Ingresa tu cuenta de cobro" },
      { status: 400 }
    );
  }
  if (method === "PayPal" && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(account)) {
    return NextResponse.json(
      { error: "Ingresa un correo de PayPal válido" },
      { status: 400 }
    );
  }

  const admin = createSupabaseAdminClient();
  const { error } = await admin
    .from("profiles")
    .upsert(
      { user_id: user.id, payout_method: method, payout_account: account },
      { onConflict: "user_id" }
    );
  if (error) {
    return NextResponse.json(
      { error: "No se pudo guardar el método de cobro" },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true });
}

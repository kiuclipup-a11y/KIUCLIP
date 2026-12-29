import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { createSupabaseAdminClient } from "@/lib/supabase-admin";
import {
  getEntitlementForUser,
  isBilling,
  isPlan,
  type Billing,
  type Plan,
} from "@/lib/account";

async function requireUser() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return { supabase, user };
}

function normalizeBilling(value: unknown): Billing | null {
  if (value === "anual" || value === "annual") return "annual";
  if (value === "mensual" || value === "monthly") return "monthly";
  return isBilling(value) ? value : null;
}

export async function POST(request: Request) {
  const { supabase, user } = await requireUser();
  if (!user) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const entitlement = await getEntitlementForUser(user, supabase);
  if (entitlement.superadmin) {
    return NextResponse.json(
      { error: "Las cuentas administradoras no pagan ni cambian de plan." },
      { status: 403 }
    );
  }
  if (entitlement.status !== "active" || !entitlement.entitled) {
    return NextResponse.json(
      {
        error:
          "Necesitas una suscripción activa para programar un cambio. Actívala primero.",
      },
      { status: 400 }
    );
  }
  if (!entitlement.currentPeriodEnd) {
    return NextResponse.json(
      { error: "No encontramos la fecha de fin de tu periodo actual." },
      { status: 400 }
    );
  }

  const body = (await request.json().catch(() => ({}))) as {
    plan?: string;
    billing?: string;
  };
  const plan: Plan | null = isPlan(body.plan) ? body.plan : null;
  const billing = normalizeBilling(body.billing);
  if (!plan || !billing) {
    return NextResponse.json({ error: "Plan o ciclo inválido" }, { status: 400 });
  }
  if (plan === entitlement.plan && billing === entitlement.billing) {
    return NextResponse.json(
      { error: "Ese ya es tu plan y ciclo actual." },
      { status: 400 }
    );
  }

  const admin = createSupabaseAdminClient();
  const { error } = await admin
    .from("memberships")
    .update({
      pending_plan: plan,
      pending_billing: billing,
      pending_effective_at: entitlement.currentPeriodEnd,
    })
    .eq("user_id", user.id);
  if (error) {
    return NextResponse.json(
      { error: "No se pudo guardar el cambio programado" },
      { status: 500 }
    );
  }

  return NextResponse.json({
    ok: true,
    pendingPlan: plan,
    pendingBilling: billing,
    pendingEffectiveAt: entitlement.currentPeriodEnd,
  });
}

export async function DELETE() {
  const { user } = await requireUser();
  if (!user) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const admin = createSupabaseAdminClient();
  const { error } = await admin
    .from("memberships")
    .update({
      pending_plan: null,
      pending_billing: null,
      pending_effective_at: null,
    })
    .eq("user_id", user.id);
  if (error) {
    return NextResponse.json(
      { error: "No se pudo cancelar el cambio programado" },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true });
}

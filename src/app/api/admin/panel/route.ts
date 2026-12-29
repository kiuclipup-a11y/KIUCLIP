import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { createSupabaseAdminClient } from "@/lib/supabase-admin";
import {
  isSuperadmin,
  priceFor,
  type Billing,
  type Plan,
} from "@/lib/account";

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export async function GET() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }
  if (!isSuperadmin(user)) {
    return NextResponse.json(
      { error: "Solo el superadmin puede ver Admin KIU." },
      { status: 403 }
    );
  }

  const admin = createSupabaseAdminClient();
  const [profilesRes, membershipsRes, paymentsRes, authUsersRes] =
    await Promise.all([
      admin.from("profiles").select("user_id, display_name, email").limit(500),
      admin
        .from("memberships")
        .select("user_id, plan, billing, status, current_period_end, trial_ends_at")
        .limit(500),
      admin
        .from("payments")
        .select("user_id, amount, kind, status")
        .eq("status", "completed")
        .limit(2000),
      admin.auth.admin.listUsers({ page: 1, perPage: 200 }),
    ]);

  const profiles = profilesRes.data ?? [];
  const memberships = membershipsRes.data ?? [];
  const payments = paymentsRes.data ?? [];
  const authById = new Map(
    (authUsersRes.data?.users ?? []).map((u) => [u.id, u])
  );
  const membershipByUser = new Map(
    memberships.map((m) => [m.user_id as string, m])
  );

  const now = Date.now();
  const users = profiles.map((p) => {
    const userId = p.user_id as string;
    const authUser = authById.get(userId);
    const owner = isSuperadmin(authUser ?? { id: userId, email: p.email ?? undefined });
    const m = membershipByUser.get(userId);
    const plan: Plan = owner
      ? "kiu_pro"
      : m?.plan === "kiu_pro"
        ? "kiu_pro"
        : "kiu";
    const billing: Billing = m?.billing === "annual" ? "annual" : "monthly";
    let status = "suspendido";
    if (owner) {
      status = "activo";
    } else if (m) {
      const periodEnd = m.current_period_end
        ? new Date(m.current_period_end as string).getTime()
        : null;
      const trialEnd = m.trial_ends_at
        ? new Date(m.trial_ends_at as string).getTime()
        : null;
      if (
        (m.status === "active" && (periodEnd === null || now < periodEnd)) ||
        (m.status !== "expired" && trialEnd !== null && now < trialEnd)
      ) {
        status = "activo";
      }
    }
    return {
      id: userId,
      name: (p.display_name as string) || (p.email as string) || "Usuario",
      email:
        (p.email as string) ||
        (typeof authUser?.email === "string" ? authUser.email : ""),
      plan: plan === "kiu_pro" ? "Kiu Pro" : "Kiu",
      cycle: billing === "annual" ? "anual" : "mensual",
      price: owner ? 0 : priceFor(plan, billing),
      status,
      periodEnd: (m?.current_period_end as string) || null,
      hasPaypalSubscription: false,
    };
  });

  const { data: subs } = await admin
    .from("subscriptions")
    .select("user_id, paypal_subscription_id")
    .not("paypal_subscription_id", "is", null);
  const subUserIds = new Set(
    (subs ?? []).map((s) => s.user_id as string)
  );
  users.forEach((u) => {
    u.hasPaypalSubscription = subUserIds.has(u.id);
  });

  let proRevenue = 0;
  let proCount = 0;
  let annualRevenue = 0;
  let annualCount = 0;
  for (const pay of payments) {
    const m = membershipByUser.get(pay.user_id as string);
    const amount = Number(pay.amount) || 0;
    if (m?.billing === "annual") {
      annualRevenue += amount;
      annualCount += 1;
    } else if (m?.plan === "kiu_pro") {
      proRevenue += amount;
    } else {
      proRevenue += amount;
    }
  }
  for (const u of users) {
    if (u.status !== "activo") continue;
    const m = membershipByUser.get(u.id);
    if (m?.billing === "annual") continue;
    proCount += 1;
  }

  return NextResponse.json({
    revenue: {
      pro: round2(proRevenue),
      annual: round2(annualRevenue),
      total: round2(proRevenue + annualRevenue),
      proCount,
      annualCount,
    },
    users,
  });
}

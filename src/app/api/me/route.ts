import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { createSupabaseAdminClient } from "@/lib/supabase-admin";
import { getEntitlementForUser } from "@/lib/account";

async function requireUser() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return { supabase, user };
}

export async function GET() {
  const { supabase, user } = await requireUser();
  if (!user) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const [profileRes, membershipRes, subscriptionRes] = await Promise.all([
    supabase.from("profiles").select("*").eq("user_id", user.id).maybeSingle(),
    supabase.from("memberships").select("*").eq("user_id", user.id).maybeSingle(),
    supabase.from("subscriptions").select("*").eq("user_id", user.id).maybeSingle(),
  ]);

  const entitlement = await getEntitlementForUser(user, supabase);

  return NextResponse.json({
    email: user.email ?? "",
    profile: profileRes.data ?? null,
    membership: membershipRes.data ?? null,
    subscription: subscriptionRes.data ?? null,
    entitlement: {
      plan: entitlement.plan,
      billing: entitlement.billing,
      status: entitlement.status,
      entitled: entitlement.entitled,
      superadmin: entitlement.superadmin,
      owner: entitlement.owner,
      admin: entitlement.admin,
      trialExpired: entitlement.trialExpired,
      currentPeriodEnd: entitlement.currentPeriodEnd,
      pendingPlan: entitlement.pendingPlan,
      pendingBilling: entitlement.pendingBilling,
      pendingEffectiveAt: entitlement.pendingEffectiveAt,
    },
  });
}

export async function PATCH(request: Request) {
  const { supabase, user } = await requireUser();
  if (!user) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const body = (await request.json().catch(() => ({}))) as {
    displayName?: string;
    email?: string;
  };
  const displayName =
    typeof body.displayName === "string" ? body.displayName.trim() : null;
  const email = typeof body.email === "string" ? body.email.trim() : null;

  const updates: Record<string, string> = {};
  if (displayName !== null) updates.display_name = displayName;
  if (email !== null) updates.email = email;
  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ error: "Sin datos para actualizar" }, { status: 400 });
  }
  if (email !== null && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return NextResponse.json({ error: "Email inválido" }, { status: 400 });
  }

  const admin = createSupabaseAdminClient();
  const { error } = await admin
    .from("profiles")
    .upsert({ user_id: user.id, ...updates }, { onConflict: "user_id" });
  if (error) {
    return NextResponse.json(
      { error: "No se pudo guardar el perfil" },
      { status: 500 }
    );
  }

  let emailChangeNote: string | null = null;
  if (email && email !== user.email) {
    const { error: emailError } = await supabase.auth.updateUser({ email });
    if (emailError) {
      return NextResponse.json(
        { error: emailError.message },
        { status: 400 }
      );
    }
    emailChangeNote =
      "Revisa tu correo nuevo para confirmar el cambio de email.";
  }

  return NextResponse.json({ ok: true, emailChangeNote });
}

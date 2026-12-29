import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { getEntitlementForUser, isBilling, isPlan } from "@/lib/account";
import { createSubscriptionForUser } from "@/lib/billing";

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  let plan = user.user_metadata?.plan;
  let billing = user.user_metadata?.billing;
  try {
    const body = (await request.json().catch(() => ({}))) as {
      plan?: string;
      billing?: string;
    };
    if (body.plan !== undefined) plan = body.plan;
    if (body.billing !== undefined) billing = body.billing;
  } catch {
    // sin body: se usan los valores actuales
  }

  const entitlement = await getEntitlementForUser(user, supabase);
  if (!isPlan(plan)) plan = entitlement.plan;
  if (!isBilling(billing)) billing = entitlement.billing;

  const origin = new URL(request.url).origin;
  const base = (process.env.NEXT_PUBLIC_APP_URL || origin).replace(/\/$/, "");

  try {
    const result = await createSubscriptionForUser({
      userId: user.id,
      email: user.email || "",
      plan,
      billing,
      returnUrl: `${base}/api/paypal/subscription-return`,
      cancelUrl: `${base}/paywall?subscription=canceled`,
    });
    return NextResponse.json(result);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "No se pudo crear la suscripción";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}

import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { createSupabaseAdminClient } from "@/lib/supabase-admin";
import { isSuperadmin } from "@/lib/account";
import { syncSubscription } from "@/lib/billing";

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }
  if (!isSuperadmin(user)) {
    return NextResponse.json(
      { error: "Solo el superadmin puede ejecutar el cobro automático." },
      { status: 403 }
    );
  }

  const body = (await request.json().catch(() => ({}))) as { userId?: string };
  const admin = createSupabaseAdminClient();

  let query = admin
    .from("subscriptions")
    .select("user_id, paypal_subscription_id")
    .not("paypal_subscription_id", "is", null);
  if (body.userId) query = query.eq("user_id", body.userId);
  const { data: subs } = await query.limit(200);

  let ok = 0;
  let failed = 0;
  for (const sub of subs ?? []) {
    const result = await syncSubscription(
      sub.paypal_subscription_id as string,
      "ADMIN.RUN_BILLING"
    );
    if (result.ok) ok += 1;
    else failed += 1;
  }

  return NextResponse.json({ checked: (subs ?? []).length, ok, failed });
}

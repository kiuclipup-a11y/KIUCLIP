import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { createSupabaseAdminClient } from "@/lib/supabase-admin";
import { cancelPaypalSubscription } from "@/lib/paypal";

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "No autenticado" }, { status: 401 });

  const admin = createSupabaseAdminClient();
  const { data: sub } = await admin
    .from("subscriptions")
    .select("paypal_subscription_id")
    .eq("user_id", user.id)
    .maybeSingle();
  const sid = sub?.paypal_subscription_id;
  if (!sid) return NextResponse.json({ error: "Sin suscripción" }, { status: 404 });

  try {
    await cancelPaypalSubscription(sid);

    const { data: current } = await admin
      .from("subscriptions")
      .select("plan, billing")
      .eq("user_id", user.id)
      .maybeSingle();

    await admin
      .from("subscriptions")
      .update({
        status: "CANCELLED",
        cancel_at_period_end: true,
        updated_at: new Date().toISOString(),
      })
      .eq("user_id", user.id);

    await admin.from("memberships").upsert(
      {
        user_id: user.id,
        plan: current?.plan ?? "kiu",
        billing: current?.billing ?? "monthly",
        status: "canceled",
      },
      { onConflict: "user_id" }
    );

    await admin.auth.admin.updateUserById(user.id, {
      app_metadata: {
        status: "canceled",
        subscription_status: "CANCELLED",
      },
    });

    await admin.from("audit_logs").insert({
      actor_user_id: user.id,
      action: "paypal.subscription.cancel",
      target: sid,
      metadata: { source: "user" },
    });

    return NextResponse.json({ ok: true, subscriptionId: sid });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

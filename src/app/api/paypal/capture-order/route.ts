import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { createSupabaseAdminClient } from "@/lib/supabase-admin";
import { entitlementFromUser, getEntitlementForUser, priceFor } from "@/lib/account";
import { activateMembershipFromOrder } from "@/lib/billing";
import { paypalFetch } from "@/lib/paypal";

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  let orderID = "";
  try {
    const body = (await request.json()) as { orderID?: string };
    orderID = body.orderID ?? "";
  } catch {
    // ignore
  }

  if (!orderID) {
    return NextResponse.json({ error: "Falta el identificador de la orden" }, { status: 400 });
  }

  const entitlement = await getEntitlementForUser(user, supabase).catch(() =>
    entitlementFromUser(user)
  );
  const expected = priceFor(entitlement.plan, entitlement.billing);

  const infoRes = await paypalFetch(`/v2/checkout/orders/${encodeURIComponent(orderID)}`);
  const info = await infoRes.json();

  if (!infoRes.ok) {
    return NextResponse.json({ error: "Orden no encontrada" }, { status: 404 });
  }

  const amount = Number(info?.purchase_units?.[0]?.amount?.value ?? NaN);
  if (!Number.isFinite(amount) || Math.abs(amount - expected) > 0.01) {
    return NextResponse.json(
      { error: "El monto de la orden no coincide con el plan" },
      { status: 400 }
    );
  }

  const capRes = await paypalFetch(
    `/v2/checkout/orders/${encodeURIComponent(orderID)}/capture`,
    { method: "POST" }
  );
  const capture = await capRes.json();

  if (!capRes.ok || capture?.status !== "COMPLETED") {
    return NextResponse.json(
      { error: capture?.message || "El pago no se pudo completar" },
      { status: 502 }
    );
  }

  const admin = createSupabaseAdminClient();
  const { error } = await admin.auth.admin.updateUserById(user.id, {
    app_metadata: {
      ...(user.app_metadata ?? {}),
      status: "active",
      plan: entitlement.plan,
      billing: entitlement.billing,
      paid_at: new Date().toISOString(),
      payment_provider: "paypal",
      last_order_id: orderID,
    },
  });

  if (error) {
    return NextResponse.json(
      { error: "El pago se realizó pero no pudimos activar la cuenta. Contacta soporte." },
      { status: 500 }
    );
  }

  const captures =
    (capture?.purchase_units?.[0]?.payments?.captures as
      | Array<{ id?: string }>
      | undefined) || [];
  const dbSync = await activateMembershipFromOrder({
    userId: user.id,
    plan: entitlement.plan,
    billing: entitlement.billing,
    orderId: orderID,
    captureId: captures[0]?.id ?? null,
    amount: expected,
    raw: capture,
  }).catch(() => ({ ok: false as const }));

  if (!dbSync.ok) {
    return NextResponse.json(
      { error: "El pago se realizó pero no pudimos activar la cuenta. Contacta soporte." },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true });
}

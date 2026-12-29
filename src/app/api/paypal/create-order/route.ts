import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { entitlementFromUser, getEntitlementForUser, PLAN_INFO, priceFor } from "@/lib/account";
import { paypalFetch } from "@/lib/paypal";

export async function POST() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const entitlement = await getEntitlementForUser(user, supabase).catch(() =>
    entitlementFromUser(user)
  );
  const price = priceFor(entitlement.plan, entitlement.billing);
  const label = entitlement.billing === "annual" ? "Anual" : "Mensual";

  const res = await paypalFetch("/v2/checkout/orders", {
    method: "POST",
    body: JSON.stringify({
      intent: "CAPTURE",
      purchase_units: [
        {
          description: `${PLAN_INFO[entitlement.plan].name} - ${label}`,
          amount: {
            currency_code: "USD",
            value: price.toFixed(2),
          },
        },
      ],
      application_context: {
        brand_name: "KIU CLIP",
        shipping_preference: "NO_SHIPPING",
        user_action: "PAY_NOW",
      },
    }),
  });

  const data = await res.json();

  if (!res.ok || !data?.id) {
    return NextResponse.json(
      { error: data?.message || "No se pudo crear la orden de pago" },
      { status: 502 }
    );
  }

  return NextResponse.json({ id: data.id });
}

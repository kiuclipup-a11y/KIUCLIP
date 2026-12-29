import { NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase-admin";
import { verifyPaypalWebhookSignature } from "@/lib/paypal";
import { recordPayment, syncSubscription } from "@/lib/billing";

function header(request: Request, name: string): string {
  return request.headers.get(name) || "";
}

export async function POST(request: Request) {
  const webhookId = process.env.PAYPAL_WEBHOOK_ID;
  if (!webhookId) {
    return NextResponse.json(
      { error: "Webhook de PayPal no configurado (falta PAYPAL_WEBHOOK_ID)" },
      { status: 503 }
    );
  }

  const rawText = await request.text();
  let event: Record<string, unknown>;
  try {
    event = JSON.parse(rawText) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Evento inválido" }, { status: 400 });
  }

  const verified = await verifyPaypalWebhookSignature(
    {
      authAlgo: header(request, "paypal-auth-algo"),
      certUrl: header(request, "paypal-cert-url"),
      transmissionId: header(request, "paypal-transmission-id"),
      transmissionSig: header(request, "paypal-transmission-sig"),
      transmissionTime: header(request, "paypal-transmission-time"),
    },
    event,
    webhookId
  ).catch(() => false);

  if (!verified) {
    return NextResponse.json({ error: "Firma del webhook inválida" }, { status: 401 });
  }

  const eventId = typeof event.id === "string" ? event.id : "";
  const eventType = typeof event.event_type === "string" ? event.event_type : "";
  const resource =
    event.resource && typeof event.resource === "object"
      ? (event.resource as Record<string, unknown>)
      : {};

  const admin = createSupabaseAdminClient();

  if (eventId) {
    const { data: claimed } = await admin.rpc("paypal_webhook_claim", {
      p_id: eventId,
      p_event_type: eventType,
      p_resource: resource,
    });

    if (!claimed) {
      const { data: row } = await admin
        .from("paypal_webhook_events")
        .select("processed_at, attempts")
        .eq("id", eventId)
        .maybeSingle();

      if (row?.processed_at) {
        return NextResponse.json({ ok: true, duplicated: true });
      }
      if ((row?.attempts ?? 0) >= 5) {
        return NextResponse.json({ ok: true, exhausted: true });
      }
      return NextResponse.json({ ok: true, retry: true }, { status: 202 });
    }
  }

  try {
    if (eventType === "PAYMENT.SALE.COMPLETED") {
      const subscriptionId =
        typeof resource.billing_agreement_id === "string"
          ? resource.billing_agreement_id
          : "";
      if (subscriptionId) {
        const amountObj =
          resource.amount && typeof resource.amount === "object"
            ? (resource.amount as Record<string, unknown>)
            : {};
        const amount = Number(amountObj.total ?? NaN);

        const sync = await syncSubscription(subscriptionId, eventType);
        if (sync.ok && "userId" in sync && sync.userId) {
          await recordPayment({
            userId: sync.userId,
            kind: "subscription_sale",
            paypalCaptureId:
              typeof resource.id === "string" ? resource.id : null,
            paypalSubscriptionId: subscriptionId,
            amount: Number.isFinite(amount) ? amount : 0,
            currency:
              typeof amountObj.currency === "string"
                ? amountObj.currency
                : "USD",
            status:
              resource.state === "completed" ? "completed" : "pending",
            raw: resource,
          });
        }
      }
    } else if (eventType === "PAYMENT.SALE.REFUNDED" || eventType === "PAYMENT.SALE.REVERSED") {
      const captureId = typeof resource.id === "string" ? resource.id : "";
      const { data: payment } = captureId
        ? await admin
            .from("payments")
            .select("paypal_subscription_id")
            .eq("paypal_capture_id", captureId)
            .maybeSingle()
        : { data: null };

      const subscriptionId =
        (payment?.paypal_subscription_id as string | undefined) ||
        (typeof resource.billing_agreement_id === "string"
          ? resource.billing_agreement_id
          : "");

      if (subscriptionId) {
        const sync = await syncSubscription(subscriptionId, eventType);
        if (sync.ok && "userId" in sync && sync.userId) {
          await admin.from("memberships").update({ status: "canceled" }).eq("user_id", sync.userId);
          await admin.auth.admin.updateUserById(sync.userId, {
            app_metadata: { status: "canceled" },
          });
        }
      }
    } else if (eventType.startsWith("BILLING.SUBSCRIPTION.")) {
      const subscriptionId =
        typeof resource.id === "string" ? resource.id : "";
      if (subscriptionId) {
        await syncSubscription(subscriptionId, eventType);
      }
    }
  } catch (e) {
    if (eventId) {
      await admin
        .rpc("paypal_webhook_finish", {
          p_id: eventId,
          p_success: false,
          p_error: e instanceof Error ? e.message : String(e),
})
        .then(() => undefined, () => undefined);
    }
    console.error("webhook processing failed:", e);
    return NextResponse.json(
      { error: "No se pudo procesar el evento" },
      { status: 500 }
    );
  }

  if (eventId) {
    await admin
      .rpc("paypal_webhook_finish", { p_id: eventId, p_success: true })
      .then(() => undefined, () => undefined);
  }

  return NextResponse.json({ ok: true });
}

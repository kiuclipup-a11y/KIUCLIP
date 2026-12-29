import { createSupabaseAdminClient } from "./supabase-admin";
import {
  createPaypalBillingPlan,
  createPaypalProduct,
  createPaypalSubscription,
  cancelPaypalSubscription,
  getPaypalSubscription,
} from "./paypal";
import {   PLAN_INFO, priceFor, type Billing, type Plan } from "./account";
import { accrueReferralForPayment } from "./referral";

type Admin = ReturnType<typeof createSupabaseAdminClient>;

export function billingPlanEnvKey(plan: Plan, billing: Billing): string {
  return `PAYPAL_PLAN_${plan.toUpperCase()}_${billing.toUpperCase()}`;
}

export async function getOrCreateBillingPlanId(
  plan: Plan,
  billing: Billing,
  admin: Admin = createSupabaseAdminClient()
): Promise<string> {
  const fromEnv = process.env[billingPlanEnvKey(plan, billing)];
  if (fromEnv) return fromEnv;

  const { data: existing } = await admin
    .from("billing_plans")
    .select("paypal_plan_id")
    .eq("plan", plan)
    .eq("billing", billing)
    .maybeSingle();
  if (existing?.paypal_plan_id) return existing.paypal_plan_id as string;

  const label = billing === "annual" ? "Anual" : "Mensual";
  const product = await createPaypalProduct(
    `KIU CLIP ${PLAN_INFO[plan].name}`,
    `Suscripción KIU CLIP ${PLAN_INFO[plan].name} ${label}`
  );
  const billingPlan = await createPaypalBillingPlan(product.id, {
    productName: `KIU CLIP ${PLAN_INFO[plan].name}`,
    planName: `${PLAN_INFO[plan].name} ${label}`,
    intervalUnit: billing === "annual" ? "YEAR" : "MONTH",
    price: priceFor(plan, billing),
  });

  await admin.from("billing_plans").upsert(
    {
      plan,
      billing,
      paypal_product_id: product.id,
      paypal_plan_id: billingPlan.id,
      price: priceFor(plan, billing),
      currency: "USD",
    },
    { onConflict: "plan,billing" }
  );

  return billingPlan.id;
}

export async function createSubscriptionForUser(input: {
  userId: string;
  email: string;
  plan: Plan;
  billing: Billing;
  returnUrl: string;
  cancelUrl: string;
}) {
  const admin = createSupabaseAdminClient();
  const { data: existing } = await admin
    .from("subscriptions")
    .select("id, paypal_subscription_id, plan, billing, status")
    .eq("user_id", input.userId)
    .maybeSingle();

  if (existing?.paypal_subscription_id) {
    const status = (existing.status as string) || "";
    const samePlan = existing.plan === input.plan && existing.billing === input.billing;
    if (status === "ACTIVE" && samePlan) {
      throw new Error("Ya tienes una suscripción activa a este plan y ciclo");
    }
    if (!["CANCELLED", "EXPIRED"].includes(status)) {
      try {
        await cancelPaypalSubscription(existing.paypal_subscription_id);
      } catch {
        // Si PayPal ya no la acepta, se sigue con la creación de la nueva.
      }
    }
    await admin
      .from("subscriptions")
      .update({ status: "cancelled", cancel_at_period_end: true })
      .eq("id", existing.id);
  }

  const planId = await getOrCreateBillingPlanId(
    input.plan,
    input.billing,
    admin
  );
  const subscription = await createPaypalSubscription({
    planId,
    email: input.email,
    returnUrl: input.returnUrl,
    cancelUrl: input.cancelUrl,
  });

  const approveUrl = subscription.links?.find((l) => l.rel === "approve")?.href;
  if (!approveUrl) {
    throw new Error("PayPal no devolvió el enlace de aprobación");
  }

  const { data: membership } = await admin
    .from("memberships")
    .select("account_id")
    .eq("user_id", input.userId)
    .maybeSingle();

  await admin.from("subscriptions").upsert(
    {
      user_id: input.userId,
      account_id: membership?.account_id ?? null,
      paypal_subscription_id: subscription.id,
      paypal_plan_id: planId,
      status: subscription.status || "APPROVED",
      plan: input.plan,
      billing: input.billing,
    },
    { onConflict: "user_id" }
  );

  return { subscriptionId: subscription.id, approveUrl };
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object"
    ? (value as Record<string, unknown>)
    : {};
}

function str(value: unknown): string | null {
  return typeof value === "string" && value ? value : null;
}

export async function syncSubscription(
  paypalSubscriptionId: string,
  eventType?: string
) {
  const admin = createSupabaseAdminClient();

  const { data: subRow } = await admin
    .from("subscriptions")
    .select("user_id, account_id, plan, billing, status")
    .eq("paypal_subscription_id", paypalSubscriptionId)
    .maybeSingle();
  if (!subRow?.user_id) {
    return { ok: false, reason: "subscription-not-found" as const };
  }

  const userId = subRow.user_id as string;
  const plan = (subRow.plan as Plan) || "kiu";
  const billing = (subRow.billing as Billing) || "monthly";

  const details = (await getPaypalSubscription(paypalSubscriptionId)) ?? {};
  const billingInfo = asRecord(details.billing_info);
  const subscriber = asRecord(details.subscriber);
  const status = str(details.status) || (subRow.status as string) || "APPROVED";
  const periodEnd = str(billingInfo.next_billing_time);
  const periodStart = str(details.start_time);
  const payerId = str(subscriber.payer_id);

  const { data: currentMembership } = await admin
    .from("memberships")
    .select("status, account_id")
    .eq("user_id", userId)
    .maybeSingle();

  let membershipStatus: string | null = null;
  if (status === "ACTIVE") membershipStatus = "active";
  else if (status === "SUSPENDED") membershipStatus = "past_due";
  else if (status === "CANCELLED") membershipStatus = "canceled";
  else if (status === "EXPIRED") membershipStatus = "expired";
  else if (status === "APPROVED") {
    membershipStatus =
      currentMembership?.status === "active" ? "active" : "trial";
  }

  const accountId =
    (subRow.account_id as string | null) ??
    (currentMembership?.account_id as string | null);

  if (membershipStatus) {
    await admin.from("memberships").upsert(
      {
        user_id: userId,
        account_id: accountId,
        plan,
        billing,
        status: membershipStatus,
        current_period_start: periodStart,
        current_period_end: periodEnd,
      },
      { onConflict: "user_id" }
    );

    const metaStatus =
      membershipStatus === "active" || membershipStatus === "canceled"
        ? "active"
        : membershipStatus;
    await admin.auth.admin.updateUserById(userId, {
      app_metadata: {
        status: metaStatus,
        plan,
        billing,
        subscription_status: status,
        current_period_end: periodEnd,
        paypal_subscription_id: paypalSubscriptionId,
      },
    });
  }

  await admin.from("subscriptions").update(
    {
      status,
      plan,
      billing,
      current_period_end: periodEnd,
      cancel_at_period_end: status === "CANCELLED",
    }
  ).eq("paypal_subscription_id", paypalSubscriptionId);

  if (payerId) {
    await admin
      .from("profiles")
      .update({ paypal_payer_id: payerId })
      .eq("user_id", userId);
  }

  await admin.from("audit_logs").insert({
    account_id: accountId,
    actor_user_id: userId,
    action: `paypal.subscription.${eventType || status.toLowerCase()}`,
    target: paypalSubscriptionId,
    metadata: { status, plan, billing, current_period_end: periodEnd },
  });

  return { ok: true, userId, status, membershipStatus };
}

export async function recordPayment(input: {
  userId: string;
  accountId?: string | null;
  kind: "order" | "subscription_sale";
  paypalOrderId?: string | null;
  paypalCaptureId?: string | null;
  paypalSubscriptionId?: string | null;
  amount: number;
  currency?: string;
  status: string;
  plan?: Plan | null;
  billing?: Billing | null;
  raw?: unknown;
}) {
  const admin = createSupabaseAdminClient();
  const { error } = await admin.from("payments").upsert(
    {
      user_id: input.userId,
      account_id: input.accountId ?? null,
      kind: input.kind,
      paypal_order_id: input.paypalOrderId ?? null,
      paypal_capture_id: input.paypalCaptureId ?? null,
      paypal_subscription_id: input.paypalSubscriptionId ?? null,
      amount: input.amount,
      currency: input.currency || "USD",
      status: input.status,
      plan: input.plan ?? null,
      billing: input.billing ?? null,
      raw: input.raw ?? {},
    },
    { onConflict: "paypal_capture_id", ignoreDuplicates: true }
  );

  if (!error && input.status === "completed" && input.amount > 0 && input.paypalCaptureId) {
    try {
      await accrueReferralForPayment(admin, {
        userId: input.userId,
        amount: input.amount,
        captureId: input.paypalCaptureId,
      });
    } catch {
      // La comisión de referido nunca bloquea el registro del pago.
    }
  }

  return { ok: !error };
}

export async function activateMembershipFromOrder(input: {
  userId: string;
  plan: Plan;
  billing: Billing;
  orderId: string;
  captureId?: string | null;
  amount: number;
  raw?: unknown;
}) {
  const admin = createSupabaseAdminClient();
  const now = new Date();
  const periodEnd = new Date(now);
  if (input.billing === "annual") periodEnd.setFullYear(periodEnd.getFullYear() + 1);
  else periodEnd.setMonth(periodEnd.getMonth() + 1);

  const { data: membership } = await admin
    .from("memberships")
    .select("account_id")
    .eq("user_id", input.userId)
    .maybeSingle();

  const { error } = await admin.from("memberships").upsert(
    {
      user_id: input.userId,
      account_id: membership?.account_id ?? null,
      plan: input.plan,
      billing: input.billing,
      status: "active",
      current_period_start: now.toISOString(),
      current_period_end: periodEnd.toISOString(),
    },
    { onConflict: "user_id" }
  );
  if (error) return { ok: false as const };

  await recordPayment({
    userId: input.userId,
    accountId: membership?.account_id ?? null,
    kind: "order",
    paypalOrderId: input.orderId,
    paypalCaptureId: input.captureId ?? null,
    amount: input.amount,
    status: "completed",
    plan: input.plan,
    billing: input.billing,
    raw: input.raw,
  });

  return { ok: true as const };
}

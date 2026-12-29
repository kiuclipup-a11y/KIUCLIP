const ENV = process.env.PAYPAL_ENV === "sandbox" ? "sandbox" : "live";

const BASE =
  ENV === "sandbox"
    ? "https://api-m.sandbox.paypal.com"
    : "https://api-m.paypal.com";

export const PAYPAL_BASE = BASE;
export const PAYPAL_ENV = ENV;

export async function paypalAccessToken(): Promise<string> {
  const id = process.env.PAYPAL_CLIENT_ID!;
  const secret = process.env.PAYPAL_SECRET!;
  const auth = Buffer.from(`${id}:${secret}`).toString("base64");

  const res = await fetch(`${BASE}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error("No se pudo autenticar con PayPal");
  }

  const data = (await res.json()) as { access_token: string };
  return data.access_token;
}

export async function paypalFetch(path: string, init?: RequestInit) {
  const token = await paypalAccessToken();
  return fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    cache: "no-store",
  });
}

export interface PaypalBillingPlanInput {
  productName: string;
  planName: string;
  intervalUnit: "MONTH" | "YEAR";
  price: number;
}

export async function createPaypalProduct(name: string, description: string) {
  const res = await paypalFetch("/v1/catalogs/products", {
    method: "POST",
    body: JSON.stringify({ name, description, type: "SERVICE" }),
  });
  const data = await res.json();
  if (!res.ok || !data?.id) {
    throw new Error(data?.message || "No se pudo crear el producto de PayPal");
  }
  return data as { id: string };
}

export async function createPaypalBillingPlan(
  productId: string,
  input: PaypalBillingPlanInput
) {
  const res = await paypalFetch("/v1/billing/plans", {
    method: "POST",
    body: JSON.stringify({
      product_id: productId,
      name: input.planName,
      status: "ACTIVE",
      billing_cycles: [
        {
          frequency: { interval_unit: input.intervalUnit, interval_count: 1 },
          tenure_type: "REGULAR",
          sequence: 1,
          pricing_scheme: {
            fixed_price: {
              value: input.price.toFixed(2),
              currency_code: "USD",
            },
          },
        },
      ],
      payment_preferences: {
        auto_bill_outstanding: true,
        setup_fee: { value: "0", currency_code: "USD" },
        setup_fee_failure_action: "CONTINUE",
        payment_failure_threshold: 3,
      },
    }),
  });
  const data = await res.json();
  if (!res.ok || !data?.id) {
    throw new Error(data?.message || "No se pudo crear el plan de PayPal");
  }
  return data as { id: string };
}

export async function createPaypalSubscription(input: {
  planId: string;
  email: string;
  returnUrl: string;
  cancelUrl: string;
}) {
  const res = await paypalFetch("/v1/billing/subscriptions", {
    method: "POST",
    body: JSON.stringify({
      plan_id: input.planId,
      subscriber: { email_address: input.email },
      application_context: {
        brand_name: "KIU CLIP",
        shipping_preference: "NO_SHIPPING",
        user_action: "SUBSCRIBE_NOW",
        return_url: input.returnUrl,
        cancel_url: input.cancelUrl,
      },
    }),
  });
  const data = await res.json();
  if (!res.ok || !data?.id) {
    throw new Error(data?.message || "No se pudo crear la suscripción de PayPal");
  }
  return data as {
    id: string;
    status?: string;
    links?: Array<{ rel?: string; href?: string }>;
  };
}

export async function cancelPaypalSubscription(subscriptionId: string) {
  const token = await paypalAccessToken();
  const res = await paypalFetch(`/v1/billing/subscriptions/${subscriptionId}/cancel`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ reason: "User requested cancellation" }),
  });
  if (!res.ok) throw new Error(await res.text());
  return true;
}
export async function getPaypalSubscription(subscriptionId: string) {
  const res = await paypalFetch(
    `/v1/billing/subscriptions/${encodeURIComponent(subscriptionId)}`
  );
  const data = await res.json().catch(() => null);
  if (!res.ok) return null;
  return data as Record<string, unknown> | null;
}

export interface PaypalWebhookHeaders {
  authAlgo: string;
  certUrl: string;
  transmissionId: string;
  transmissionSig: string;
  transmissionTime: string;
}

export async function verifyPaypalWebhookSignature(
  headers: PaypalWebhookHeaders,
  webhookEvent: unknown,
  webhookId: string
): Promise<boolean> {
  const res = await paypalFetch("/v1/notifications/verify-webhook-signature", {
    method: "POST",
    body: JSON.stringify({
      auth_algo: headers.authAlgo,
      cert_url: headers.certUrl,
      transmission_id: headers.transmissionId,
      transmission_sig: headers.transmissionSig,
      transmission_time: headers.transmissionTime,
      webhook_id: webhookId,
      webhook_event: webhookEvent,
    }),
  });
  const data = await res.json().catch(() => null);
  return Boolean(data && data.verification_status === "SUCCESS");
}

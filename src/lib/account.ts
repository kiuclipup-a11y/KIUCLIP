export type Plan = "kiu" | "kiu_pro";
export type Billing = "monthly" | "annual";

export const TRIAL_MS = 24 * 60 * 60 * 1000;

export const PLAN_INFO: Record<Plan, { name: string; monthly: number }> = {
  kiu: { name: "Kiu", monthly: 7 },
  kiu_pro: { name: "Kiu Pro", monthly: 20 },
};

export function isPlan(value: unknown): value is Plan {
  return value === "kiu" || value === "kiu_pro";
}

export function isBilling(value: unknown): value is Billing {
  return value === "monthly" || value === "annual";
}

export function priceFor(plan: Plan, billing: Billing): number {
  const monthly = PLAN_INFO[plan].monthly;
  const total = billing === "annual" ? monthly * 12 * 0.9 : monthly;
  return Math.round(total * 100) / 100;
}

export interface Entitlement {
  plan: Plan;
  billing: Billing;
  status: string;
  trialStart: number | null;
  trialEndsAt: number | null;
  trialExpired: boolean;
  entitled: boolean;
  superadmin: boolean;
  owner: boolean;
  admin: boolean;
  currentPeriodEnd: string | null;
  pendingPlan: Plan | null;
  pendingBilling: Billing | null;
  pendingEffectiveAt: string | null;
}

export interface AuthUserLike {
  id?: string;
  email?: string | null;
  created_at?: string;
  app_metadata?: Record<string, unknown>;
  user_metadata?: Record<string, unknown>;
}

function toTime(value: unknown): number | null {
  if (!value) return null;
  const t = new Date(value as string).getTime();
  return Number.isFinite(t) ? t : null;
}

export const SUPERADMIN_EMAILS: string[] = [
  "kiuclip@outlook.com",
  ...(process.env.NEXT_PUBLIC_SUPERADMIN_EMAILS ?? process.env.SUPERADMIN_EMAILS ?? "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean),
];

/**
 * Superadmin (dueño) y nunca paga ni cae en el paywall. Se detecta por email
 * o por `app_metadata` (solo escribible desde el servidor con service role).
 * Solo el superadmin entra a las pantallas administrativas (Admin KIU).
 */
export function isSuperadmin(user: AuthUserLike | null | undefined): boolean {
  if (!user) return false;
  const email = typeof user.email === "string" ? user.email.trim().toLowerCase() : "";
  if (email && SUPERADMIN_EMAILS.includes(email)) return true;
  const app = user.app_metadata ?? {};
  return app.role === "superadmin" || app.is_superadmin === true;
}

/**
 * Cuenta admin: acceso completo a KIU y CLIP sin pagar (incluye al
 * superadmin), pero SIN acceso a las pantallas administrativas.
 */
export function isAdminAccount(user: AuthUserLike | null | undefined): boolean {
  if (!user) return false;
  if (isSuperadmin(user)) return true;
  const app = user.app_metadata ?? {};
  return app.role === "admin" || app.is_admin === true;
}

/**
 * El plan/estado pagado vive en `app_metadata`, que solo el servidor (service role)
 * puede escribir. La prueba de 24h se calcula desde `created_at`, que también es
 * controlado por el servidor, así el cliente no puede reiniciarla.
 */
export function entitlementFromUser(
  user: AuthUserLike | null | undefined,
  now: number = Date.now()
): Entitlement {
  const app = user?.app_metadata ?? {};
  const meta = user?.user_metadata ?? {};

  const trialStart = toTime(user?.created_at) ?? toTime(meta.trial_start);
  const trialEndsAt = trialStart !== null ? trialStart + TRIAL_MS : null;

  if (isAdminAccount(user)) {
    return {
      plan: "kiu_pro",
      billing: "annual",
      status: "active",
      trialStart,
      trialEndsAt,
      trialExpired: false,
      entitled: true,
      superadmin: true,
      owner: isSuperadmin(user),
      admin: true,
      currentPeriodEnd: null,
      pendingPlan: null,
      pendingBilling: null,
      pendingEffectiveAt: null,
    };
  }

  const status = typeof app.status === "string" ? (app.status as string) : "trial";
  const active = status === "active";

  const planSource = active ? app.plan ?? meta.plan : meta.plan ?? app.plan;
  const billingSource = active ? app.billing ?? meta.billing : meta.billing ?? app.billing;

  const plan: Plan = isPlan(planSource) ? planSource : "kiu";
  const billing: Billing = isBilling(billingSource) ? billingSource : "monthly";

  const trialValid =
    !active && status !== "expired" && trialEndsAt !== null && now < trialEndsAt;

  return {
    plan,
    billing,
    status,
    trialStart,
    trialEndsAt,
    trialExpired: !active && !trialValid,
    entitled: active || trialValid,
    superadmin: false,
    owner: false,
    admin: false,
    currentPeriodEnd: null,
    pendingPlan: null,
    pendingBilling: null,
    pendingEffectiveAt: null,
  };
}

export interface MembershipRow {
  plan?: string | null;
  billing?: string | null;
  status?: string | null;
  trial_start?: string | null;
  trial_ends_at?: string | null;
  current_period_start?: string | null;
  current_period_end?: string | null;
  pending_plan?: string | null;
  pending_billing?: string | null;
  pending_effective_at?: string | null;
}

export function entitlementFromMembership(
  user: AuthUserLike | null | undefined,
  m: MembershipRow,
  now: number = Date.now()
): Entitlement {
  if (isAdminAccount(user)) {
    return { ...entitlementFromUser(user, now), currentPeriodEnd: null };
  }

  const status = typeof m.status === "string" && m.status ? m.status : "trial";
  const pendingPlan: Plan | null = isPlan(m.pending_plan) ? m.pending_plan : null;
  const pendingBilling: Billing | null = isBilling(m.pending_billing)
    ? m.pending_billing
    : null;
  const pendingEffectiveAt = m.pending_effective_at ?? null;
  const pendingTime = toTime(pendingEffectiveAt);
  const pendingDue =
    pendingPlan !== null &&
    pendingTime !== null &&
    now >= pendingTime &&
    status === "active";

  const plan: Plan = pendingDue
    ? pendingPlan
    : isPlan(m.plan)
      ? m.plan
      : "kiu";
  const billing: Billing = pendingDue
    ? (pendingBilling ?? "monthly")
    : isBilling(m.billing)
      ? m.billing
      : "monthly";
  const trialStart = toTime(m.trial_start) ?? toTime(user?.created_at);
  const trialEndsAt =
    toTime(m.trial_ends_at) ??
    (trialStart !== null ? trialStart + TRIAL_MS : null);
  const periodEnd = toTime(m.current_period_end);

  const trialValid =
    status === "trial" && trialEndsAt !== null && now < trialEndsAt;
  const periodValid = periodEnd === null || now < periodEnd;
  const entitled =
    trialValid ||
    (status === "active" && periodValid) ||
    (status === "canceled" && periodEnd !== null && now < periodEnd);

  return {
    plan,
    billing,
    status,
    trialStart,
    trialEndsAt,
    trialExpired: status === "trial" && !trialValid,
    entitled,
    superadmin: false,
    owner: false,
    admin: false,
    currentPeriodEnd: m.current_period_end ?? null,
    pendingPlan: pendingDue ? null : pendingPlan,
    pendingBilling: pendingDue ? null : pendingBilling,
    pendingEffectiveAt: pendingDue ? null : pendingEffectiveAt,
  };
}

type MembershipClient = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  from: (table: string) => any;
};

export async function getEntitlementForUser(
  user: AuthUserLike | null | undefined,
  client: MembershipClient
): Promise<Entitlement> {
  const fallback = entitlementFromUser(user);
  if (fallback.superadmin) return fallback;
  const userId = user?.id;
  if (!userId) return fallback;
  try {
    const { data } = await client
      .from("memberships")
      .select(
        "plan, billing, status, trial_start, trial_ends_at, current_period_start, current_period_end, pending_plan, pending_billing, pending_effective_at"
      )
      .eq("user_id", userId)
      .maybeSingle();
    if (data) {
      const pendingTime = toTime(data.pending_effective_at);
      if (
        data.pending_plan &&
        pendingTime !== null &&
        Date.now() >= pendingTime &&
        data.status === "active"
      ) {
        try {
          const { data: promoted } = await client
            .from("memberships")
            .update({
              plan: data.pending_plan,
              billing: data.pending_billing ?? data.billing,
              pending_plan: null,
              pending_billing: null,
              pending_effective_at: null,
            })
            .eq("user_id", userId)
            .select(
              "plan, billing, status, trial_start, trial_ends_at, current_period_start, current_period_end, pending_plan, pending_billing, pending_effective_at"
            )
            .maybeSingle();
          if (promoted) return entitlementFromMembership(user, promoted);
        } catch {
          // Si no se puede escribir, la lectura ya muestra el plan nuevo.
        }
      }
      return entitlementFromMembership(user, data);
    }
  } catch {
    // Tabla aún no creada o sin acceso: se usa el respaldo de metadata.
  }
  return fallback;
}

import { createSupabaseAdminClient } from "./supabase-admin";
import { isAdminAccount } from "./account";

type Admin = ReturnType<typeof createSupabaseAdminClient>;

export const REFERRAL_RATE = 0.1;
export const WITHDRAW_MIN = 100;
export const PAYOUT_METHODS = [
  "PayPal",
  "Transferencia bancaria",
  "USDT (Wallet)",
] as const;
export type PayoutMethod = (typeof PAYOUT_METHODS)[number];

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function randomReferralCode(): string {
  const alphabet = "abcdefghjkmnpqrstuvwxyz23456789";
  let code = "";
  for (let i = 0; i < 8; i++) {
    code += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return code;
}

export async function ensureReferralCode(
  admin: Admin,
  userId: string
): Promise<string> {
  const { data: profile } = await admin
    .from("profiles")
    .select("referral_code")
    .eq("user_id", userId)
    .maybeSingle();
  if (profile?.referral_code) return profile.referral_code as string;

  for (let attempt = 0; attempt < 6; attempt++) {
    const code = randomReferralCode();
    const { error } = await admin
      .from("profiles")
      .upsert(
        { user_id: userId, referral_code: code },
        { onConflict: "user_id" }
      );
    if (!error) return code;
  }

  const { data: retry } = await admin
    .from("profiles")
    .select("referral_code")
    .eq("user_id", userId)
    .maybeSingle();
  return (retry?.referral_code as string) || "";
}

export async function isEntitledActive(admin: Admin, userId: string): Promise<boolean> {
  const { data: authData } = await admin.auth.admin.getUserById(userId).catch(() => ({ data: null }));
  if (authData?.user && isAdminAccount(authData.user)) return true;

  const { data: membership } = await admin
    .from("memberships")
    .select("status, current_period_end")
    .eq("user_id", userId)
    .maybeSingle();
  if (!membership || membership.status !== "active") return false;
  if (!membership.current_period_end) return true;
  return new Date(membership.current_period_end as string).getTime() > Date.now();
}

export interface ReferralSummary {
  code: string;
  totalEarned: number;
  withdrawn: number;
  available: number;
  activeReferrals: number;
  totalReferrals: number;
  payoutMethod: string | null;
  payoutAccount: string | null;
  membershipActive: boolean;
}

export async function getReferralSummary(
  admin: Admin,
  userId: string
): Promise<ReferralSummary> {
  const code = await ensureReferralCode(admin, userId);

  const [profileRes, earningsRes, payoutsRes, referredRes, membershipActive] =
    await Promise.all([
      admin
        .from("profiles")
        .select("payout_method, payout_account")
        .eq("user_id", userId)
        .maybeSingle(),
      admin
        .from("referral_earnings")
        .select("amount, referred_id")
        .eq("referrer_id", userId),
      admin
        .from("payout_requests")
        .select("amount, status")
        .eq("user_id", userId),
      admin
        .from("profiles")
        .select("user_id")
        .eq("referred_by", userId),
      isEntitledActive(admin, userId),
    ]);

  const earnings = earningsRes.data ?? [];
  const totalEarned = round2(
    earnings.reduce((sum, row) => sum + (Number(row.amount) || 0), 0)
  );
  const withdrawn = round2(
    (payoutsRes.data ?? [])
      .filter((row) => row.status === "pending" || row.status === "paid")
      .reduce((sum, row) => sum + (Number(row.amount) || 0), 0)
  );
  const available = round2(Math.max(0, totalEarned - withdrawn));

  const referredIds = (referredRes.data ?? []).map(
    (row) => row.user_id as string
  );
  let activeReferrals = 0;
  if (referredIds.length > 0) {
    const { data: memberships } = await admin
      .from("memberships")
      .select("user_id, status, current_period_end")
      .in("user_id", referredIds);
    const now = Date.now();
    activeReferrals = (memberships ?? []).filter((m) => {
      if (m.status !== "active") return false;
      if (!m.current_period_end) return true;
      return new Date(m.current_period_end as string).getTime() > now;
    }).length;
  }

  return {
    code,
    totalEarned,
    withdrawn,
    available,
    activeReferrals,
    totalReferrals: referredIds.length,
    payoutMethod: (profileRes.data?.payout_method as string) || null,
    payoutAccount: (profileRes.data?.payout_account as string) || null,
    membershipActive,
  };
}

export async function accrueReferralForPayment(
  admin: Admin,
  input: { userId: string; amount: number; captureId: string }
): Promise<boolean> {
  if (!input.captureId || !(input.amount > 0)) return false;

  const { data: profile } = await admin
    .from("profiles")
    .select("referred_by")
    .eq("user_id", input.userId)
    .maybeSingle();
  const referrerId = profile?.referred_by as string | null;
  if (!referrerId || referrerId === input.userId) return false;

  const referrerActive = await isEntitledActive(admin, referrerId);
  if (!referrerActive) return false;

  const commission = round2(input.amount * REFERRAL_RATE);
  if (commission <= 0) return false;

  const { error } = await admin.from("referral_earnings").insert({
    referrer_id: referrerId,
    referred_id: input.userId,
    amount: commission,
    source_capture_id: input.captureId,
  });
  // source_capture_id único: si el pago ya acreditó, no duplica.
  return !error;
}

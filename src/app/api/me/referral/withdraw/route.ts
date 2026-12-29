import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { createSupabaseAdminClient } from "@/lib/supabase-admin";
import { WITHDRAW_MIN, getReferralSummary } from "@/lib/referral";

export async function POST() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const admin = createSupabaseAdminClient();
  const summary = await getReferralSummary(admin, user.id);

  if (!summary.membershipActive) {
    return NextResponse.json(
      { error: "Tu membresía debe estar activa para retirar." },
      { status: 400 }
    );
  }
  if (summary.available < WITHDRAW_MIN) {
    return NextResponse.json(
      { error: "El retiro mínimo es $100.00 USD." },
      { status: 400 }
    );
  }
  if (!summary.payoutMethod || !summary.payoutAccount) {
    return NextResponse.json(
      { error: "Primero guarda tu método de cobro." },
      { status: 400 }
    );
  }

  const { error } = await admin.from("payout_requests").insert({
    user_id: user.id,
    amount: summary.available,
    method: summary.payoutMethod,
    account: summary.payoutAccount,
    status: "pending",
  });
  if (error) {
    return NextResponse.json(
      { error: "No se pudo registrar el retiro" },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true, amount: summary.available });
}

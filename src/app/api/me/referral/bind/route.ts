import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { createSupabaseAdminClient } from "@/lib/supabase-admin";

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const body = (await request.json().catch(() => ({}))) as { code?: string };
  const cookieCode = request.headers
    .get("cookie")
    ?.match(/(?:^|;\s*)kiu_ref_code=([^;]+)/)?.[1];
  const code = (body.code || (cookieCode ? decodeURIComponent(cookieCode) : "")).trim();
  if (!code) {
    return NextResponse.json({ ok: false, bound: false });
  }

  const admin = createSupabaseAdminClient();
  const { data: referrer } = await admin
    .from("profiles")
    .select("user_id")
    .eq("referral_code", code)
    .maybeSingle();
  const referrerId = referrer?.user_id as string | undefined;
  if (!referrerId || referrerId === user.id) {
    return NextResponse.json({ ok: false, bound: false });
  }

  const { data: own } = await admin
    .from("profiles")
    .select("referred_by")
    .eq("user_id", user.id)
    .maybeSingle();
  if (own?.referred_by) {
    return NextResponse.json({ ok: true, bound: false });
  }

  const { error } = await admin
    .from("profiles")
    .upsert({ user_id: user.id, referred_by: referrerId }, { onConflict: "user_id" });
  if (error) {
    return NextResponse.json({ ok: false, bound: false });
  }

  const res = NextResponse.json({ ok: true, bound: true });
  res.cookies.set("kiu_ref_code", "", { path: "/", maxAge: 0 });
  return res;
}

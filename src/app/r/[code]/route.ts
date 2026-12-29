import { NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase-admin";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ code: string }> }
) {
  const { code } = await params;
  const admin = createSupabaseAdminClient();
  const { data } = await admin
    .from("profiles")
    .select("user_id")
    .eq("referral_code", code)
    .maybeSingle();

  const res = NextResponse.redirect(new URL("/login?mode=register", request.url));
  if (data) {
    res.cookies.set("kiu_ref_code", code, {
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
      sameSite: "lax",
    });
  }
  return res;
}

import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { syncSubscription } from "@/lib/billing";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const subscriptionId = url.searchParams.get("subscription_id") || "";

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.redirect(new URL("/login?next=/paywall", request.url));
  }

  if (!subscriptionId) {
    return NextResponse.redirect(new URL("/paywall?error=missing-subscription", request.url));
  }

  const result = await syncSubscription(subscriptionId, "return").catch(() => ({
    ok: false,
  }));

  if (result.ok && "userId" in result && result.userId === user.id) {
    return NextResponse.redirect(new URL("/kiuclip.html", request.url));
  }

  return NextResponse.redirect(new URL("/paywall?error=subscription-pending", request.url));
}

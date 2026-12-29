import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase-server";

type SocialPlatform = "YouTube Shorts" | "TikTok" | "Instagram Reels" | "Facebook Reels";

export async function GET() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const { data: connections } = await supabase
    .from("social_connections")
    .select("platform, provider_user_id, provider_user_name, access_token_expires_at, updated_at")
    .eq("user_id", user.id)
    .order("platform");

  return NextResponse.json({
    connections: (connections ?? []).map((c) => ({
      platform: c.platform as SocialPlatform,
      providerUserId: c.provider_user_id,
      providerUserName: c.provider_user_name,
      expiresAt: c.access_token_expires_at,
      updatedAt: c.updated_at,
    })),
  });
}

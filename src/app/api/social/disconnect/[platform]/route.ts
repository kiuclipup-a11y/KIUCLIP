import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { createSupabaseAdminClient } from "@/lib/supabase-admin";

type SocialPlatform = "YouTube Shorts" | "TikTok" | "Instagram Reels" | "Facebook Reels";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ platform: string }> }
) {
  const { platform } = await params;
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const validPlatforms: SocialPlatform[] = [
    "YouTube Shorts",
    "TikTok",
    "Instagram Reels",
    "Facebook Reels",
  ];
  if (!validPlatforms.includes(platform as SocialPlatform)) {
    return NextResponse.json({ error: "Plataforma inválida" }, { status: 400 });
  }

  const { error } = await supabase
    .from("social_connections")
    .delete()
    .eq("user_id", user.id)
    .eq("platform", platform);

  if (error) {
    return NextResponse.json({ error: "No se pudo desconectar la plataforma" }, { status: 500 });
  }

  const admin = createSupabaseAdminClient();
  try {
    await admin.storage.from("branding").remove([]);
  } catch {
    // ignorar
  }

  return NextResponse.json({ ok: true, platform });
}

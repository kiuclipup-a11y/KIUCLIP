import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { randomUUID } from "node:crypto";
import { buildAuthorizeUrl, isConfigured } from "@/lib/social-oauth";

const STATE_TTL_MS = 10 * 60 * 1000; // 10 minutos

export async function GET(request: Request) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const platform = searchParams.get("platform") as
    | "YouTube Shorts"
    | "TikTok"
    | "Instagram Reels"
    | "Facebook Reels"
    | null;

  if (!platform) {
    return NextResponse.json({ error: "Plataforma requerida" }, { status: 400 });
  }

  if (!isConfigured(platform)) {
    return NextResponse.json(
      { error: `La plataforma ${platform} no está configurada en el servidor` },
      { status: 500 }
    );
  }

  // Generar estado aleatorio para CSRF y guardarlo temporalmente
  const state = randomUUID();
  const expiresAt = new Date(Date.now() + STATE_TTL_MS);

  const { error } = await supabase
    .from("social_oauth_states")
    .insert({
      id: state,
      user_id: user.id,
      platform,
      created_at: new Date().toISOString(),
      expires_at: expiresAt.toISOString(),
    });

  if (error) {
    return NextResponse.json(
      { error: "No se pudo crear el estado de autorización" },
      { status: 500 }
    );
  }

  const authorizeUrl = buildAuthorizeUrl(platform, state);
  if (!authorizeUrl) {
    return NextResponse.json({ error: "No se pudo construir la URL de autorización" }, { status: 500 });
  }

  return NextResponse.json({ authorizeUrl });
}

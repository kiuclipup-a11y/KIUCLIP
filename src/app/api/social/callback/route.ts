import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { createSupabaseAdminClient } from "@/lib/supabase-admin";
import { getProvider, getTikTokCodeVerifier, SOCIAL_OAUTH_PROVIDERS } from "@/lib/social-oauth";

type SocialPlatform = "YouTube Shorts" | "TikTok" | "Instagram Reels" | "Facebook Reels";

interface TokenResponse {
  access_token: string;
  refresh_token?: string;
  expires_in?: number;
  scope?: string;
  error?: string;
  error_description?: string;
  data?: {
    access_token?: string;
    refresh_token?: string;
    expires_in?: number;
    scope?: string;
    open_id?: string;
  };
}

async function exchangeCodeForTokens(platform: SocialPlatform, code: string, state: string): Promise<TokenResponse> {
  const provider = getProvider(platform);
  if (!provider || !provider.clientId || !provider.clientSecret) {
    throw new Error(`Proveedor no configurado para ${platform}`);
  }

  const bodyParams: Record<string, string> = {
    redirect_uri: provider.redirectUri,
    code,
  };

  if (platform === "YouTube Shorts") {
    bodyParams.client_id = provider.clientId;
    bodyParams.client_secret = provider.clientSecret;
    bodyParams.code = code;
    bodyParams.grant_type = "authorization_code";
  } else if (platform === "TikTok") {
    bodyParams.client_key = provider.clientId;
    bodyParams.client_secret = provider.clientSecret;
    bodyParams.code = code;
    bodyParams.grant_type = "authorization_code";
    bodyParams.code_verifier = getTikTokCodeVerifier(state, provider.clientSecret);
  } else {
    bodyParams.client_id = provider.clientId;
    bodyParams.client_secret = provider.clientSecret;
    bodyParams.code = code;
    bodyParams.grant_type = "authorization_code";
  }

  const res = await fetch(provider.tokenUrl, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(bodyParams),
  });

  const data: TokenResponse = await res.json().catch(() => ({}));
  if (!res.ok || data.error) {
    throw new Error(data.error_description || data.error || `Error canjeando código (${res.status})`);
  }

  if (platform === "TikTok" && data.data) {
    return {
      access_token: data.data.access_token ?? "",
      refresh_token: data.data.refresh_token,
      expires_in: data.data.expires_in,
      scope: data.data.scope,
    };
  }

  return data;
}

async function getProviderUserInfo(platform: SocialPlatform, accessToken: string): Promise<{ id: string; name?: string }> {
  const provider = getProvider(platform);
  if (!provider) throw new Error(`Proveedor no configurado para ${platform}`);

  if (platform === "YouTube Shorts") {
    const res = await fetch("https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true", {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!res.ok) throw new Error("No se pudo obtener info del canal de YouTube");
    const data = await res.json();
    const item = data.items?.[0];
    return { id: item?.id ?? accessToken, name: item?.snippet?.title ?? "YouTube" };
  }

  if (platform === "TikTok") {
    const res = await fetch("https://open.tiktokapis.com/v2/user/info/?fields=open_id,display_name", {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!res.ok) throw new Error("No se pudo obtener info del usuario de TikTok");
    const data = await res.json();
    const user = data.data?.user ?? {};
    return { id: user.open_id ?? accessToken, name: user.display_name ?? "TikTok" };
  }

  const res = await fetch(provider.userInfoUrl!, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) throw new Error("No se pudo obtener info del usuario");
  const data = await res.json();
  return { id: data.id ?? accessToken, name: data.name ?? platform };
}

export async function GET(request: Request) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const errorParam = searchParams.get("error");

  if (errorParam) {
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/kiuclip.html?social_error=access_denied`
    );
  }

  if (!code || !state) {
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/kiuclip.html?social_error=no_code`
    );
  }

  // Validar el estado (CSRF) — el state es UUID no adivable, suficiente como
  // mecanismo de seguridad OAuth. Se verifica user_id en código de aplicación
  // para no depender de que auth.uid() resuelva en RLS del callback.
  const { data: stateRow, error: stateError } = await supabase
    .from("social_oauth_states")
    .select("*")
    .eq("id", state)
    .maybeSingle();

  if (stateError || !stateRow) {
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/kiuclip.html?social_error=invalid_state`
    );
  }

  // Verificar que el estado pertenece al usuario autenticado
  if (stateRow.user_id !== user.id) {
    await supabase.from("social_oauth_states").delete().eq("id", state);
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/kiuclip.html?social_error=invalid_state`
    );
  }

  const platform = stateRow.platform as SocialPlatform;

  // Eliminar el estado usado
  await supabase.from("social_oauth_states").delete().eq("id", state);

  try {
    const tokens = await exchangeCodeForTokens(platform, code, state);
    const providerUser = await getProviderUserInfo(platform, tokens.access_token);

    let expiresAt: string | null = null;
    if (tokens.expires_in) {
      expiresAt = new Date(Date.now() + tokens.expires_in * 1000).toISOString();
    }

    const { data: membership } = await supabase
      .from("memberships")
      .select("account_id")
      .eq("user_id", user.id)
      .maybeSingle();

    const admin = createSupabaseAdminClient();
    const { error: upsertError } = await admin
      .from("social_connections")
      .upsert(
        {
          user_id: user.id,
          account_id: membership?.account_id ?? null,
          platform,
          provider_user_id: providerUser.id,
          provider_user_name: providerUser.name,
          access_token: tokens.access_token,
          refresh_token: tokens.refresh_token ?? null,
          access_token_expires_at: expiresAt,
          scope: tokens.scope ?? null,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id, platform" }
      );

    if (upsertError) {
      return NextResponse.redirect(
        `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/kiuclip.html?social_error=save_failed`
      );
    }

    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/kiuclip.html?social_connected=${encodeURIComponent(platform)}`
    );
  } catch (e) {
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/kiuclip.html?social_error=token_exchange_failed`
    );
  }
}

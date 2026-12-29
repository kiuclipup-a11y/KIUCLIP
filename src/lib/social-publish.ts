import { createSupabaseAdminClient } from "@/lib/supabase-admin";
import { SOCIAL_OAUTH_PROVIDERS, SocialPlatform } from "@/lib/social-oauth";

type Admin = ReturnType<typeof createSupabaseAdminClient>;

export interface PublishResult {
  platform: SocialPlatform;
  success: boolean;
  externalId?: string;
  externalUrl?: string;
  error?: string;
}

export interface PublicationSummary {
  status: "published" | "partial" | "failed";
  platformResults: Record<string, {
    success: boolean;
    externalId: string | null;
    externalUrl: string | null;
    error: string | null;
  }>;
}

interface TokenData {
  access_token: string;
  expires_at: string | null;
}

async function getAccessToken(
  admin: Admin,
  userId: string,
  platform: SocialPlatform
): Promise<string | null> {
  const { data } = await admin
    .from("social_connections")
    .select("access_token, access_token_expires_at, refresh_token")
    .eq("user_id", userId)
    .eq("platform", platform)
    .maybeSingle();

  if (!data?.access_token) return null;

  if (data.access_token_expires_at && new Date(data.access_token_expires_at) <= new Date()) {
    if (data.refresh_token) {
      const refreshed = await refreshToken(platform, data.refresh_token);
      if (refreshed) {
        await admin
          .from("social_connections")
          .update({
            access_token: refreshed.access_token,
            access_token_expires_at: refreshed.expires_at,
            updated_at: new Date().toISOString(),
          })
          .eq("user_id", userId)
          .eq("platform", platform);
        return refreshed.access_token;
      }
    }
    return null;
  }

  return data.access_token;
}

async function refreshToken(
  platform: SocialPlatform,
  refreshTokenValue: string
): Promise<TokenData | null> {
  const provider = SOCIAL_OAUTH_PROVIDERS[platform];
  if (!provider || !provider.clientId || !provider.clientSecret) return null;

  try {
    const bodyParams: Record<string, string> = {
      refresh_token: refreshTokenValue,
      grant_type: "refresh_token",
    };

    if (platform === "YouTube Shorts") {
      bodyParams.client_id = provider.clientId;
      bodyParams.client_secret = provider.clientSecret;
    } else if (platform === "TikTok") {
      bodyParams.client_key = provider.clientId;
      bodyParams.client_secret = provider.clientSecret;
    } else {
      bodyParams.client_id = provider.clientId;
      bodyParams.client_secret = provider.clientSecret;
    }

    const res = await fetch(provider.tokenUrl, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams(bodyParams),
      cache: "no-store",
    });

    if (!res.ok) return null;
    const data = (await res.json()) as Record<string, unknown>;
    const tokenData = platform === "TikTok" && data.data ? (data.data as Record<string, unknown>) : data;

    if (!tokenData.access_token) return null;

    const expiresIn = Number(tokenData.expires_in ?? 3600);
    return {
      access_token: String(tokenData.access_token),
      expires_at: new Date(Date.now() + expiresIn * 1000).toISOString(),
    };
  } catch {
    return null;
  }
}

export async function publishToPlatforms(
  userId: string,
  platforms: SocialPlatform[],
  videoBytes: Uint8Array,
  mimeType: string,
  title: string,
  description: string,
  admin: Admin = createSupabaseAdminClient(),
  visibility: string = "Público",
  videoUrl: string = ""
): Promise<PublishResult[]> {
  const results: PublishResult[] = [];

  for (const platform of platforms) {
    try {
      const accessToken = await getAccessToken(admin, userId, platform);
      if (!accessToken) {
        results.push({ platform, success: false, error: "No hay conexión activa para esta plataforma" });
        continue;
      }

      results.push(
        await uploadVideo(
          platform,
          accessToken,
          videoBytes,
          mimeType,
          title,
          description,
          visibility,
          videoUrl
        )
      );
    } catch (e) {
      results.push({
        platform,
        success: false,
        error: e instanceof Error ? e.message : "Error desconocido",
      });
    }
  }

  return results;
}

export function summarizePublishResults(
  results: PublishResult[]
): PublicationSummary {
  const successCount = results.filter((r) => r.success).length;
  const status: PublicationSummary["status"] =
    results.length > 0 && successCount === results.length
      ? "published"
      : successCount > 0
        ? "partial"
        : "failed";

  const platformResults: PublicationSummary["platformResults"] = {};
  for (const result of results) {
    platformResults[result.platform] = {
      success: result.success,
      externalId: result.externalId ?? null,
      externalUrl: result.externalUrl ?? null,
      error: result.error ?? null,
    };
  }

  return { status, platformResults };
}

async function uploadVideo(
  platform: SocialPlatform,
  accessToken: string,
  videoBytes: Uint8Array,
  mimeType: string,
  title: string,
  description: string,
  visibility: string = "Público",
  videoUrl: string = ""
): Promise<PublishResult> {
  switch (platform) {
    case "YouTube Shorts":
      return publishYouTubeShorts(accessToken, videoBytes, mimeType, title, description, visibility);
    case "TikTok":
      return publishTikTok(accessToken, videoBytes, mimeType, title, description, visibility);
    case "Instagram Reels":
      return publishInstagramReels(accessToken, videoUrl, title, description);
    case "Facebook Reels":
      return publishFacebookReels(accessToken, videoBytes, mimeType, title, description);
    default:
      return { platform, success: false, error: "Plataforma no soportada" };
  }
}

async function publishInstagramReels(
  accessToken: string,
  videoUrl: string,
  title: string,
  description: string
): Promise<PublishResult> {
  if (!videoUrl || !/^https:\/\//i.test(videoUrl)) {
    return {
      platform: "Instagram Reels",
      success: false,
      error: "Instagram Reels requiere una URL pública HTTPS del video (no se publicó nada).",
    };
  }

  const pagesRes = await fetch(
    "https://graph.facebook.com/v27.0/me/accounts?fields=id,name,instagram_business_account&limit=50",
    {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    }
  );
  if (!pagesRes.ok) {
    return {
      platform: "Instagram Reels",
      success: false,
      error: `Instagram pages falló: ${await pagesRes.text()}`,
    };
  }

  const pagesData = (await pagesRes.json().catch(() => null)) as {
    data?: Array<{ id: string; instagram_business_account?: { id?: string } }>;
  } | null;
  const igUserId = pagesData?.data?.find((p) => p.instagram_business_account?.id)
    ?.instagram_business_account?.id;

  if (!igUserId) {
    return {
      platform: "Instagram Reels",
      success: false,
      error: "No se encontró una cuenta de Instagram Business/Creator vinculada a tu página de Facebook.",
    };
  }

  const caption = [title, description].filter(Boolean).join("\n").slice(0, 2200);
  const createRes = await fetch(`https://graph.facebook.com/v27.0/${igUserId}/media`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      media_type: "REELS",
      video_url: videoUrl,
      caption,
      share_to_feed: true,
      access_token: accessToken,
    }),
    cache: "no-store",
  });
  if (!createRes.ok) {
    return {
      platform: "Instagram Reels",
      success: false,
      error: `Instagram container falló: ${await createRes.text()}`,
    };
  }

  const createData = (await createRes.json().catch(() => null)) as { id?: string } | null;
  const containerId = createData?.id;
  if (!containerId) {
    return {
      platform: "Instagram Reels",
      success: false,
      error: "Instagram no devolvió ID del contenedor de Reels.",
    };
  }

  // Esperar a que Meta procese el contenedor de video (máx ~90s).
  let ready = false;
  for (let i = 0; i < 18; i += 1) {
    await new Promise((r) => setTimeout(r, 5000));
    const statusRes = await fetch(
      `https://graph.facebook.com/v27.0/${containerId}?fields=status_code,status&access_token=${encodeURIComponent(accessToken)}`,
      { cache: "no-store" }
    );
    if (!statusRes.ok) continue;
    const statusData = (await statusRes.json().catch(() => null)) as {
      status_code?: string;
      status?: string;
    } | null;
    if (statusData?.status_code === "FINISHED") {
      ready = true;
      break;
    }
    if (statusData?.status_code === "ERROR" || statusData?.status_code === "EXPIRED") {
      return {
        platform: "Instagram Reels",
        success: false,
        error: `Instagram rechazó el video: ${statusData.status || statusData.status_code}`,
      };
    }
  }

  if (!ready) {
    return {
      platform: "Instagram Reels",
      success: false,
      error: "Tiempo de espera agotado procesando el contenedor de Instagram Reels.",
    };
  }

  const publishRes = await fetch(`https://graph.facebook.com/v27.0/${igUserId}/media_publish`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      creation_id: containerId,
      access_token: accessToken,
    }),
    cache: "no-store",
  });
  if (!publishRes.ok) {
    return {
      platform: "Instagram Reels",
      success: false,
      error: `Instagram media_publish falló: ${await publishRes.text()}`,
    };
  }

  const publishData = (await publishRes.json().catch(() => null)) as { id?: string } | null;
  if (!publishData?.id) {
    return {
      platform: "Instagram Reels",
      success: false,
      error: "Instagram no devolvió ID del Reel publicado.",
    };
  }

  return {
    platform: "Instagram Reels",
    success: true,
    externalId: publishData.id,
    externalUrl: `https://www.instagram.com/reel/${publishData.id}/`,
  };
}

function youtubePrivacyFor(visibility: string): "public" | "unlisted" | "private" {
  if (visibility === "Oculto") return "unlisted";
  if (visibility === "Privado") return "private";
  return "public";
}

function tiktokPrivacyFor(visibility: string): "PUBLIC_TO_EVERYONE" | "SELF_ONLY" {
  if (visibility === "Privado" || visibility === "Oculto") return "SELF_ONLY";
  return "PUBLIC_TO_EVERYONE";
}

async function publishYouTubeShorts(
  accessToken: string,
  videoBytes: Uint8Array,
  mimeType: string,
  title: string,
  description: string,
  visibility: string = "Público"
): Promise<PublishResult> {
  const initRes = await fetch(
    "https://www.googleapis.com/upload/youtube/v3/videos?part=snippet,status&uploadType=resumable",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
        "X-Upload-Content-Type": mimeType,
        "X-Upload-Content-Length": String(videoBytes.length),
      },
      body: JSON.stringify({
        snippet: {
          title: title.slice(0, 100),
          description: description.slice(0, 5000),
          tags: ["shorts"],
        },
        status: {
          privacyStatus: youtubePrivacyFor(visibility),
          selfDeclaredMadeForKids: false,
        },
      }),
      cache: "no-store",
    }
  );

  if (!initRes.ok) {
    return {
      platform: "YouTube Shorts",
      success: false,
      error: `YouTube init falló: ${await initRes.text()}`,
    };
  }

  const uploadUrl = initRes.headers.get("Location");
  if (!uploadUrl) {
    return { platform: "YouTube Shorts", success: false, error: "YouTube no devolvió URL de subida" };
  }

  let rangeEnd = videoBytes.length - 1;
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const uploadRes = await fetch(uploadUrl, {
      method: "PUT",
      headers: {
        "Content-Type": mimeType,
        "Content-Range": `bytes 0-${rangeEnd}/${videoBytes.length}`,
      },
      body: videoBytes.slice(0, rangeEnd + 1),
      cache: "no-store",
    });

    if (uploadRes.status === 308) {
      const rangeHeader = uploadRes.headers.get("Range") ?? "";
      const match = /bytes (\d+)-/.exec(rangeHeader);
      if (!match) {
        return { platform: "YouTube Shorts", success: false, error: "YouTube no informó el siguiente rango" };
      }
      rangeEnd = Number(match[1]);
      if (!Number.isFinite(rangeEnd)) {
        return { platform: "YouTube Shorts", success: false, error: "Rango de YouTube inválido" };
      }
      continue;
    }

    if (!uploadRes.ok) {
      return {
        platform: "YouTube Shorts",
        success: false,
        error: `YouTube upload falló: ${await uploadRes.text()}`,
      };
    }

    const data = (await uploadRes.json().catch(() => null)) as { id?: string } | null;
    if (!data?.id) {
      return { platform: "YouTube Shorts", success: false, error: "YouTube no devolvió el ID del video" };
    }

    return {
      platform: "YouTube Shorts",
      success: true,
      externalId: data.id,
      externalUrl: `https://youtube.com/shorts/${data.id}`,
    };
  }

  return { platform: "YouTube Shorts", success: false, error: "YouTube subida reiterada" };
}

async function publishTikTok(
  accessToken: string,
  videoBytes: Uint8Array,
  mimeType: string,
  title: string,
  description: string,
  visibility: string = "Público"
): Promise<PublishResult> {
  const chunkSize = Math.min(64 * 1024 * 1024, videoBytes.length);
  const totalChunks = Math.max(1, Math.ceil(videoBytes.length / chunkSize));

  const initRes = await fetch("https://open.tiktokapis.com/v2/post/publish/video/init/", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      source_info: {
        source: "FILE_UPLOAD",
        video_size: videoBytes.length,
        chunk_size: chunkSize,
        total_chunk_count: totalChunks,
      },
      post_info: {
        title: title.slice(0, 150),
        description: description.slice(0, 2200),
        privacy_level: tiktokPrivacyFor(visibility),
        disable_duet: false,
        disable_comment: false,
        disable_stitch: false,
        video_cover_timestamp_ms: 1000,
      },
    }),
    cache: "no-store",
  });

  if (!initRes.ok) {
    return {
      platform: "TikTok",
      success: false,
      error: `TikTok init falló: ${await initRes.text()}`,
    };
  }

  const initData = (await initRes.json()) as {
    data?: { upload_url?: string; publish_id?: string };
  };
  const uploadUrl = initData.data?.upload_url;
  const publishId = initData.data?.publish_id;

  if (!uploadUrl || !publishId) {
    return { platform: "TikTok", success: false, error: "TikTok no devolvió URL de upload" };
  }

  for (let index = 0; index < totalChunks; index += 1) {
    const start = index * chunkSize;
    const end = Math.min(start + chunkSize, videoBytes.length) - 1;
    const uploadRes = await fetch(uploadUrl, {
      method: "PUT",
      headers: {
        "Content-Type": mimeType,
        "Content-Range": `bytes ${start}-${end}/${videoBytes.length}`,
      },
      body: videoBytes.slice(start, end + 1),
      cache: "no-store",
    });

    if (!uploadRes.ok) {
      return {
        platform: "TikTok",
        success: false,
        error: `TikTok upload falló (chunk ${index + 1}): ${await uploadRes.text()}`,
      };
    }
  }

  // En Content Posting API v2 (FILE_UPLOAD), la subida final ya dispara la publicación;
  // consultamos el estado para detectar errores inmediatos sin llamar a un endpoint inexistente.
  const statusRes = await fetch("https://open.tiktokapis.com/v2/post/publish/status/fetch/", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ publish_id: publishId }),
    cache: "no-store",
  }).catch(() => null);

  if (statusRes?.ok) {
    const statusJson = (await statusRes.json().catch(() => null)) as {
      data?: { status?: string; fail_reason?: string };
    } | null;
    if (statusJson?.data?.status === "FAILED") {
      return {
        platform: "TikTok",
        success: false,
        error: `TikTok publicación falló: ${statusJson.data.fail_reason || "FAILED"}`,
      };
    }
  }

  return {
    platform: "TikTok",
    success: true,
    externalId: publishId,
    externalUrl: `https://tiktok.com`,
  };
}

async function publishFacebookReels(
  accessToken: string,
  videoBytes: Uint8Array,
  _mimeType: string,
  title: string,
  description: string
): Promise<PublishResult> {
  const pagesRes = await fetch(
    "https://graph.facebook.com/v27.0/me/accounts?fields=id,name,access_token&limit=50",
    {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    }
  );

  if (!pagesRes.ok) {
    return {
      platform: "Facebook Reels",
      success: false,
      error: `Facebook pages falló: ${await pagesRes.text()}`,
    };
  }

  const pagesData = (await pagesRes.json()) as {
    data?: Array<{ id: string; name: string; access_token?: string }>;
  };
  const page = pagesData.data?.[0];
  if (!page) {
    return {
      platform: "Facebook Reels",
      success: false,
      error: "No hay páginas Facebook con permiso para publicar",
    };
  }

  const pageToken = page.access_token || accessToken;

  // Flujo oficial de Facebook Reels en 3 fases: start -> upload -> finish
  const startRes = await fetch(
    `https://graph.facebook.com/v27.0/${page.id}/video_reels`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        upload_phase: "start",
        access_token: pageToken,
      }),
      cache: "no-store",
    }
  );

  if (!startRes.ok) {
    return {
      platform: "Facebook Reels",
      success: false,
      error: `Facebook Reels start falló: ${await startRes.text()}`,
    };
  }

  const startData = (await startRes.json().catch(() => null)) as {
    video_id?: string;
    upload_url?: string;
  } | null;
  if (!startData?.video_id || !startData.upload_url) {
    return {
      platform: "Facebook Reels",
      success: false,
      error: "Facebook Reels no devolvió video_id/upload_url",
    };
  }

  const uploadRes = await fetch(startData.upload_url, {
    method: "POST",
    headers: {
      Authorization: `OAuth ${pageToken}`,
      offset: "0",
      file_size: String(videoBytes.length),
      "Content-Type": "application/octet-stream",
    },
    body: Buffer.from(videoBytes),
    cache: "no-store",
  });

  if (!uploadRes.ok) {
    return {
      platform: "Facebook Reels",
      success: false,
      error: `Facebook Reels upload falló: ${await uploadRes.text()}`,
    };
  }

  const caption = [title, description].filter(Boolean).join("\n").slice(0, 2200);
  const finishRes = await fetch(
    `https://graph.facebook.com/v27.0/${page.id}/video_reels`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        upload_phase: "finish",
        access_token: pageToken,
        video_id: startData.video_id,
        video_state: "PUBLISHED",
        description: caption,
      }),
      cache: "no-store",
    }
  );

  if (!finishRes.ok) {
    return {
      platform: "Facebook Reels",
      success: false,
      error: `Facebook Reels finish falló: ${await finishRes.text()}`,
    };
  }

  return {
    platform: "Facebook Reels",
    success: true,
    externalId: startData.video_id,
    externalUrl: `https://www.facebook.com/reel/${startData.video_id}`,
  };
}
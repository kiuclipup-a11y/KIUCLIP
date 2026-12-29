import { createHash, createHmac } from "node:crypto";

export type SocialPlatform = "YouTube Shorts" | "TikTok" | "Instagram Reels" | "Facebook Reels";

export interface SocialOAuthProvider {
  platform: SocialPlatform;
  clientId: string | undefined;
  clientSecret: string | undefined;
  authorizeUrl: string;
  tokenUrl: string;
  scopes: string[];
  redirectUri: string;
  userInfoUrl?: string;
}

function getEnv(name: string): string | undefined {
  return process.env[name] ?? undefined;
}

function buildRedirectUri(): string {
  const base = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  return base.replace(/\/$/, "") + "/api/social/callback";
}

const REDIRECT_URI = buildRedirectUri();

export const SOCIAL_OAUTH_PROVIDERS: Record<SocialPlatform, SocialOAuthProvider> = {
  "YouTube Shorts": {
    platform: "YouTube Shorts",
    clientId: getEnv("YOUTUBE_CLIENT_ID"),
    clientSecret: getEnv("YOUTUBE_CLIENT_SECRET"),
    authorizeUrl: "https://accounts.google.com/o/oauth2/v2/auth",
    tokenUrl: "https://oauth2.googleapis.com/token",
    scopes: [
      "https://www.googleapis.com/auth/youtube.upload",
      "https://www.googleapis.com/auth/youtube.readonly",
    ],
    redirectUri: REDIRECT_URI,
  },
  TikTok: {
    platform: "TikTok",
    clientId: getEnv("TIKTOK_CLIENT_ID"),
    clientSecret: getEnv("TIKTOK_CLIENT_SECRET"),
    authorizeUrl: "https://www.tiktok.com/v2/auth/authorize/",
    tokenUrl: "https://open.tiktokapis.com/v2/oauth/token/",
    scopes: ["user.info.basic", "video.upload", "video.publish"],
    redirectUri: REDIRECT_URI,
  },
  "Instagram Reels": {
    platform: "Instagram Reels",
    clientId: getEnv("INSTAGRAM_CLIENT_ID"),
    clientSecret: getEnv("INSTAGRAM_CLIENT_SECRET"),
    authorizeUrl: "https://www.facebook.com/v27.0/dialog/oauth",
    tokenUrl: "https://graph.facebook.com/v27.0/oauth/access_token",
    scopes: ["instagram_basic", "instagram_content_publish", "pages_show_list", "pages_read_engagement"],
    redirectUri: REDIRECT_URI,
    userInfoUrl: "https://graph.facebook.com/v27.0/me",
  },
  "Facebook Reels": {
    platform: "Facebook Reels",
    clientId: getEnv("FACEBOOK_CLIENT_ID"),
    clientSecret: getEnv("FACEBOOK_CLIENT_SECRET"),
    authorizeUrl: "https://www.facebook.com/v27.0/dialog/oauth",
    tokenUrl: "https://graph.facebook.com/v27.0/oauth/access_token",
    scopes: [
      "pages_show_list",
      "pages_read_engagement",
      "pages_manage_posts",
    ],
    redirectUri: REDIRECT_URI,
    userInfoUrl: "https://graph.facebook.com/v27.0/me",
  },
};

export function getProvider(platform: SocialPlatform): SocialOAuthProvider | null {
  return SOCIAL_OAUTH_PROVIDERS[platform] ?? null;
}

export function isConfigured(platform: SocialPlatform): boolean {
  const p = SOCIAL_OAUTH_PROVIDERS[platform];
  return !!p?.clientId && !!p?.clientSecret;
}

export function getTikTokCodeVerifier(state: string, clientSecret: string): string {
  return createHmac("sha256", clientSecret).update("kiu-clip:tiktok:pkce:").update(state).digest("base64url");
}

export function buildAuthorizeUrl(platform: SocialPlatform, state: string): string | null {
  const provider = SOCIAL_OAUTH_PROVIDERS[platform];
  if (!provider || !provider.clientId) return null;

  const params = new URLSearchParams();
  if (platform === "YouTube Shorts") {
    params.set("client_id", provider.clientId);
    params.set("redirect_uri", provider.redirectUri);
    params.set("scope", provider.scopes.join(" "));
    params.set("response_type", "code");
    params.set("access_type", "offline");
    params.set("prompt", "consent");
    params.set("state", state);
  } else if (platform === "TikTok") {
    params.set("client_key", provider.clientId);
    params.set("redirect_uri", provider.redirectUri);
    params.set("scope", provider.scopes.join(","));
    params.set("response_type", "code");
    params.set("state", state);
    const verifier = getTikTokCodeVerifier(state, provider.clientSecret || "");
    params.set("code_challenge", createHash("sha256").update(verifier).digest("hex"));
    params.set("code_challenge_method", "S256");
  } else {
    // Instagram / Facebook (Facebook OAuth)
    params.set("client_id", provider.clientId);
    params.set("redirect_uri", provider.redirectUri);
    params.set("scope", provider.scopes.join(","));
    params.set("response_type", "code");
    params.set("state", state);
  }

  return provider.authorizeUrl + "?" + params.toString();
}

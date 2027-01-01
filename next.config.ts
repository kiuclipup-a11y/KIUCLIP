import type { NextConfig } from "next";

function supabaseOrigin(): string | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url) return null;
  try {
    return new URL(url).origin;
  } catch {
    return null;
  }
}

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    const supabase = supabaseOrigin();
    const connectSrc = [
      "'self'",
      supabase,
      "https://*.supabase.co",
      "wss://*.supabase.co",
      "https://api.paypal.com",
      "https://api.sandbox.paypal.com",
      "https://www.googleapis.com",
      "https://www.tiktok.com",
      "https://graph.instagram.com",
      "https://graph.facebook.com",
      "wss:",
      "ws:",
    ]
      .filter(Boolean)
      .join(" ");

    return [
      {
        source: "/sw.js",
        headers: [
          { key: "Cache-Control", value: "no-store, no-cache, must-revalidate, max-age=0" },
        ],
      },
      {
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "X-DNS-Prefetch-Control", value: "off" },
          { key: "X-Download-Options", value: "noopen" },
          {
            key: "Content-Security-Policy",
            value:
              "default-src 'self'; " +
              "script-src 'self' 'unsafe-inline'" +
              (process.env.NODE_ENV === "production" ? "" : " 'unsafe-eval'") +
              " https://cdn.tailwindcss.com https://fonts.googleapis.com; " +
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; " +
              "img-src 'self' data: https: blob:; " +
              "media-src 'self' blob: https:; " +
              "font-src 'self' https://fonts.gstatic.com; " +
              "frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com https://*.youtube.com https://*.ytimg.com https://player.twitch.tv https://*.twitch.tv; " +
              `connect-src ${connectSrc}; ` +
              "object-src 'none'; " +
              "base-uri 'self'; " +
              "form-action 'self';",
          },
          ...(process.env.NODE_ENV === "production"
            ? [{ key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains; preload" }]
            : []),
        ],
      },
    ];
  },
};

export default nextConfig;

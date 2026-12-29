import { NextResponse } from "next/server";
import { isConfigured } from "@/lib/social-oauth";

const PLATFORMS: Array<"YouTube Shorts" | "TikTok" | "Instagram Reels" | "Facebook Reels"> = [
  "YouTube Shorts",
  "TikTok",
  "Instagram Reels",
  "Facebook Reels",
];

export async function GET() {
  const configured = Object.fromEntries(
    PLATFORMS.map((p) => [p, isConfigured(p)])
  );
  return NextResponse.json({ configured });
}

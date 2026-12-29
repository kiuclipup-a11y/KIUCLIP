import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase-server";

const LEVEL_DEFAULTS: Record<string, Record<string, number>> = {
  equilibrado: { score: 25, audio: 45, motion: 40, pause: 5, minClips: 3 },
  "alta-frecuencia": { score: 15, audio: 30, motion: 25, pause: 7, minClips: 6 },
  precision: { score: 35, audio: 55, motion: 50, pause: 4, minClips: 2 },
};

const LEVEL_RANGES: Record<string, [number, number]> = {
  score: [5, 60],
  audio: [10, 80],
  motion: [10, 80],
  pause: [1, 15],
  minClips: [1, 30],
};

const QUALITIES = ["720/480", "1080/720", "4K"];
const PLATFORMS = ["YouTube Shorts", "TikTok", "Instagram Reels", "Facebook Reels"];
const SIGNALS = [
  "Humor y risas",
  "Sorpresa y reacciones",
  "Polémica / problemas",
  "Momentos clave / revelaciones",
  "Debate y tensión",
  "Emoción / euforia",
  "Datos y consejos rápidos",
  "Preguntas de audiencia",
  "Remates y cierres fuertes",
];

const DEFAULTS = {
  levels: LEVEL_DEFAULTS,
  defaultQuality: "720/480",
  defaultMin: 5,
  defaultMax: 60,
  connectedPlatforms: [] as string[],
  signals: [
    "Humor y risas",
    "Sorpresa y reacciones",
    "Polémica / problemas",
    "Momentos clave / revelaciones",
  ] as string[],
  autoSubs: true,
  notifications: true,
};

function clampInt(v: unknown, min: number, max: number, fallback: number): number {
  const n = Number(v);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.round(n)));
}

function sanitizeLevels(raw: unknown): Record<string, Record<string, number>> {
  const input = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const out: Record<string, Record<string, number>> = {};
  for (const [levelKey, defaults] of Object.entries(LEVEL_DEFAULTS)) {
    const levelInput = (input[levelKey] && typeof input[levelKey] === "object"
      ? input[levelKey]
      : {}) as Record<string, unknown>;
    const level: Record<string, number> = {};
    for (const [field, [min, max]] of Object.entries(LEVEL_RANGES)) {
      level[field] = clampInt(levelInput[field], min, max, defaults[field]);
    }
    out[levelKey] = level;
  }
  return out;
}

function sanitizeStringList(raw: unknown, allowed: string[], max: number): string[] {
  if (!Array.isArray(raw)) return [];
  const normalized = raw.map((v) => (v === "Facebook" ? "Facebook Reels" : v));
  return Array.from(
    new Set(
      normalized.filter(
        (v): v is string => typeof v === "string" && allowed.includes(v)
      )
    )
  ).slice(0, max);
}

function mapSettings(row: Record<string, unknown> | null) {
  if (!row) {
    return {
      ...DEFAULTS,
      levels: JSON.parse(JSON.stringify(LEVEL_DEFAULTS)) as typeof DEFAULTS.levels,
      connectedPlatforms: [],
      signals: [...DEFAULTS.signals],
    };
  }
  return {
    levels: sanitizeLevels(row.levels),
    defaultQuality: QUALITIES.includes(row.default_quality as string)
      ? (row.default_quality as string)
      : DEFAULTS.defaultQuality,
    defaultMin: clampInt(row.default_min, 1, 300, DEFAULTS.defaultMin),
    defaultMax: clampInt(row.default_max, 5, 1800, DEFAULTS.defaultMax),
    connectedPlatforms: sanitizeStringList(row.connected_platforms, PLATFORMS, 4),
    signals: sanitizeStringList(row.signals, SIGNALS, SIGNALS.length),
    autoSubs: row.auto_subs !== false,
    notifications: row.notifications !== false,
  };
}

async function loadSettings(userId: string) {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("app_settings")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();
  return mapSettings(data as Record<string, unknown> | null);
}

export async function GET() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }
  const settings = await loadSettings(user.id);
  return NextResponse.json({ settings });
}

export async function PUT(request: Request) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const current = await loadSettings(user.id);

  let defaultMin = current.defaultMin;
  let defaultMax = current.defaultMax;
  if (body.defaultMin !== undefined) {
    defaultMin = clampInt(body.defaultMin, 1, 300, current.defaultMin);
  }
  if (body.defaultMax !== undefined) {
    defaultMax = clampInt(body.defaultMax, 5, 1800, current.defaultMax);
  }
  if (defaultMax < defaultMin) {
    return NextResponse.json(
      { error: "La duración máxima debe ser mayor o igual que la mínima" },
      { status: 400 }
    );
  }

  const qualityRaw = typeof body.defaultQuality === "string" ? body.defaultQuality : "";
  const defaultQuality = QUALITIES.includes(qualityRaw)
    ? qualityRaw
    : current.defaultQuality;

  const levels =
    body.levels !== undefined ? sanitizeLevels(body.levels) : current.levels;
  const connectedPlatforms =
    body.connectedPlatforms !== undefined
      ? sanitizeStringList(body.connectedPlatforms, PLATFORMS, 4)
      : current.connectedPlatforms;
  const signals =
    body.signals !== undefined
      ? sanitizeStringList(body.signals, SIGNALS, SIGNALS.length)
      : current.signals;
  const autoSubs =
    body.autoSubs !== undefined
      ? body.autoSubs === true || body.autoSubs === "true" || body.autoSubs === 1
      : current.autoSubs;
  const notifications =
    body.notifications !== undefined
      ? body.notifications === true || body.notifications === "true" || body.notifications === 1
      : current.notifications;

  const { data: membership } = await supabase
    .from("memberships")
    .select("account_id")
    .eq("user_id", user.id)
    .maybeSingle();

  const { error } = await supabase.from("app_settings").upsert(
    {
      user_id: user.id,
      account_id: membership?.account_id ?? null,
      levels,
      default_quality: defaultQuality,
      default_min: defaultMin,
      default_max: defaultMax,
      connected_platforms: connectedPlatforms,
      signals,
      auto_subs: autoSubs,
      notifications,
    },
    { onConflict: "user_id" }
  );
  if (error) {
    console.error("app settings save failed:", error);
    return NextResponse.json(
      { error: "No se pudo guardar la configuración" },
      { status: 500 }
    );
  }

  const settings = await loadSettings(user.id);
  return NextResponse.json({ settings });
}

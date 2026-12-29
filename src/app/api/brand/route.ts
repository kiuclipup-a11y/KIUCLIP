import { NextResponse } from "next/server";
import { accessSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { homedir } from "node:os";
import { join } from "node:path";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { createSupabaseAdminClient } from "@/lib/supabase-admin";

function isLocalSubtitleEngineReady(): boolean {
  const pythonPaths = [
    process.env.WHISPER_VENV_PYTHON || "",
    join(homedir(), ".local/share/kiu/whisper-venv/bin/python"),
  ].filter(Boolean);
  for (const python of pythonPaths) {
    try {
      accessSync(python);
      const probe = spawnSync(python, ["-c", "import faster_whisper"], {
        encoding: "utf8",
        timeout: 10000,
      });
      if (probe.status === 0) return true;
    } catch {}
  }
  for (const model of [
    process.env.WHISPER_CPP_MODEL || "",
    join(homedir(), ".local/share/kiu/whisper-models/ggml-base.bin"),
    join(homedir(), ".local/share/kiu/whisper-models/ggml-small.bin"),
    join(homedir(), ".local/share/kiu/whisper-models/ggml-tiny.bin"),
  ].filter(Boolean)) {
    try {
      accessSync(model);
      const probe = spawnSync("whisper-cli", ["-h"], { encoding: "utf8", timeout: 5000 });
      if (
        probe.status === 0 ||
        (probe.error as NodeJS.ErrnoException | undefined)?.code !== "ENOENT"
      ) return true;
    } catch {}
  }
  try {
    const probe = spawnSync("python3", ["-c", "import whisper"], {
      encoding: "utf8",
      timeout: 10000,
    });
    if (probe.status === 0) return true;
  } catch {}
  return false;
}

export const SUBTITLE_FONT_CLASSES = [
  "font-sans-heavy font-bold",
  "font-condensed font-bold uppercase anim-pop color-split-yellow-palette",
  "font-serif-elegant italic font-bold anim-fade color-split-yellow-white",
  "font-typewriter tracking-wider anim-typewriter",
  "font-rounded font-bold",
  "font-classic-serif italic",
  "font-geometric font-bold uppercase anim-rise",
  "font-slab font-bold color-split-yellow-white",
  "font-digital uppercase tracking-widest",
  "font-script italic",
  "font-humanist font-semibold color-split-yellow-white",
  "font-mono-clean font-bold uppercase anim-fade",
  "font-condensed font-bold uppercase anim-pop",
  "font-serif-elegant italic font-bold anim-fade",
  "font-slab font-bold",
  "font-humanist font-semibold",
] as const;

export const DEFAULT_BRAND_SETTINGS = {
  lastSourceName: "",
  activeLogoId: null as string | null,
  logoScale: 100,
  logoX: 50,
  logoY: 18,
  activeLogo2Id: null as string | null,
  logo2Scale: null as number | null,
  logo2X: null as number | null,
  logo2Y: null as number | null,
  activeFrameId: null as string | null,
  frameScale: 100,
  frameX: 50,
  frameY: 50,
  subtitleAssign: true,
  subtitleAutoGenerate: false,
  subtitleAutoLang: "es",
  subtitleAutoMode: "phrases",
  subtitleFontClass: "font-sans-heavy font-bold" as string,
  subtitlePosition: "center",
  subtitleColor: "#D3BBFF",
  subtitleSize: 18,
  subtitleCaps: false,
};

const POSITIONS = ["center", "start", "end"];
const DEFAULT_FRAME_IDS = ["default-1", "default-2", "default-3"];
const LOGO_URL_TTL_SECONDS = 60 * 60;

function settingsToCamel(
  row: Record<string, unknown> | null,
  appAutoSubs: boolean = false
) {
  if (!row) {
    return {
      ...DEFAULT_BRAND_SETTINGS,
      subtitleAutoGenerate: appAutoSubs,
    };
  }
  return {
    lastSourceName: typeof row.last_source_name === "string" ? row.last_source_name : "",
    activeLogoId: typeof row.active_logo_id === "string" ? row.active_logo_id : null,
    logoScale: Number(row.logo_scale ?? 100),
    logoX: Number(row.logo_x ?? 50),
    logoY: Number(row.logo_y ?? 18),
    activeLogo2Id: typeof row.active_logo_2_id === "string" ? row.active_logo_2_id : null,
    logo2Scale: row.logo_2_scale == null ? null : Number(row.logo_2_scale),
    logo2X: row.logo_2_x == null ? null : Number(row.logo_2_x),
    logo2Y: row.logo_2_y == null ? null : Number(row.logo_2_y),
    activeFrameId: typeof row.active_frame_id === "string" ? row.active_frame_id : null,
    frameScale: Number(row.frame_scale ?? 100),
    frameX: Number(row.frame_x ?? 50),
    frameY: Number(row.frame_y ?? 50),
    subtitleAssign: row.subtitle_assign !== false,
    subtitleAutoGenerate:
      typeof row.subtitle_auto_generate === "boolean"
        ? row.subtitle_auto_generate
        : appAutoSubs,
    subtitleAutoLang:
      typeof row.subtitle_auto_lang === "string" ? row.subtitle_auto_lang : "es",
    subtitleAutoMode:
      typeof row.subtitle_auto_mode === "string" ? row.subtitle_auto_mode : "phrases",
    subtitleFontClass:
      typeof row.subtitle_font_class === "string"
        ? row.subtitle_font_class
        : DEFAULT_BRAND_SETTINGS.subtitleFontClass,
    subtitlePosition:
      typeof row.subtitle_position === "string" ? row.subtitle_position : "center",
    subtitleColor:
      typeof row.subtitle_color === "string" ? row.subtitle_color : "#D3BBFF",
    subtitleSize: Number(row.subtitle_size ?? 18),
    subtitleCaps: row.subtitle_caps === true,
  };
}

function boundedInteger(
  body: Record<string, unknown>,
  key: string,
  fallback: number,
  min: number,
  max: number
): number | string {
  const raw = body[key];
  if (raw === undefined || raw === null || raw === "") return fallback;
  const value = Number(raw);
  if (!Number.isFinite(value) || !Number.isInteger(value)) {
    return `El campo ${key} debe ser un entero`;
  }
  if (value < min || value > max) {
    return `El campo ${key} debe estar entre ${min} y ${max}`;
  }
  return value;
}

export function validateBrandInput(body: Record<string, unknown>) {
  const lastSourceName =
    typeof body.lastSourceName === "string" ? body.lastSourceName.trim().slice(0, 120) : "";
  const activeLogoId =
    body.activeLogoId === null || body.activeLogoId === undefined
      ? null
      : typeof body.activeLogoId === "string" && body.activeLogoId.trim()
        ? body.activeLogoId.trim()
        : null;
  const logoScale = boundedInteger(body, "logoScale", 100, 1, 1000);
  if (typeof logoScale === "string") return { error: logoScale };
  const logoX = boundedInteger(body, "logoX", 50, 0, 100);
  if (typeof logoX === "string") return { error: logoX };
  const logoY = boundedInteger(body, "logoY", 18, 0, 100);
  if (typeof logoY === "string") return { error: logoY };
  const activeLogo2Id =
    body.activeLogo2Id === null || body.activeLogo2Id === undefined
      ? null
      : typeof body.activeLogo2Id === "string" && body.activeLogo2Id.trim()
        ? body.activeLogo2Id.trim()
        : null;
  const optionalLayerNumber = (key: string): number | null | string => {
    const raw = body[key];
    if (raw === undefined || raw === null || raw === "") return null;
    const value = Number(raw);
    return Number.isFinite(value) ? value : `El campo ${key} debe ser numérico`;
  };
  const logo2Scale = optionalLayerNumber("logo2Scale");
  if (typeof logo2Scale === "string") return { error: logo2Scale };
  const logo2X = optionalLayerNumber("logo2X");
  if (typeof logo2X === "string") return { error: logo2X };
  const logo2Y = optionalLayerNumber("logo2Y");
  if (typeof logo2Y === "string") return { error: logo2Y };
  const frameScale = boundedInteger(body, "frameScale", 100, 1, 1000);
  if (typeof frameScale === "string") return { error: frameScale };
  const frameX = boundedInteger(body, "frameX", 50, 0, 100);
  if (typeof frameX === "string") return { error: frameX };
  const frameY = boundedInteger(body, "frameY", 50, 0, 100);
  if (typeof frameY === "string") return { error: frameY };
  const activeFrameId =
    body.activeFrameId === null || body.activeFrameId === undefined
      ? null
      : typeof body.activeFrameId === "string" && body.activeFrameId.trim()
        ? body.activeFrameId.trim()
        : null;
  const subtitleAssign = body.subtitleAssign !== false;
  const subtitleFontClass =
    typeof body.subtitleFontClass === "string"
      ? body.subtitleFontClass
      : DEFAULT_BRAND_SETTINGS.subtitleFontClass;
  const subtitlePosition =
    typeof body.subtitlePosition === "string" ? body.subtitlePosition : "center";
  const subtitleColor =
    typeof body.subtitleColor === "string" ? body.subtitleColor.toUpperCase() : "#D3BBFF";
  const subtitleSize = boundedInteger(body, "subtitleSize", 18, 12, 36);
  if (typeof subtitleSize === "string") return { error: subtitleSize };

  if (
    !(SUBTITLE_FONT_CLASSES as readonly string[]).includes(subtitleFontClass)
  ) {
    return { error: "Estilo de subtítulo inválido" as const };
  }
  if (!POSITIONS.includes(subtitlePosition)) {
    return { error: "Posición de subtítulo inválida" as const };
  }
  if (!/^#[0-9A-F]{6}$/.test(subtitleColor)) {
    return { error: "Color de subtítulo inválido" as const };
  }

  return {
    value: {
      lastSourceName,
      activeLogoId,
      logoScale,
      logoX,
      logoY,
      activeLogo2Id,
      logo2Scale,
      logo2X,
      logo2Y,
      activeFrameId,
      frameScale,
      frameX,
      frameY,
      subtitleAssign,
      subtitleFontClass,
      subtitlePosition,
      subtitleColor,
      subtitleSize,
      subtitleCaps: body.subtitleCaps === true,
    },
  };
}

async function loadBrand(userId: string) {
  const supabase = await createSupabaseServerClient();
  const [{ data: settingsRow }, { data: appSettingsRow }] = await Promise.all([
    supabase
      .from("brand_settings")
      .select("*")
      .eq("user_id", userId)
      .maybeSingle(),
    supabase
      .from("app_settings")
      .select("auto_subs")
      .eq("user_id", userId)
      .maybeSingle(),
  ]);
  const { data: logoRows } = await supabase
    .from("brand_logos")
    .select("*")
    .eq("user_id", userId)
    .order("slot", { ascending: true });

  const admin = createSupabaseAdminClient();
  const logos = await Promise.all(
    (logoRows ?? []).map(async (logo) => {
      const signed = await admin.storage
        .from("branding")
        .createSignedUrl(logo.storage_path, LOGO_URL_TTL_SECONDS);
      return {
        id: logo.id as string,
        slot: Number(logo.slot),
        fileName: (logo.file_name as string) ?? "",
        signedUrl: signed.data?.signedUrl ?? "",
      };
    })
  );

  const { data: frameRows } = await supabase
    .from("brand_frames")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: true });
  const frames = await Promise.all(
    (frameRows ?? []).map(async (frame) => {
      const signed = await admin.storage
        .from("branding")
        .createSignedUrl(String(frame.storage_path), LOGO_URL_TTL_SECONDS);
      return {
        id: String(frame.id),
        name: (frame.file_name as string) || "Marco",
        signedUrl: signed.data?.signedUrl ?? "",
        type: "custom",
      };
    })
  );

  return {
    settings: settingsToCamel(
      settingsRow as Record<string, unknown> | null,
      appSettingsRow?.auto_subs === true
    ),
    logos,
    frames,
    autoSubtitleEngineConfigured: isLocalSubtitleEngineReady(),
  };
}

export async function GET() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }
  const brand = await loadBrand(user.id);
  return NextResponse.json(brand);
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
  const validation = validateBrandInput(body);
  if ("error" in validation) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }
  const v = validation.value;

  if (v.activeLogoId) {
    const { data: logo } = await supabase
      .from("brand_logos")
      .select("id")
      .eq("id", v.activeLogoId)
      .eq("user_id", user.id)
      .maybeSingle();
    if (!logo) {
      return NextResponse.json({ error: "El logo elegido no existe" }, { status: 400 });
    }
  }

  if (v.activeLogo2Id) {
    const { data: logo2 } = await supabase
      .from("brand_logos")
      .select("id")
      .eq("id", v.activeLogo2Id)
      .eq("user_id", user.id)
      .maybeSingle();
    if (!logo2) {
      return NextResponse.json({ error: "La segunda imagen elegida no existe" }, { status: 400 });
    }
  }

  if (v.activeFrameId && !DEFAULT_FRAME_IDS.includes(v.activeFrameId)) {
    const { data: frame } = await supabase
      .from("brand_frames")
      .select("id")
      .eq("id", v.activeFrameId)
      .eq("user_id", user.id)
      .maybeSingle();
    if (!frame) {
      return NextResponse.json({ error: "El marco elegido no existe" }, { status: 400 });
    }
  }

  const { data: membership } = await supabase
    .from("memberships")
    .select("account_id")
    .eq("user_id", user.id)
    .maybeSingle();

  const { error } = await supabase.from("brand_settings").upsert(
    {
      user_id: user.id,
      account_id: membership?.account_id ?? null,
      last_source_name: v.lastSourceName,
      active_logo_id: v.activeLogoId,
      active_logo_2_id: v.activeLogo2Id,
      logo_scale: Number.isFinite(v.logoScale) ? v.logoScale : 100,
      logo_x: Number.isFinite(v.logoX) ? v.logoX : 50,
      logo_y: Number.isFinite(v.logoY) ? v.logoY : 18,
      logo_2_scale: v.logo2Scale,
      logo_2_x: v.logo2X,
      logo_2_y: v.logo2Y,
      active_frame_id: v.activeFrameId,
      frame_scale: Number.isFinite(v.frameScale) ? v.frameScale : 100,
      frame_x: Number.isFinite(v.frameX) ? v.frameX : 50,
      frame_y: Number.isFinite(v.frameY) ? v.frameY : 50,
      subtitle_assign: v.subtitleAssign,
      subtitle_font_class: v.subtitleFontClass,
      subtitle_position: v.subtitlePosition,
      subtitle_color: v.subtitleColor,
      subtitle_size: Number.isFinite(v.subtitleSize) ? v.subtitleSize : 18,
      subtitle_caps: v.subtitleCaps === true,
    },
    { onConflict: "user_id" }
  );
  if (error) {
    return NextResponse.json(
      { error: "No se pudo guardar tu marca: " + (error?.message || "error de base de datos") },
      { status: 500 }
    );
  }

  if (typeof body.subtitleAutoGenerate === "boolean") {
    await supabase.from("app_settings").upsert(
      {
        user_id: user.id,
        account_id: membership?.account_id ?? null,
        auto_subs: body.subtitleAutoGenerate,
      },
      { onConflict: "user_id" }
    );
  }

  const brand = await loadBrand(user.id);
  return NextResponse.json(brand);
}

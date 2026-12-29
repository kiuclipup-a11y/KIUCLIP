import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { getEntitlementForUser } from "@/lib/account";

export const SOURCE_MODES = ["URL LINK"] as const;

const SUPPORTED_SOURCE_HOSTS = ["youtube.com", "youtu.be", "facebook.com", "fb.watch", "kick.com", "twitch.tv"] as const;

function isSupportedSourceHost(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/^www\./, "");
  return SUPPORTED_SOURCE_HOSTS.some((domain) => host === domain || host.endsWith(`.${domain}`));
}
export const SOURCE_QUALITIES = [
  "Captura 720/480",
  "Captura 1080p",
  "Captura 480p",
] as const;

export function validateSourceInput(body: Record<string, unknown>) {
  const mode = typeof body.mode === "string" ? body.mode : "";
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const url = typeof body.url === "string" ? body.url.trim() : "";
  const quality =
    typeof body.quality === "string" ? body.quality : "Captura 720/480";
  const clipCount = Number(body.clipCount ?? 2);
  const minDuration = Number(body.minDuration ?? 5);
  const maxDuration = Number(body.maxDuration ?? 60);

  if (!(SOURCE_MODES as readonly string[]).includes(mode)) {
    return { error: "Tipo de fuente inválido" as const };
  }
  if (!(SOURCE_QUALITIES as readonly string[]).includes(quality)) {
    return { error: "Calidad inválida" as const };
  }
  if (!Number.isInteger(clipCount) || clipCount < 1 || clipCount > 50) {
    return { error: "La cantidad de clips debe estar entre 1 y 50" as const };
  }
  if (!Number.isInteger(minDuration) || minDuration < 1 || minDuration > 300) {
    return { error: "La duración mínima debe estar entre 1 y 300 segundos" as const };
  }
  if (!Number.isInteger(maxDuration) || maxDuration < 5 || maxDuration > 600) {
    return { error: "La duración máxima debe estar entre 5 y 600 segundos" as const };
  }
  if (minDuration >= maxDuration) {
    return { error: "La duración mínima debe ser menor que la máxima" as const };
  }

  let finalName = name;

  if (mode === "URL LINK") {
    if (!url) return { error: "Pega el enlace de la fuente" as const };
    let parsed: URL;
    try {
      parsed = new URL(url);
    } catch {
      return { error: "El enlace no es válido" as const };
    }
    if (!["http:", "https:"].includes(parsed.protocol)) {
      return { error: "El enlace debe comenzar con http o https" as const };
    }
    const host = parsed.hostname.toLowerCase();
    if (host === "localhost" || host === "127.0.0.1" || host === "0.0.0.0" || host.startsWith("192.168.") || host.startsWith("10.") || host.startsWith("172.") || host === "::1") {
      return { error: "No se permiten URLs locales o privadas" as const };
    }
    if (!isSupportedSourceHost(host)) {
      return { error: "Usa un enlace público de YouTube, Facebook, Kick o Twitch" as const };
    }
    if (!finalName) {
      finalName =
        `${parsed.hostname}${parsed.pathname}`.slice(0, 80) || "Fuente URL";
    }
  }

  return {
    value: {
      name: finalName,
      mode,
      url,
      quality,
      clipCount,
      minDuration,
      maxDuration,
    },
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

  const { data, error } = await supabase
    .from("sources")
    .select("*")
    .eq("user_id", user.id)
    .neq("status", "disconnected")
    .order("created_at", { ascending: true });

  if (error) {
    return NextResponse.json(
      { error: "No se pudieron cargar las fuentes" },
      { status: 500 }
    );
  }

  return NextResponse.json({ sources: data ?? [] });
}

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const body = (await request.json().catch(() => ({}))) as Record<
    string,
    unknown
  >;
  const validation = validateSourceInput(body);
  if ("error" in validation) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }
  const v = validation.value;

  const entitlement = await getEntitlementForUser(user, supabase);
  const limit = entitlement.plan === "kiu_pro" ? 6 : 3;

  const { count } = await supabase
    .from("sources")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id)
    .in("status", ["connecting", "connected"]);

  if ((count ?? 0) >= limit) {
    return NextResponse.json(
      {
        error: `Tu plan permite hasta ${limit} fuentes conectadas. Desconecta una para conectar otra.`,
      },
      { status: 403 }
    );
  }

  // Reconectar el mismo enlace/canal reactiva su fuente anterior y conserva su carpeta de clips.
  const { data: disconnectedRows } = await supabase
    .from("sources")
    .select("*")
    .eq("user_id", user.id)
    .eq("status", "disconnected")
    .eq("mode", v.mode)
    .order("created_at", { ascending: false })
    .limit(20);
  const disconnectedMatch = (disconnectedRows ?? []).find((row) =>
    v.mode === "URL LINK"
      ? String(row.url || "").trim() === v.url.trim()
      : String(row.name || "").trim().toLowerCase() === v.name.trim().toLowerCase()
  );

  if (disconnectedMatch) {
    const { data: reactivated, error: reactivateError } = await supabase
      .from("sources")
      .update({
        name: v.name,
        url: v.url,
        quality: v.quality,
        clip_count: v.clipCount,
        min_duration_sec: v.minDuration,
        max_duration_sec: v.maxDuration,
        status: "connected",
      })
      .eq("id", disconnectedMatch.id)
      .eq("user_id", user.id)
      .select("*")
      .single();
    if (reactivateError) {
      return NextResponse.json(
        { error: "No se pudo reconectar la fuente" },
        { status: 500 }
      );
    }
    return NextResponse.json({ source: reactivated }, { status: 201 });
  }

  const { data: membership } = await supabase
    .from("memberships")
    .select("account_id")
    .eq("user_id", user.id)
    .maybeSingle();

  const { data, error } = await supabase
    .from("sources")
    .insert({
      user_id: user.id,
      account_id: membership?.account_id ?? null,
      name: v.name,
      mode: v.mode,
      url: v.url,
      quality: v.quality,
      clip_count: v.clipCount,
      min_duration_sec: v.minDuration,
      max_duration_sec: v.maxDuration,
      status: "connected",
    })
    .select("*")
    .single();

  if (error) {
    console.error("sources insert failed:", error);
    return NextResponse.json(
      { error: "No se pudo conectar la fuente" },
      { status: 500 }
    );
  }

  return NextResponse.json({ source: data }, { status: 201 });
}

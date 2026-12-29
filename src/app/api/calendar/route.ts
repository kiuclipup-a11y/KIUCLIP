import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { getEntitlementForUser } from "@/lib/account";
import { PUBLICATION_PLATFORMS } from "@/app/api/publications/route";

function mapEntry(row: Record<string, unknown>) {
  const clip = row.clip as { title?: string } | null;
  const source = row.source as { name?: string } | null;
  const platforms = Array.isArray(row.platforms) ? (row.platforms as string[]) : [];
  const rawClipTitle = clip?.title ?? ((row.title as string) || "");
  const genericClipTitle = /^clip\s*(\d+)$/i.exec(rawClipTitle);
  return {
    id: row.id as string,
    sourceId: (row.source_id as string | null) ?? null,
    sourceName: source?.name ?? "",
    clipId: (row.clip_id as string | null) ?? null,
    clipTitle: genericClipTitle && source?.name
      ? `${source.name} · momento ${genericClipTitle[1]}`
      : rawClipTitle,
    platform: platforms[0] ?? "",
    scheduledAt: (row.scheduled_at as string | null) ?? null,
    status: (row.status as string) ?? "scheduled",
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

  const entitlement = await getEntitlementForUser(user, supabase);
  if (entitlement.plan !== "kiu_pro" && !entitlement.superadmin) {
    return NextResponse.json(
      { error: "El calendario requiere plan Kiu Pro" },
      { status: 403 }
    );
  }

  const { data: entries, error } = await supabase
    .from("publications")
    .select("*, clip:clip_id(title), source:source_id(name)")
    .eq("user_id", user.id)
    .eq("mode", "schedule")
    .in("status", ["scheduled", "queued"])
    .order("scheduled_at", { ascending: true })
    .limit(200);
  if (error) {
    console.error("calendar load failed:", error);
    return NextResponse.json(
      { error: "No se pudo cargar el calendario" },
      { status: 500 }
    );
  }

  const { data: settingsRows } = await supabase
    .from("cal_folder_settings")
    .select("*")
    .eq("user_id", user.id);

  return NextResponse.json({
    entries: (entries ?? []).map((r) =>
      mapEntry(r as unknown as Record<string, unknown>)
    ),
    folderSettings: (settingsRows ?? []).map((r) => ({
      sourceId: r.source_id as string,
      autoActive: r.auto_active === true,
    })),
  });
}

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const entitlement = await getEntitlementForUser(user, supabase);
  if (entitlement.plan !== "kiu_pro" && !entitlement.superadmin) {
    return NextResponse.json(
      { error: "Programar publicaciones requiere plan Kiu Pro" },
      { status: 403 }
    );
  }
  const sourceId = typeof body.sourceId === "string" ? body.sourceId.trim() : "";
  if (!sourceId) {
    return NextResponse.json({ error: "Falta la carpeta" }, { status: 400 });
  }

  const rawPlatform =
    typeof body.platform === "string" ? body.platform.trim() : "";
  const platform =
    rawPlatform === "Facebook" ? "Facebook Reels" : rawPlatform;
  if (!(PUBLICATION_PLATFORMS as readonly string[]).includes(platform)) {
    return NextResponse.json({ error: "Plataforma no válida" }, { status: 400 });
  }

  const rawDate = typeof body.datetime === "string" ? body.datetime : "";
  const parsed = new Date(rawDate);
  if (
    !rawDate ||
    !/(?:Z|[+-]\d{2}:\d{2})$/i.test(rawDate) ||
    Number.isNaN(parsed.getTime()) ||
    parsed.getTime() <= Date.now()
  ) {
    return NextResponse.json(
      { error: "Elige una fecha futura e incluye la zona horaria de tu dispositivo" },
      { status: 400 }
    );
  }

  const { data: source } = await supabase
    .from("sources")
    .select("id, name")
    .eq("id", sourceId)
    .eq("user_id", user.id)
    .maybeSingle();
  if (!source) {
    return NextResponse.json({ error: "La carpeta no existe" }, { status: 404 });
  }

  const clipId = typeof body.clipId === "string" ? body.clipId.trim() : "";
  let clipTitle = "";
  let clipAccountId: string | null = null;
  if (clipId) {
    const { data: clip } = await supabase
      .from("clips")
      .select("id, title, source_id, account_id")
      .eq("id", clipId)
      .eq("user_id", user.id)
      .maybeSingle();
    if (!clip) {
      return NextResponse.json({ error: "El clip elegido no existe" }, { status: 404 });
    }
    if (clip.source_id !== sourceId) {
      return NextResponse.json(
        { error: "El clip no pertenece a esta carpeta" },
        { status: 400 }
      );
    }
    clipTitle = (clip.title as string) || "";
    const genericClipTitle = /^clip\s*(\d+)$/i.exec(clipTitle);
    if (genericClipTitle) clipTitle = `${String(source.name)} · momento ${genericClipTitle[1]}`;
    clipAccountId = (clip.account_id as string | null) ?? null;
  }

  const { data: membership } = await supabase
    .from("memberships")
    .select("account_id")
    .eq("user_id", user.id)
    .maybeSingle();

  const { data: created, error } = await supabase
    .from("publications")
    .insert({
      user_id: user.id,
      account_id: membership?.account_id ?? clipAccountId,
      clip_id: clipId || null,
      source_id: sourceId,
      title: clipTitle || `Clip de ${source.name as string}`,
      description: "",
      visibility: "Público",
      platforms: [platform],
      mode: "schedule",
      scheduled_at: parsed.toISOString(),
      status: "scheduled",
      plan: entitlement.plan,
      auto_publish: false,
    })
    .select("*, clip:clip_id(title), source:source_id(name)")
    .single();
  if (error || !created) {
    console.error("calendar entry insert failed:", error);
    return NextResponse.json(
      { error: "No se pudo guardar en el calendario" },
      { status: 500 }
    );
  }

  return NextResponse.json(
    { entry: mapEntry(created as unknown as Record<string, unknown>) },
    { status: 201 }
  );
}

import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { createSupabaseAdminClient } from "@/lib/supabase-admin";
import { getEntitlementForUser } from "@/lib/account";
import { processPublicationById } from "@/lib/publication-processor";

export const maxDuration = 300;

export const PUBLICATION_PLATFORMS = [
  "YouTube Shorts",
  "TikTok",
  "Instagram Reels",
  "Facebook Reels",
] as const;

export function maxPlatformsForPlan(plan: string): number {
  return plan === "kiu_pro" ? 4 : 2;
}

const VISIBILITIES = ["Público", "Oculto", "Privado"];
const STATUSES = ["queued", "scheduled", "publishing", "published", "partial", "failed", "canceled"];

function mapPublication(row: Record<string, unknown>) {
  const clip = row.clip as { title?: string } | null;
  const source = row.source as { name?: string } | null;
  return {
    id: row.id as string,
    clipId: (row.clip_id as string | null) ?? null,
    clipTitle: clip?.title ?? "",
    folderName: source?.name ?? "",
    title: (row.title as string) ?? "",
    description: (row.description as string) ?? "",
    visibility: (row.visibility as string) ?? "Público",
    platforms: Array.isArray(row.platforms) ? (row.platforms as string[]) : [],
    mode: (row.mode as string) ?? "now",
    scheduledAt: (row.scheduled_at as string | null) ?? null,
    status: (row.status as string) ?? "queued",
    plan: (row.plan as string) ?? "kiu",
    autoPublish: row.auto_publish === true,
    platformResults: (row.platform_results as Record<string, unknown> | null) ?? {},
    lastError: (row.last_error as string | null) ?? null,
    createdAt: (row.created_at as string) ?? "",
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
    .from("publications")
    .select("*, clip:clip_id(title), source:source_id(name)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) {
    console.error("publications load failed:", error);
    return NextResponse.json(
      { error: "No se pudieron cargar las publicaciones" },
      { status: 500 }
    );
  }

  return NextResponse.json({
    publications: (data ?? []).map((r) =>
      mapPublication(r as unknown as Record<string, unknown>)
    ),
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
  const clipId = typeof body.clipId === "string" ? body.clipId.trim() : "";
  if (!clipId) {
    return NextResponse.json({ error: "Selecciona un clip para publicar" }, { status: 400 });
  }

  const entitlement = await getEntitlementForUser(user, supabase);
  const plan = entitlement.plan;
  const maxPlatforms = maxPlatformsForPlan(plan);

  const rawPlatforms = Array.isArray(body.platforms) ? body.platforms : [];
  const platforms = Array.from(
    new Set(
      rawPlatforms.filter(
        (p): p is string =>
          typeof p === "string" &&
          (PUBLICATION_PLATFORMS as readonly string[]).includes(p)
      )
    )
  );
  if (platforms.length === 0) {
    return NextResponse.json(
      { error: "Elige al menos un destino de publicación" },
      { status: 400 }
    );
  }
  if (platforms.length > maxPlatforms) {
    return NextResponse.json(
      {
        error: `Se permiten hasta ${maxPlatforms} destinos por publicación`,
      },
      { status: 403 }
    );
  }

  const autoPublish = body.autoPublish === true;

  const mode = body.mode === "schedule" ? "schedule" : "now";
  let scheduledAt: string | null = null;
  if (mode === "schedule") {
    const rawDate = typeof body.scheduledAt === "string" ? body.scheduledAt : "";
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
    scheduledAt = parsed.toISOString();
  }

  const visibilityRaw = typeof body.visibility === "string" ? body.visibility : "Público";
  const visibility = VISIBILITIES.includes(visibilityRaw) ? visibilityRaw : "Público";
  const titleRaw = typeof body.title === "string" ? body.title.trim().slice(0, 200) : "";
  const description =
    typeof body.description === "string" ? body.description.trim().slice(0, 1000) : "";

  const { data: clip } = await supabase
    .from("clips")
    .select("id, title, source_id, account_id")
    .eq("id", clipId)
    .eq("user_id", user.id)
    .maybeSingle();
  if (!clip) {
    return NextResponse.json({ error: "El clip elegido no existe" }, { status: 404 });
  }
  let publicationTitle = titleRaw || (clip.title as string) || "Publicación";
  const genericClipTitle = /^clip\s*(\d+)$/i.exec(publicationTitle);
  if (genericClipTitle && clip.source_id) {
    const { data: clipSource } = await supabase
      .from("sources")
      .select("name")
      .eq("id", clip.source_id)
      .eq("user_id", user.id)
      .maybeSingle();
    if (clipSource?.name) publicationTitle = `${clipSource.name} · momento ${genericClipTitle[1]}`;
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
      account_id: membership?.account_id ?? clip.account_id ?? null,
      clip_id: clip.id as string,
      source_id: (clip.source_id as string | null) ?? null,
      title: publicationTitle,
      description,
      visibility,
      platforms,
      mode,
      scheduled_at: scheduledAt,
      status: mode === "schedule" ? "scheduled" : "queued",
      plan,
      auto_publish: autoPublish,
    })
    .select("*, clip:clip_id(title), source:source_id(name)")
    .single();
  if (error || !created) {
    console.error("publication insert failed:", error);
    return NextResponse.json(
      { error: "No se pudo guardar la publicación" },
      { status: 500 }
    );
  }

  const publication = mapPublication(created as unknown as Record<string, unknown>);
  if (!STATUSES.includes(publication.status)) publication.status = "queued";

  let finalPublication = publication;
  if (mode === "now") {
    const admin = createSupabaseAdminClient();
    const outcome = await processPublicationById(admin, created.id as string);
    const { data: refreshed, error: refreshError } = await supabase
      .from("publications")
      .select("*, clip:clip_id(title), source:source_id(name)")
      .eq("id", created.id)
      .eq("user_id", user.id)
      .maybeSingle();
    if (!refreshError && refreshed) {
      finalPublication = mapPublication(refreshed as unknown as Record<string, unknown>);
    } else {
      finalPublication.status = outcome.status;
      finalPublication.lastError = outcome.error ?? null;
    }
  }

  return NextResponse.json({ publication: finalPublication }, { status: 201 });
}

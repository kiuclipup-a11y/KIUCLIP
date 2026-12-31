import { createSupabaseAdminClient } from "@/lib/supabase-admin";
import { fetchSafe } from "@/lib/url-safety";
import {
  publishToPlatforms,
  summarizePublishResults,
  type PublishResult,
} from "@/lib/social-publish";
import { SocialPlatform } from "@/lib/social-oauth";

type Admin = ReturnType<typeof createSupabaseAdminClient>;

const PUBLICATION_PLATFORMS = [
  "YouTube Shorts",
  "TikTok",
  "Instagram Reels",
  "Facebook Reels",
] as const;

const JOB_TYPE = "publication_publish";

export interface PublicationOutcome {
  status: string;
  results: PublishResult[];
  error?: string;
}

function nowIso(): string {
  return new Date().toISOString();
}

export async function processPublicationById(
  admin: Admin,
  publicationId: string
): Promise<PublicationOutcome> {
  const { data: pub } = await admin
    .from("publications")
    .select("*")
    .eq("id", publicationId)
    .maybeSingle();

  if (!pub) return { status: "missing", results: [] };
  if (pub.status !== "queued" && pub.status !== "scheduled") {
    return { status: "skipped", results: [] };
  }
  if (
    pub.status === "scheduled" &&
    pub.scheduled_at &&
    new Date(pub.scheduled_at).getTime() > Date.now()
  ) {
    return { status: "scheduled", results: [] };
  }

  const { data: claimed } = await admin
    .from("publications")
    .update({ status: "publishing", updated_at: nowIso() })
    .eq("id", publicationId)
    .in("status", ["queued", "scheduled"])
    .select("id")
    .maybeSingle();

  if (!claimed) return { status: "skipped", results: [] };

  try {
    const { data: clip } = await admin
      .from("clips")
      .select("file_url, title")
      .eq("id", pub.clip_id)
      .maybeSingle();

    if (!clip?.file_url) throw new Error("El clip no tiene archivo de video");

    const res = await fetchSafe(clip.file_url);
    if (!res.ok) throw new Error(`No se pudo descargar el video (HTTP ${res.status})`);

    const videoBytes = new Uint8Array(await res.arrayBuffer());
    const mimeType = res.headers.get("content-type") ?? "video/mp4";
    const platforms = (pub.platforms ?? []) as SocialPlatform[];
    if (platforms.length === 0) throw new Error("La publicación no tiene plataformas");

    const results = await publishToPlatforms(
      pub.user_id,
      platforms,
      videoBytes,
      mimeType,
      pub.title || clip.title || "Publicación",
      pub.description || "",
      admin,
      typeof pub.visibility === "string" ? pub.visibility : "Público",
      clip.file_url
    );

    const summary = summarizePublishResults(results);
    const firstError = results.find((r) => !r.success)?.error ?? null;

    const { error } = await admin
      .from("publications")
      .update({
        status: summary.status,
        platform_results: summary.platformResults,
        last_error: summary.status === "failed" ? firstError ?? "Falló todas las publicaciones" : null,
        updated_at: nowIso(),
      })
      .eq("id", publicationId);

    if (error) throw error;
    return { status: summary.status, results };
  } catch (e) {
    const message = e instanceof Error ? e.message.slice(0, 1000) : "No se pudo publicar";
    await admin
      .from("publications")
      .update({ status: "failed", last_error: message, updated_at: nowIso() })
      .eq("id", publicationId);
    return { status: "failed", results: [], error: message };
  }
}

async function processJob(admin: Admin, jobId: string): Promise<string> {
  const { data: job } = await admin
    .from("jobs")
    .select("id, payload")
    .eq("id", jobId)
    .eq("type", JOB_TYPE)
    .eq("status", "pending")
    .maybeSingle();
  if (!job) return `${jobId}: missing-job`;

  const { data: claimed } = await admin
    .from("jobs")
    .update({ status: "running", started_at: nowIso() })
    .eq("id", jobId)
    .eq("status", "pending")
    .select("id")
    .maybeSingle();
  if (!claimed) return `${jobId}: already-running`;

  const publicationId = (job.payload as { publicationId?: string } | null)?.publicationId;
  if (!publicationId) {
    await admin
      .from("jobs")
      .update({ status: "failed", finished_at: nowIso(), error: "missing publicationId" })
      .eq("id", jobId);
    return `${jobId}: failed (missing publicationId)`;
  }

  const outcome = await processPublicationById(admin, publicationId);
  const ok = outcome.status !== "failed" && outcome.status !== "missing";
  await admin
    .from("jobs")
    .update({
      status: ok ? "completed" : "failed",
      finished_at: nowIso(),
      result: { status: outcome.status, results: outcome.results },
      error: outcome.error ?? null,
    })
    .eq("id", jobId);

  return `${jobId}: ${outcome.status}`;
}

async function requeueStalePublicationJobs(admin: Admin): Promise<void> {
  const staleBefore = new Date(Date.now() - 15 * 60 * 1000).toISOString();
  await admin
    .from("jobs")
    .update({ status: "pending", started_at: null, error: "stale-running-retry" })
    .eq("type", JOB_TYPE)
    .eq("status", "running")
    .lt("started_at", staleBefore);
}

async function processPendingJobs(admin: Admin, limit: number): Promise<string[]> {
  await requeueStalePublicationJobs(admin);
  const { data: jobs } = await admin
    .from("jobs")
    .select("id")
    .eq("type", JOB_TYPE)
    .eq("status", "pending")
    .order("created_at", { ascending: true })
    .limit(limit);

  const results: string[] = [];
  for (const job of jobs ?? []) {
    results.push(await processJob(admin, job.id));
  }
  return results;
}

async function processDuePublications(admin: Admin, limit: number): Promise<string[]> {
  const { data: queued } = await admin
    .from("publications")
    .select("id")
    .eq("status", "queued")
    .order("created_at", { ascending: true })
    .limit(limit);

  const { data: scheduled } = await admin
    .from("publications")
    .select("id")
    .eq("status", "scheduled")
    .lte("scheduled_at", new Date().toISOString())
    .order("scheduled_at", { ascending: true })
    .limit(limit);

  const results: string[] = [];
  for (const pub of [...(queued ?? []), ...(scheduled ?? [])]) {
    const outcome = await processPublicationById(admin, pub.id);
    results.push(`${pub.id}: ${outcome.status}`);
  }
  return results;
}

async function enqueueAutoPublicationForClip(
  admin: Admin,
  params: {
    userId: string;
    accountId: string | null;
    clip: { id: string; title: string | null; source_id: string | null; account_id: string | null };
    hashtags: string[];
    plan: "kiu" | "kiu_pro";
  }
): Promise<string | null> {
  const { userId, accountId, clip, hashtags, plan } = params;

  const { data: existing } = await admin
    .from("publications")
    .select("id")
    .eq("clip_id", clip.id)
    .eq("auto_publish", true)
    .in("status", ["queued", "scheduled", "publishing", "published", "partial"])
    .limit(1)
    .maybeSingle();
  if (existing) return null;

  const { data: failed } = await admin
    .from("publications")
    .select("updated_at")
    .eq("clip_id", clip.id)
    .eq("auto_publish", true)
    .eq("status", "failed")
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (failed && Date.now() - new Date(failed.updated_at).getTime() < 60 * 60 * 1000) {
    return null;
  }

  const { data: connections } = await admin
    .from("social_connections")
    .select("platform")
    .eq("user_id", userId);

  const maxPlatforms = plan === "kiu_pro" ? 4 : 2;
  const platforms = Array.from(
    new Set(
      (connections ?? [])
        .map((c) => c.platform as string)
        .filter((p): p is (typeof PUBLICATION_PLATFORMS)[number] =>
          (PUBLICATION_PLATFORMS as readonly string[]).includes(p)
        )
    )
  ).slice(0, maxPlatforms);

  if (platforms.length === 0) return null;

  const description = hashtags.length > 0 ? hashtags.join(" ") : "";
  let publicationTitle = clip.title || "Publicación automática";
  const genericClipTitle = /^clip\s*(\d+)$/i.exec(publicationTitle);
  if (genericClipTitle && clip.source_id) {
    const { data: source } = await admin
      .from("sources")
      .select("name")
      .eq("id", clip.source_id)
      .maybeSingle();
    if (source?.name) publicationTitle = `${source.name} · momento ${genericClipTitle[1]}`;
  }

  const { data: pub, error } = await admin
    .from("publications")
    .insert({
      user_id: userId,
      account_id: accountId ?? clip.account_id ?? null,
      clip_id: clip.id,
      source_id: clip.source_id ?? null,
      title: publicationTitle,
      description,
      visibility: "Público",
      platforms,
      mode: "now",
      status: "queued",
      plan,
      auto_publish: true,
    })
    .select("id")
    .maybeSingle();

  if (error || !pub) {
    console.error("auto publication insert failed:", error);
    return null;
  }

  const { error: jobErr } = await admin.from("jobs").insert({
    account_id: accountId ?? clip.account_id ?? null,
    user_id: userId,
    type: JOB_TYPE,
    status: "pending",
    payload: { publicationId: pub.id },
  });
  // Índice único (migration 20261230000000) bloquea duplicados; se ignora colisión.
  if (jobErr && !String(jobErr.code || "").includes("23505") && !String(jobErr.message || "").toLowerCase().includes("duplicate")) {
    console.error("publication job insert failed:", jobErr);
  }

  return pub.id;
}

async function createAutoActivePublications(admin: Admin): Promise<string[]> {
  const created: string[] = [];

  // 1) Auto-publicación por carpeta (Calendario: cal_folder_settings.auto_active = true)
  const { data: folders } = await admin
    .from("cal_folder_settings")
    .select("user_id, account_id, source_id")
    .eq("auto_active", true)
    .limit(100);

  // 2) Switch global de auto-publicación (Publicaciones: pub_settings.auto_enabled = true)
  const { data: globalAutos } = await admin
    .from("pub_settings")
    .select("user_id, account_id, auto_hashtags")
    .eq("auto_enabled", true)
    .limit(100);

  const pubSettingsByUser = new Map<string, { accountId: string | null; hashtags: string[] }>();
  for (const row of globalAutos ?? []) {
    pubSettingsByUser.set(row.user_id, {
      accountId: row.account_id ?? null,
      hashtags: Array.isArray(row.auto_hashtags)
        ? (row.auto_hashtags as unknown[]).filter((h): h is string => typeof h === "string" && h.trim().length > 0)
        : [],
    });
  }

  const userPlanCache = new Map<string, "kiu" | "kiu_pro">();
  async function getPlanForUser(userId: string): Promise<"kiu" | "kiu_pro"> {
    const cached = userPlanCache.get(userId);
    if (cached) return cached;
    const { data: membership } = await admin
      .from("memberships")
      .select("plan")
      .eq("user_id", userId)
      .maybeSingle();
    const plan: "kiu" | "kiu_pro" = membership?.plan === "kiu_pro" ? "kiu_pro" : "kiu";
    userPlanCache.set(userId, plan);
    return plan;
  }

  const handledClipIds = new Set<string>();

  for (const folder of folders ?? []) {
    const { data: clips } = await admin
      .from("clips")
      .select("id, title, source_id, account_id, created_at")
      .eq("user_id", folder.user_id)
      .eq("source_id", folder.source_id)
      .eq("status", "ready")
      .order("created_at", { ascending: false })
      .limit(10);

    const plan = await getPlanForUser(folder.user_id);
    const hashtags = pubSettingsByUser.get(folder.user_id)?.hashtags ?? [];

    for (const clip of clips ?? []) {
      handledClipIds.add(clip.id);
      const id = await enqueueAutoPublicationForClip(admin, {
        userId: folder.user_id,
        accountId: folder.account_id ?? null,
        clip,
        hashtags,
        plan,
      });
      if (id) created.push(id);
    }
  }

  for (const row of globalAutos ?? []) {
    const { data: clips } = await admin
      .from("clips")
      .select("id, title, source_id, account_id, created_at")
      .eq("user_id", row.user_id)
      .eq("status", "ready")
      .order("created_at", { ascending: false })
      .limit(20);

    const plan = await getPlanForUser(row.user_id);
    const hashtags = pubSettingsByUser.get(row.user_id)?.hashtags ?? [];

    for (const clip of clips ?? []) {
      if (handledClipIds.has(clip.id)) continue;
      handledClipIds.add(clip.id);
      const id = await enqueueAutoPublicationForClip(admin, {
        userId: row.user_id,
        accountId: row.account_id ?? null,
        clip,
        hashtags,
        plan,
      });
      if (id) created.push(id);
    }
  }

  return created;
}

export async function runPublicationWorker(admin: Admin): Promise<string[]> {
  const results: string[] = [];

  results.push(...(await processPendingJobs(admin, 10)));
  results.push(...(await processDuePublications(admin, 20)));

  const created = await createAutoActivePublications(admin);
  if (created.length > 0) {
    results.push(`auto-active: ${created.length} publicación(es) en cola`);
    results.push(...(await processPendingJobs(admin, 10)));
    results.push(...(await processDuePublications(admin, 10)));
  }

  return results;
}

import { NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase-admin";
import { processSession } from "@/lib/clip-engine";

export async function POST(request: Request) {
  const token = request.headers.get("x-worker-token");
  const expected = process.env.WORKER_TOKEN;
  if (!expected) {
    return NextResponse.json(
      { error: "WORKER_TOKEN no configurado" },
      { status: 503 }
    );
  }
  if (token !== expected) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const admin = createSupabaseAdminClient();
  const nowIso = new Date().toISOString();
  const staleBefore = new Date(Date.now() - 15 * 60 * 1000).toISOString();
  // Recuperar jobs atascados (worker caído/timeout) para reintento controlado.
  const staleUpdate = await admin
    .from("jobs")
    .update({ status: "pending", error: "stale-running-retry", started_at: null })
    .eq("type", "clip_generation")
    .eq("status", "running")
    .lt("started_at", staleBefore);
  if (staleUpdate.error) {
    return NextResponse.json(
      { error: `No se pudo consultar la base de datos: ${staleUpdate.error.message}` },
      { status: 502 }
    );
  }

  const { data: jobs, error: jobsError } = await admin
    .from("jobs")
    .select("id, payload")
    .eq("type", "clip_generation")
    .eq("status", "pending")
    .order("created_at", { ascending: true })
    .limit(5);
  if (jobsError) {
    return NextResponse.json(
      { error: `No se pudo consultar la base de datos: ${jobsError.message}` },
      { status: 502 }
    );
  }

  const results: string[] = [];
  for (const job of jobs ?? []) {
    // Claim atómico: solo un worker/proceso ejecuta este job.
    const { data: claimed } = await admin
      .from("jobs")
      .update({ status: "running", started_at: nowIso, error: null })
      .eq("id", job.id)
      .eq("status", "pending")
      .select("id")
      .maybeSingle();
    if (!claimed) continue;

    const sessionId = (job.payload as { sessionId?: string })?.sessionId;
    if (!sessionId) {
      await admin.from("jobs").update({ status: "failed", finished_at: new Date().toISOString(), error: "missing sessionId" }).eq("id", job.id);
      results.push(`${job.id}: failed (no session)`);
      continue;
    }
    try {
      const result = await processSession(sessionId, { incremental: false });
      const ok = result.mode === "completed" || result.mode === "generated" || result.mode === "queued" || result.mode === "waiting";
      await admin.from("jobs").update({
        status: ok ? "completed" : "failed",
        finished_at: new Date().toISOString(),
        error: ok ? null : (result as { error?: string }).error ?? "processing-failed",
      }).eq("id", job.id);
      results.push(`${job.id}: ${result.mode}`);
    } catch (e) {
      await admin.from("jobs").update({ status: "failed", finished_at: new Date().toISOString(), error: String(e).slice(0, 500) }).eq("id", job.id);
      results.push(`${job.id}: error`);
    }
  }

  // Procesar sesiones capturando de forma incremental (generar clips durante el live)
  const { data: capturing } = await admin
    .from("capture_sessions")
    .select("id")
    .eq("status", "capturing")
    .limit(5);
  for (const s of capturing ?? []) {
    try {
      const result = await processSession(s.id, { incremental: true });
      results.push(`${s.id}: ${result.mode}`);
    } catch (e) {
      results.push(`${s.id}: error`);
    }
  }

  return NextResponse.json({ processed: results.length, results });
}

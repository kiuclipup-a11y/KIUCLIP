import { NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase-admin";
import { processSession } from "@/lib/clip-engine";

export async function POST(request: Request) {
  const token = request.headers.get("x-worker-token");
  if (process.env.NODE_ENV === "production" && !process.env.WORKER_TOKEN) {
    return NextResponse.json(
      { error: "WORKER_TOKEN no configurado" },
      { status: 503 }
    );
  }
  if (process.env.WORKER_TOKEN && token !== process.env.WORKER_TOKEN) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const admin = createSupabaseAdminClient();
  const { data: jobs } = await admin
    .from("jobs")
    .select("id, payload")
    .eq("type", "clip_generation")
    .eq("status", "pending")
    .limit(5);

  const results: string[] = [];
  for (const job of jobs ?? []) {
    const sessionId = (job.payload as { sessionId?: string })?.sessionId;
    if (!sessionId) {
      await admin.from("jobs").update({ status: "failed", error: "missing sessionId" }).eq("id", job.id);
      results.push(`${job.id}: failed (no session)`);
      continue;
    }
    await admin.from("jobs").update({ status: "running", started_at: new Date().toISOString() }).eq("id", job.id);
    try {
      const result = await processSession(sessionId, { incremental: false });
      const ok = result.mode === "completed" || result.mode === "generated" || result.mode === "queued";
      await admin.from("jobs").update({
        status: ok ? "completed" : "failed",
        finished_at: new Date().toISOString(),
        error: ok ? null : (result as { error?: string }).error ?? null,
      }).eq("id", job.id);
      results.push(`${job.id}: ${result.mode}`);
    } catch (e) {
      await admin.from("jobs").update({ status: "failed", finished_at: new Date().toISOString(), error: String(e) }).eq("id", job.id);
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

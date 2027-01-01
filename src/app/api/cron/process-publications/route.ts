import { NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase-admin";
import { runPublicationWorker } from "@/lib/publication-processor";

export async function POST(request: Request) {
  // Endpoint pensado para ser llamado por el worker/cron. Requiere service token.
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
  try {
    const check = await admin.from("jobs").select("id").limit(1);
    if (check.error) throw check.error;
    const results = await runPublicationWorker(admin);
    return NextResponse.json({ processed: results.length, results });
  } catch (e) {
    console.error("process-publications failed:", e);
    return NextResponse.json(
      { error: `No se pudieron procesar las publicaciones: ${e && typeof e === "object" && "message" in e ? String(e.message) : "error de base de datos"}` },
      { status: 502 }
    );
  }
}
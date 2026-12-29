import { NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase-admin";
import { runPublicationWorker } from "@/lib/publication-processor";

export async function POST(request: Request) {
  // Endpoint pensado para ser llamado por el worker/cron. Requiere service token.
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
  try {
    const results = await runPublicationWorker(admin);
    return NextResponse.json({ processed: results.length, results });
  } catch (e) {
    console.error("process-publications failed:", e);
    return NextResponse.json(
      { error: "No se pudieron procesar las publicaciones" },
      { status: 500 }
    );
  }
}
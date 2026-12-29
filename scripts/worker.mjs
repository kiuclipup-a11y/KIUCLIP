// Worker local CLIP: procesa jobs de generación de clips y publicaciones en cola.
const APP_URL = process.env.APP_URL || "http://localhost:3000";
const TOKEN = process.env.WORKER_TOKEN || "";

let running = false;

async function call(path) {
  try {
    const res = await fetch(`${APP_URL}${path}`, {
      method: "POST",
      headers: TOKEN ? { "x-worker-token": TOKEN } : {},
    });
    const data = await res.json().catch(() => ({}));
    if (data.processed) console.log(path, "Procesadas:", data.processed, data.results);
    if (!res.ok) console.error(path, "HTTP", res.status, data.error || "");
  } catch (e) {
    console.error("Worker error:", e?.message || e);
  }
}

async function tick() {
  if (running) return;
  running = true;
  try {
    await call("/api/cron/process-jobs");
    await call("/api/cron/process-publications");
  } finally {
    running = false;
  }
}

const timer = setInterval(tick, 15000);
process.on("SIGINT", () => {
  clearInterval(timer);
  process.exit(0);
});
process.on("SIGTERM", () => {
  clearInterval(timer);
  process.exit(0);
});

void tick();
console.log("Worker CLIP iniciado. Intervalo 15s. APP_URL=", APP_URL);
import { spawn, spawnSync } from "node:child_process";
import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";
import { createSupabaseAdminClient } from "./supabase-admin";
import { isSafeUrl } from "./url-safety";

type Admin = ReturnType<typeof createSupabaseAdminClient>;

const SIGNED_URL_TTL_SECONDS = 60 * 60 * 24 * 365;
const DEFAULT_FRAME_FILES: Record<string, string> = {
  "default-1": "marco-1.png",
  "default-2": "marco-2.png",
  "default-3": "marco-3.png",
};

// Los clips generados son siempre verticales 9:16 a pantalla completa.
export const CLIP_OUT_WIDTH = 720;
export const CLIP_OUT_HEIGHT = 1280;
export const VERTICAL_FILTER = `crop='if(gt(iw,ih*9/16),ih*9/16,iw)':'if(gt(iw,ih*9/16),ih,iw*16/9)',scale=${CLIP_OUT_WIDTH}:${CLIP_OUT_HEIGHT}`;

let ffmpegCache: boolean | null = null;

export function hasFfmpeg(): boolean {
  if (ffmpegCache !== null) return ffmpegCache;
  try {
    const r = spawnSync("ffmpeg", ["-version"], { timeout: 5000 });
    ffmpegCache = r.status === 0;
  } catch {
    ffmpegCache = false;
  }
  return ffmpegCache;
}

function run(cmd: string, args: string[]): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { stdio: ["ignore", "pipe", "pipe"] });
    let stderr = "";
    const killer = setTimeout(() => child.kill("SIGKILL"), 15 * 60 * 1000);
    child.stderr.on("data", (d) => {
      stderr += String(d);
      if (stderr.length > 4000) stderr = stderr.slice(-4000);
    });
    child.on("error", (e) => {
      clearTimeout(killer);
      reject(e);
    });
    child.on("close", (code) => {
      clearTimeout(killer);
      if (code === 0) resolve();
      else reject(new Error(stderr.trim().slice(-500) || `${cmd} salió con código ${code}`));
    });
  });
}

async function probeVideo(input: string): Promise<{ duration: number; width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const child = spawn(
      "ffprobe",
      [
        "-v", "error",
        "-show_entries", "format=duration:stream=width,height,codec_type",
        "-of", "json",
        input,
      ],
      { stdio: ["ignore", "pipe", "pipe"] }
    );
    let out = "";
    child.stdout.on("data", (d) => (out += String(d)));
    child.on("error", reject);
    child.on("close", (code) => {
      if (code !== 0) return reject(new Error("ffprobe no pudo leer la fuente"));
      try {
        const data = JSON.parse(out) as {
          format?: { duration?: string };
          streams?: Array<{ width?: number; height?: number; codec_type?: string }>;
        };
        const dur = Number(data?.format?.duration);
        if (!Number.isFinite(dur) || dur <= 0) {
          return reject(new Error("No se pudo determinar la duración de la fuente"));
        }
        const video =
          (data.streams ?? []).find((s) => s.codec_type === "video") ??
          (data.streams ?? [])[0];
        resolve({
          duration: dur,
          width: Number(video?.width) > 0 ? Number(video.width) : 720,
          height: Number(video?.height) > 0 ? Number(video.height) : 1280,
        });
      } catch {
        reject(new Error("Respuesta inválida de ffprobe"));
      }
    });
  });
}

function isHlsUrl(url: string): boolean {
  try {
    return new URL(url).pathname.toLowerCase().endsWith(".m3u8");
  } catch {
    return false;
  }
}

function isSupportedPlatformUrl(url: string): boolean {
  try {
    const host = new URL(url).hostname.toLowerCase().replace(/^www\./, "");
    return ["youtube.com", "youtu.be", "facebook.com", "fb.watch", "kick.com", "twitch.tv"]
      .some((domain) => host === domain || host.endsWith(`.${domain}`));
  } catch {
    return false;
  }
}

function ytDlpCandidates(args: string[]): Array<[string, string[]]> {
  return [
    ["yt-dlp", args],
    ["python3", ["-m", "yt_dlp", ...args]],
    [join(homedir(), ".local/share/kiu/yt-dlp-venv/bin/python3"), ["-m", "yt_dlp", ...args]],
  ];
}

function runCapture(cmd: string, args: string[]): Promise<string> {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { stdio: ["ignore", "pipe", "pipe"] });
    let out = "";
    child.stdout.on("data", (d) => (out += String(d)));
    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0) resolve(out);
      else reject(new Error(`${cmd} salió con código ${code}`));
    });
  });
}

async function ytDlpOutput(args: string[]): Promise<string> {
  let lastError = "";
  for (const [cmd, cmdArgs] of ytDlpCandidates(args)) {
    try {
      return await runCapture(cmd, cmdArgs);
    } catch (e) {
      lastError = e instanceof Error ? e.message : "";
    }
  }
  throw new Error(`yt-dlp falló: ${lastError}`);
}

function pipeYtDlpToFfmpeg(cmd: string, args: string[], dest: string, durationSec: number = 240): Promise<void> {
  return new Promise((resolve, reject) => {
    const src = spawn(cmd, args, { stdio: ["ignore", "pipe", "pipe"] });
    const ff = spawn(
      "ffmpeg",
      [
        "-y",
        "-i", "pipe:0",
        "-t", String(Math.max(30, durationSec)),
        "-c:v", "libx264",
        "-preset", "veryfast",
        "-crf", "23",
        "-c:a", "aac",
        "-movflags", "+faststart",
        dest,
      ],
      { stdio: ["pipe", "pipe", "pipe"] }
    );
    let stderr = "";
    ff.stderr.on("data", (d) => {
      stderr += String(d);
      if (stderr.length > 4000) stderr = stderr.slice(-4000);
    });
    let srcStderr = "";
    src.stderr.on("data", (d) => {
      srcStderr += String(d);
      if (srcStderr.length > 4000) srcStderr = srcStderr.slice(-4000);
    });
    if (src.stdout && ff.stdin) {
      ff.stdin.on("error", () => undefined);
      src.stdout.on("error", () => undefined);
      src.stdout.pipe(ff.stdin);
    }
    const killer = setTimeout(() => {
      src.kill("SIGKILL");
      ff.kill("SIGKILL");
    }, 15 * 60 * 1000);
    ff.on("close", (code) => {
      clearTimeout(killer);
      try {
        src.kill("SIGKILL");
      } catch {
        // ya terminó
      }
      if (code === 0) resolve();
      else reject(new Error((stderr.trim() || srcStderr.trim()).slice(-400) || `ffmpeg salió con código ${code}`));
    });
    ff.on("error", reject);
    src.on("error", () => undefined);
  });
}

function maxHeightForQuality(quality?: string | null): number {
  if (quality === "Captura 480p") return 480;
  if (quality === "Captura 1080p") return 1080;
  return 720; // Captura 720/480 (por defecto)
}

async function downloadPlatformUrl(
  url: string,
  workDir: string,
  options: { incremental?: boolean; targetDurationSec?: number; quality?: string | null } = {}
): Promise<{ path: string; isLive: boolean }> {
  await mkdir(workDir, { recursive: true });
  const metadataOut = await ytDlpOutput([
    "--no-playlist",
    "--skip-download",
    "--dump-single-json",
    url,
  ]);
  let metadata: { is_live?: boolean; live_status?: string; duration?: number };
  try {
    metadata = JSON.parse(metadataOut) as typeof metadata;
  } catch {
    throw new Error("La plataforma no devolvió información válida de la transmisión");
  }
  const isLive = metadata.is_live === true || metadata.live_status === "is_live";
  const maxHeight = maxHeightForQuality(options.quality);
  const liveFormat = `best[height<=${maxHeight}]/best`;
  const vodFormat = `bestvideo[height<=${maxHeight}]+bestaudio/best[height<=${maxHeight}]/best`;

  if (isLive) {
    const dest = join(workDir, "input.mp4");
    const recordArgs = [
      "--no-playlist",
      "--no-live-from-start",
      "-f", liveFormat,
      "-o", "-",
      url,
    ];
    const captureSec = options.incremental
      ? Math.max(30, options.targetDurationSec ?? 75)
      : Math.max(60, Math.min(240, (options.targetDurationSec ?? 120) * 2));
    let lastError = "";
    for (const [cmd, cmdArgs] of ytDlpCandidates(recordArgs)) {
      try {
        await pipeYtDlpToFfmpeg(cmd, cmdArgs, dest, captureSec);
        return { path: dest, isLive: true };
      } catch (e) {
        lastError = e instanceof Error ? e.message : "";
      }
    }
    throw new Error(
      "No se pudo capturar el directo de esta plataforma" +
        (lastError ? `: ${lastError.slice(-300)}` : "")
    );
  }

  const out = join(workDir, "input.%(ext)s");
  const args = [
    "--no-playlist",
    "-f", vodFormat,
    "--merge-output-format", "mp4",
    "-o", out,
    url,
  ];
  let lastError = "";
  for (const [cmd, cmdArgs] of ytDlpCandidates(args)) {
    try {
      await run(cmd, cmdArgs);
    } catch (e) {
      lastError = e instanceof Error ? e.message : "";
      continue;
    }
    const files = await readdir(workDir).catch(() => [] as string[]);
    const found = files.find((f) => f.startsWith("input."));
    if (found) return { path: join(workDir, found), isLive: false };
  }
  throw new Error(
    "No se pudo obtener el video de esta plataforma" +
      (lastError ? `: ${lastError.slice(-300)}` : "")
  );
}

interface SegmentPlan {
  index: number;
  start: number;
  length: number;
}

export function planSegments(
  durationSec: number,
  clipCount: number,
  minSec: number,
  maxSec: number
): SegmentPlan[] {
  const wanted = Math.max(1, Math.floor(clipCount));
  const byMin = Math.max(1, Math.floor(durationSec / Math.max(1, minSec)));
  const count = Math.min(wanted, byMin);
  const slot = durationSec / count;
  const length = Math.min(maxSec, Math.max(minSec, slot));
  const segments: SegmentPlan[] = [];
  for (let i = 0; i < count; i++) {
    const start = i * slot + Math.max(0, (slot - length) / 2);
    segments.push({ index: i, start, length: Math.min(length, durationSec - start) });
  }
  return segments.filter((s) => s.length > 0);
}

const activeSessionRuns = new Set<string>();

export async function processSession(
  sessionId: string,
  options: { incremental?: boolean } = {}
) {
  if (activeSessionRuns.has(sessionId)) {
    return { mode: "waiting" as const };
  }
  activeSessionRuns.add(sessionId);
  try {
    return await processSessionInner(sessionId, options);
  } finally {
    activeSessionRuns.delete(sessionId);
  }
}

async function processSessionInner(
  sessionId: string,
  options: { incremental?: boolean } = {}
) {
  const admin: Admin = createSupabaseAdminClient();

  const { data: session } = await admin
    .from("capture_sessions")
    .select("*")
    .eq("id", sessionId)
    .maybeSingle();
  if (!session) {
    return { mode: "not-found" as const };
  }
  if (session.status !== "capturing" && session.status !== "editing") {
    return { mode: "invalid-status" as const, status: session.status as string };
  }

  const { data: source } = await admin
    .from("sources")
    .select("*")
    .eq("id", session.source_id)
    .maybeSingle();
  if (!source) {
    return { mode: "source-not-found" as const };
  }

  const incremental = !!options.incremental;
  const targetCount = Math.max(
    1,
    Number(session.clip_count_target || source.clip_count || 2) || 2
  );
  const { data: existingClips } = await admin
    .from("clips")
    .select("trim_start_sec, trim_end_sec")
    .eq("session_id", session.id)
    .neq("status", "failed");
  const existingCount = existingClips?.length ?? 0;

  if (incremental && existingCount >= targetCount) {
    await admin
      .from("capture_sessions")
      .update({ status: "delivered", finished_at: new Date().toISOString() })
      .eq("id", session.id);
    return { mode: "completed" as const, clips: existingCount, totalClips: existingCount };
  }

  let job: { id: string } | null = null;
  if (!incremental) {
    const { data: createdJob } = await admin
      .from("jobs")
      .insert({
        account_id: session.account_id ?? null,
        user_id: session.user_id,
        type: "clip_generation",
        status: "pending",
        payload: { sessionId: session.id, sourceId: source.id, mode: session.mode },
      })
      .select("id")
      .single();
    job = createdJob;

    await admin
      .from("capture_sessions")
      .update({ status: "editing" })
      .eq("id", session.id);
  }

  if (source.mode !== "URL LINK" || !source.url) {
    return { mode: "queued" as const, jobId: job?.id ?? null };
  }

  if (!hasFfmpeg()) {
    return { mode: "queued" as const, jobId: job?.id ?? null };
  }

  const workDir = join(tmpdir(), "kiu-clips", `${session.id}-${Date.now()}`);
  await mkdir(workDir, { recursive: true });

  try {
    const sourceUrl = String(source.url);
    if (source.mode !== "URL LINK" || !isSupportedPlatformUrl(sourceUrl)) {
      throw new Error("La fuente debe ser un enlace público de YouTube, Facebook, Kick o Twitch");
    }
    if (!(await isSafeUrl(sourceUrl))) {
      throw new Error("La URL de la fuente no es segura (dominio o IP privada/no permitida)");
    }

    if (job?.id) {
      await admin.from("jobs").update({ status: "running", started_at: new Date().toISOString() }).eq("id", job.id);
    }

    const useDirectInput = isHlsUrl(sourceUrl);
    let inputPath = sourceUrl;
    let isLiveInput = useDirectInput;
    if (!useDirectInput) {
      const platformMedia = await downloadPlatformUrl(sourceUrl, workDir, {
        incremental,
        targetDurationSec: Number(source.max_duration_sec || 60) + 15,
        quality: session.quality || source.quality,
      });
      inputPath = platformMedia.path;
      isLiveInput = platformMedia.isLive;
    }

    const probed = await probeVideo(inputPath);
    const duration = probed.duration;
    const minSec = Number(source.min_duration_sec || 5);
    const maxSec = Number(source.max_duration_sec || 60);

    let segments: SegmentPlan[];
    if (incremental && isLiveInput) {
      // En un directo incremental cada bloque descargado empieza en t=0 del borde en vivo.
      if (duration < minSec) {
        return { mode: "waiting" as const };
      }
      const len = Math.min(maxSec, Math.max(minSec, duration));
      segments = [{ index: existingCount, start: 0, length: len }];
    } else if (incremental || existingCount > 0) {
      const processedUntil = (existingClips ?? []).reduce(
        (max, c) => Math.max(max, Number(c.trim_end_sec) || 0),
        0
      );
      const segLen = Math.min(
        maxSec,
        Math.max(minSec, duration / Math.max(1, targetCount))
      );
      segments = [];
      let cursor = processedUntil;
      let idx = existingCount;
      while (idx < targetCount && duration - cursor >= minSec) {
        const len = Math.min(segLen, duration - cursor);
        segments.push({ index: idx, start: cursor, length: len });
        cursor += len;
        idx += 1;
        if (incremental) break;
      }
      if (segments.length === 0) {
        if (incremental) return { mode: "waiting" as const };
        throw new Error("La fuente es más corta que la duración mínima configurada");
      }
    } else {
      segments = planSegments(duration, targetCount, minSec, maxSec);
      if (segments.length === 0) {
        throw new Error("La fuente es más corta que la duración mínima configurada");
      }
    }

    if (!job) {
      const { data: createdJob } = await admin
        .from("jobs")
        .insert({
          account_id: session.account_id ?? null,
          user_id: session.user_id,
          type: "clip_generation",
          status: "pending",
          payload: { sessionId: session.id, sourceId: source.id, mode: session.mode },
        })
        .select("id")
        .single();
      job = createdJob;
    }

    let logoPath: string | null = null;
    let logo2Path: string | null = null;
    let logoScaleW = 0;
    let logo2ScaleW = 0;
    let overlayXFrac = 0.5;
    let overlayYFrac = 0.18;
    let overlay2XFrac = 0.8;
    let overlay2YFrac = 0.8;
    let framePath: string | null = null;
    let frameScaleW = 1;
    let frameXFrac = 0.5;
    let frameYFrac = 0.5;
    const { data: brand } = await admin
      .from("brand_settings")
      .select("*")
      .eq("user_id", session.user_id)
      .maybeSingle();
    const loadLogoOverlay = async (
      id: unknown,
      fileName: string,
      scaleValue: unknown,
      xValue: unknown,
      yValue: unknown
    ) => {
      if (typeof id !== "string" || !id) return null;
      const { data: logo } = await admin
        .from("brand_logos")
        .select("storage_path")
        .eq("id", id)
        .eq("user_id", session.user_id)
        .maybeSingle();
      if (!logo?.storage_path) return null;
      try {
        const downloaded = await admin.storage.from("branding").download(String(logo.storage_path));
        if (downloaded.error || !downloaded.data) return null;
        const buf = Buffer.from(await downloaded.data.arrayBuffer());
        if (!buf.length) return null;
        const path = join(workDir, fileName);
        await writeFile(path, buf);
        const scale = Math.min(5, Math.max(0.1, Number(scaleValue ?? 100) / 100));
        return {
          path,
          width: Math.max(8, Math.round(CLIP_OUT_WIDTH * 0.35 * scale)),
          x: Math.min(1, Math.max(0, Number(xValue ?? 50) / 100)),
          y: Math.min(1, Math.max(0, Number(yValue ?? 50) / 100)),
        };
      } catch {
        return null;
      }
    };
    const logoOverlay = await loadLogoOverlay(
      brand?.active_logo_id,
      "logo.png",
      brand?.logo_scale,
      brand?.logo_x,
      brand?.logo_y
    );
    if (logoOverlay) {
      logoPath = logoOverlay.path;
      logoScaleW = logoOverlay.width;
      overlayXFrac = logoOverlay.x;
      overlayYFrac = logoOverlay.y;
    }
    const logo2Overlay = await loadLogoOverlay(
      brand?.active_logo_2_id,
      "logo-2.png",
      brand?.logo_2_scale,
      brand?.logo_2_x,
      brand?.logo_2_y
    );
    if (logo2Overlay) {
      logo2Path = logo2Overlay.path;
      logo2ScaleW = logo2Overlay.width;
      overlay2XFrac = logo2Overlay.x;
      overlay2YFrac = logo2Overlay.y;
    }

    if (brand?.active_frame_id) {
      const frameId = String(brand.active_frame_id);
      let frameBuffer: Buffer | null = null;
      const defaultFrameFile = DEFAULT_FRAME_FILES[frameId];
      if (defaultFrameFile) {
        try {
          frameBuffer = await readFile(
            join(process.cwd(), "public", "marcos", defaultFrameFile)
          );
        } catch {
          frameBuffer = null;
        }
      } else {
        const { data: frame } = await admin
          .from("brand_frames")
          .select("*")
          .eq("id", frameId)
          .eq("user_id", session.user_id)
          .maybeSingle();
        if (frame?.storage_path) {
          try {
            const downloaded = await admin.storage
              .from("branding")
              .download(String(frame.storage_path));
            if (!downloaded.error && downloaded.data) {
              frameBuffer = Buffer.from(await downloaded.data.arrayBuffer());
            }
          } catch {
            frameBuffer = null;
          }
        }
      }
      if (frameBuffer && frameBuffer.length > 0) {
        framePath = join(workDir, "frame.png");
        await writeFile(framePath, frameBuffer);
        frameScaleW = Math.min(
          1,
          Math.max(0.2, Number(brand.frame_scale ?? 100) / 100)
        );
        frameXFrac = Math.min(
          1,
          Math.max(0, Number(brand.frame_x ?? 50) / 100)
        );
        frameYFrac = Math.min(
          1,
          Math.max(0, Number(brand.frame_y ?? 50) / 100)
        );
      }
    }

    // The session is now doing the actual clip editing/encoding work. Incremental
    // capture returns to `capturing` after this batch so the UI can report both
    // stages truthfully while a live source keeps producing clips.
    await admin
      .from("capture_sessions")
      .update({ status: "editing" })
      .eq("id", session.id);

    const clipRows: Array<Record<string, unknown>> = [];

    for (const seg of segments) {
      const outName = `clip-${seg.index + 1}.mp4`;
      const outPath = join(workDir, outName);
      const encodePlain = () =>
        run("ffmpeg", [
          "-y",
          "-ss", String(seg.start),
          "-i", inputPath,
          "-t", String(seg.length),
          "-vf", VERTICAL_FILTER,
          "-c:v", "libx264",
          "-preset", "veryfast",
          "-crf", "23",
          "-c:a", "aac",
          "-movflags", "+faststart",
          outPath,
        ]);
      if (!framePath && !logoPath && !logo2Path) {
        await encodePlain();
      } else {
        const overlayInputs: string[] = [];
        let nextInputIndex = 1; // 0 es siempre inputPath
        const filterParts: string[] = [`[0:v]${VERTICAL_FILTER}[v0]`];
        let prevLabel = "v0";

        if (framePath) {
          overlayInputs.push("-loop", "1", "-i", framePath);
          const frameIndex = nextInputIndex++;
          filterParts.push(
            `[${frameIndex}:v]scale=${CLIP_OUT_WIDTH}:${CLIP_OUT_HEIGHT}:force_original_aspect_ratio=increase,crop=${CLIP_OUT_WIDTH}:${CLIP_OUT_HEIGHT},scale=${Math.round(CLIP_OUT_WIDTH * frameScaleW)}:${Math.round(CLIP_OUT_HEIGHT * frameScaleW)}:flags=lanczos[frame]`
          );
          filterParts.push(
            `[${prevLabel}][frame]overlay=x='W*${frameXFrac}-w/2':y='H*${frameYFrac}-h/2'[v1]`
          );
          prevLabel = "v1";
        }

        if (logoPath) {
          overlayInputs.push("-loop", "1", "-i", logoPath);
          const logoIndex = nextInputIndex++;
          filterParts.push(`[${logoIndex}:v]scale=${logoScaleW}:-1[logo]`);
          const outputLabel = nextInputIndex === 2 && !logo2Path ? "v" : "v-logo-1";
          filterParts.push(
            `[${prevLabel}][logo]overlay=x='W*${overlayXFrac}-w/2':y='H*${overlayYFrac}-h/2'[${outputLabel}]`
          );
          prevLabel = outputLabel;
        }

        if (logo2Path) {
          overlayInputs.push("-loop", "1", "-i", logo2Path);
          const logo2Index = nextInputIndex++;
          filterParts.push(`[${logo2Index}:v]scale=${logo2ScaleW}:-1[logo2]`);
          filterParts.push(
            `[${prevLabel}][logo2]overlay=x='W*${overlay2XFrac}-w/2':y='H*${overlay2YFrac}-h/2'[v]`
          );
          prevLabel = "v";
        }

        try {
          await run("ffmpeg", [
            "-y",
            "-ss", String(seg.start),
            "-i", inputPath,
            ...overlayInputs,
            "-filter_complex",
            filterParts.join(";"),
            "-map", `[${prevLabel}]`,
            "-map", "0:a?",
            "-t", String(seg.length),
            "-c:v", "libx264",
            "-preset", "veryfast",
            "-crf", "23",
            "-c:a", "aac",
            "-movflags", "+faststart",
            outPath,
          ]);
        } catch (err) {
          console.error("clip-engine overlay render failed, falling back to plain:", err);
          await encodePlain();
        }
      }

      const thumbName = `clip-${seg.index + 1}.jpg`;
      const thumbPath = join(workDir, thumbName);
      await run("ffmpeg", [
        "-y",
        "-ss", "0.5",
        "-i", outPath,
        "-frames:v", "1",
        thumbPath,
      ]).catch(() => undefined);

      const storageBase = `${session.user_id}/${session.id}`;
      const clipStoragePath = `${storageBase}/${outName}`;
      const clipBuffer = await readFile(outPath);
      const { error: uploadError } = await admin.storage
        .from("clips")
        .upload(clipStoragePath, clipBuffer, {
          contentType: "video/mp4",
          upsert: true,
        });
      if (uploadError) throw new Error(`No se pudo subir el clip ${seg.index + 1}`);

      let thumbnailUrl = "";
      try {
        const thumbBuffer = await readFile(thumbPath);
        const { error: thumbError } = await admin.storage
          .from("clips")
          .upload(`${storageBase}/${thumbName}`, thumbBuffer, {
            contentType: "image/jpeg",
            upsert: true,
          });
        if (!thumbError) {
          const signed = await admin.storage
            .from("clips")
            .createSignedUrl(`${storageBase}/${thumbName}`, SIGNED_URL_TTL_SECONDS);
          thumbnailUrl = signed.data?.signedUrl ?? "";
        }
      } catch {
        thumbnailUrl = "";
      }

      const signedClip = await admin.storage
        .from("clips")
        .createSignedUrl(clipStoragePath, SIGNED_URL_TTL_SECONDS);
      const fileUrl = signedClip.data?.signedUrl ?? "";

      clipRows.push({
        user_id: session.user_id,
        account_id: session.account_id ?? null,
        source_id: session.source_id,
        session_id: session.id,
        title: `${String(source.name || "Clip").trim()} · momento ${seg.index + 1}`.slice(0, 200),
        status: "ready",
        file_url: fileUrl,
        thumbnail_url: thumbnailUrl,
        duration_sec: seg.length,
        trim_start_sec: seg.start,
        trim_end_sec: seg.start + seg.length,
      });
    }

    if (clipRows.length > 0) {
      const { error: insertError } = await admin
        .from("clips")
        .upsert(clipRows, { onConflict: "session_id,trim_start_sec,trim_end_sec", ignoreDuplicates: true });
      if (insertError) throw new Error("No se pudieron registrar los clips generados");
    }

    const { count: totalCount } = await admin
      .from("clips")
      .select("id", { count: "exact", head: true })
      .eq("session_id", session.id)
      .neq("status", "failed");
    const totalClips = totalCount ?? (existingCount + clipRows.length);
    const reachedTarget = totalClips >= targetCount;

    if (!incremental || reachedTarget) {
      await admin
        .from("capture_sessions")
        .update({ status: "delivered", finished_at: new Date().toISOString() })
        .eq("id", session.id);
    } else {
      await admin
        .from("capture_sessions")
        .update({ status: "capturing" })
        .eq("id", session.id);
    }

    if (job?.id) {
      await admin
        .from("jobs")
        .update({
          status: "completed",
          finished_at: new Date().toISOString(),
          result: { clips: clipRows.length, durationSec: duration, brandLogo: !!logoPath, secondBrandImage: !!logo2Path },
        })
        .eq("id", job.id);
    }

    if (incremental && !reachedTarget) {
      return { mode: "generated" as const, clips: clipRows.length, totalClips };
    }
    return { mode: "completed" as const, clips: clipRows.length, totalClips };
  } catch (error) {
    const message =
      error instanceof Error ? error.message.slice(0, 500) : "Error generando clips";
    if (job?.id) {
      await admin
        .from("jobs")
        .update({
          status: "failed",
          finished_at: new Date().toISOString(),
          error: message,
        })
        .eq("id", job.id)
        .then(() => undefined, () => undefined);
    }
    if (!incremental) {
      await admin
        .from("capture_sessions")
        .update({ status: "failed", finished_at: new Date().toISOString(), error: message })
        .eq("id", session.id)
        .then(() => undefined, () => undefined);
    } else {
      await admin
        .from("capture_sessions")
        .update({ status: "capturing" })
        .eq("id", session.id)
        .then(() => undefined, () => undefined);
    }
    return { mode: "failed" as const, error: message };
  } finally {
    await rm(workDir, { recursive: true, force: true }).catch(() => undefined);
  }
}

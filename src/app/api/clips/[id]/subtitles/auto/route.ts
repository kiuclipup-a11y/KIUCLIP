import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { join } from "path";
import { writeFile, readFile, unlink, readdir, mkdtemp, access } from "fs/promises";
import { homedir, tmpdir } from "os";
import { execFile } from "child_process";
import { promisify } from "util";
import { fetchSafe, isSafeUrl } from "@/lib/url-safety";

const execFileAsync = promisify(execFile);

function formatTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return (m < 10 ? "0" : "") + m + ":" + (r < 10 ? "0" : "") + r;
}

interface Cue {
  start: number;
  end: number;
  text: string;
}

async function commandExists(cmd: string, args: string[]): Promise<boolean> {
  try {
    await execFileAsync(cmd, args, { timeout: 10000 });
    return true;
  } catch {
    return false;
  }
}

async function pythonWhisperAvailable(): Promise<boolean> {
  try {
    await execFileAsync("python3", ["-c", "import whisper"], { timeout: 15000 });
    return true;
  } catch {
    return false;
  }
}

async function resolveFasterWhisper(): Promise<{ python: string; script: string } | null> {
  const pythonCandidates = [
    process.env.WHISPER_VENV_PYTHON || "",
    join(homedir(), ".local/share/kiu/whisper-venv/bin/python"),
  ].filter(Boolean);
  const script = join(process.cwd(), "scripts", "transcribe-whisper.py");
  try {
    await access(script);
  } catch {
    return null;
  }
  for (const py of pythonCandidates) {
    try {
      await access(py);
      return { python: py, script };
    } catch {}
  }
  return null;
}

async function resolveWhisperCpp(): Promise<{ bin: string; model: string } | null> {
  const candidates = ["whisper-cli", "/usr/local/bin/whisper-cli", "/opt/homebrew/bin/whisper-cli"];
  let bin: string | null = null;
  for (const candidate of candidates) {
    if (await commandExists(candidate, ["-h"])) {
      bin = candidate;
      break;
    }
  }
  if (!bin) return null;

  const modelCandidates = [
    process.env.WHISPER_CPP_MODEL || "",
    join(homedir(), ".local/share/kiu/whisper-models/ggml-base.bin"),
    join(homedir(), ".local/share/kiu/whisper-models/ggml-small.bin"),
    join(homedir(), ".local/share/kiu/whisper-models/ggml-tiny.bin"),
  ].filter(Boolean);

  for (const model of modelCandidates) {
    try {
      await access(model);
      return { bin, model };
    } catch {}
  }
  return null;
}

function toSeconds(value: unknown): number {
  if (typeof value === "number") return Number.isFinite(value) ? value : 0;
  if (typeof value === "string") {
    const text = value.trim().replace(",", ".");
    const full = /^(\d+):(\d{1,2}):(\d{1,2})(?:[.,](\d+))?$/.exec(text);
    if (full) {
      const [, h, m, s, ms] = full;
      return Number(h) * 3600 + Number(m) * 60 + Number(s) + (ms ? Number("0." + ms) : 0);
    }
    const clock = /^(\d{1,2}):(\d{1,2})(?:[.,](\d+))?$/.exec(text);
    if (clock) {
      const [, m, s, ms] = clock;
      return Number(m) * 60 + Number(s) + (ms ? Number("0." + ms) : 0);
    }
    const n = Number(text);
    return Number.isFinite(n) ? n : 0;
  }
  return 0;
}

function parseWhisperJson(raw: string): Cue[] {
  const data = JSON.parse(raw) as {
    segments?: Array<Record<string, unknown>>;
    transcription?: Array<Record<string, unknown>>;
  };
  const rawSegments = data.segments ?? data.transcription ?? [];
  return rawSegments
    .map((s) => {
      const timestamps = (s.timestamps && typeof s.timestamps === "object"
        ? (s.timestamps as Record<string, unknown>)
        : {}) as Record<string, unknown>;
      const start = toSeconds(s.start ?? timestamps.start ?? timestamps.from);
      const end = toSeconds(s.end ?? timestamps.end ?? timestamps.to);
      const text = String(s.text ?? s.content ?? "").trim();
      return { start, end, text };
    })
    .filter((c) => Number.isFinite(c.start) && Number.isFinite(c.end) && c.text.length > 0);
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const language = typeof body.language === "string" ? body.language : "es";
  const mode = body.mode === "words" ? "words" : "phrases";
  const uppercase = body.uppercase === true;

  const { data: clip, error: clipLookupError } = await supabase
    .from("clips")
    .select("id, title, file_url, duration_sec, user_id")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();
  if (clipLookupError) {
    return NextResponse.json({ error: "No se pudo consultar el clip para transcribirlo" }, { status: 500 });
  }
  if (!clip) {
    return NextResponse.json({ error: "Clip no encontrado" }, { status: 404 });
  }
  if (!clip.file_url) {
    return NextResponse.json({ error: "El clip no tiene archivo de video" }, { status: 400 });
  }

  const fasterWhisper = await resolveFasterWhisper();
  const whisperCpp = !fasterWhisper ? await resolveWhisperCpp() : null;
  const cliReady = !fasterWhisper && !whisperCpp && (await commandExists("whisper", ["--version"]));
  const pyReady = !fasterWhisper && !whisperCpp && !cliReady && (await pythonWhisperAvailable());
  if (!fasterWhisper && !whisperCpp && !cliReady && !pyReady) {
    return NextResponse.json(
      { error: "Motor local no disponible: KIU CLIP no encontró faster-whisper, whisper.cpp ni Whisper en Python." },
      { status: 503 }
    );
  }

  const durationSec = Number(clip.duration_sec) || 0;
  if (durationSec <= 0) {
    return NextResponse.json(
      { message: "No se pudo determinar la duración del clip; no se generaron subtítulos.", cues: [] },
      { status: 422 }
    );
  }

  const tmpDir = await mkdtemp(join(tmpdir(), "whisper-"));
  const videoPath = join(tmpDir, "clip.mp4");
  const audioPath = join(tmpDir, "audio.wav");
  const outPath = join(tmpDir, "transcript.json");

  try {
    if (!(await isSafeUrl(clip.file_url as string))) {
      return NextResponse.json({ error: "URL de archivo no permitida" }, { status: 400 });
    }
    const res = await fetchSafe(clip.file_url as string);
    if (!res.ok) throw new Error(`No se pudo descargar el clip (HTTP ${res.status})`);
    await writeFile(videoPath, Buffer.from(await res.arrayBuffer()));
    await execFileAsync("ffmpeg", ["-y", "-i", videoPath, "-vn", "-ar", "16000", "-ac", "1", audioPath]);

    let cues: Cue[] = [];

    if (fasterWhisper) {
      try {
        const { stdout } = await execFileAsync(
          fasterWhisper.python,
          [
            fasterWhisper.script,
            audioPath,
            language,
            process.env.WHISPER_MODEL || "base",
          ],
          { timeout: 10 * 60 * 1000, maxBuffer: 10 * 1024 * 1024 }
        );
        cues = parseWhisperJson(stdout);
      } catch (e) {
        throw new Error(
          "faster-whisper falló: " + (e instanceof Error ? e.message : String(e))
        );
      }
    } else if (whisperCpp) {
      const outPrefix = join(tmpDir, "transcript");
      try {
        await execFileAsync(whisperCpp.bin, [
          "-m",
          whisperCpp.model,
          "-l",
          language,
          "-f",
          audioPath,
          "-oj",
          "-of",
          outPrefix,
        ]);
      } catch (e) {
        throw new Error(
          "whisper.cpp falló: " + (e instanceof Error ? e.message : String(e))
        );
      }
      cues = parseWhisperJson(await readFile(`${outPrefix}.json`, "utf8"));
    } else {
      const whisperArgs = [
        audioPath,
        "--model",
        process.env.WHISPER_MODEL || "base",
        "--language",
        language,
        "--output_format",
        "json",
        "--output_dir",
        tmpDir,
      ];
      try {
        if (await commandExists("whisper", ["--version"])) {
          await execFileAsync("whisper", whisperArgs);
        } else {
          await execFileAsync("python3", ["-m", "whisper", ...whisperArgs]);
        }
      } catch (e) {
        throw new Error(
          "Whisper falló: " + (e instanceof Error ? e.message : String(e))
        );
      }
      const files = await readdir(tmpDir);
      const jsonFile = files.find((f) => f.endsWith(".json"));
      if (!jsonFile) throw new Error("Whisper no devolvió transcripción");
      cues = parseWhisperJson(await readFile(join(tmpDir, jsonFile), "utf8"));
    }

    const normalized: Cue[] = cues
      .map((c) => ({
        start: Math.max(0, Number(c.start) || 0),
        end: Math.max(0, Number(c.end) || 0),
        text: uppercase ? c.text.toUpperCase() : c.text,
      }))
      .filter((c) => c.end > c.start && c.text.length > 0)
      .sort((a, b) => a.start - b.start);

    const output: Cue[] = mode === "words"
      ? normalized.flatMap((cue) => {
          const words = cue.text.match(/\S+/g) ?? [];
          const duration = cue.end - cue.start;
          return words.map((text, index) => ({
            start: cue.start + duration * (index / words.length),
            end: cue.start + duration * ((index + 1) / words.length),
            text,
          }));
        })
      : normalized;

    if (output.length === 0) {
      return NextResponse.json({
        cues: [],
        message: "No se detectó voz hablada en este clip.",
      });
    }

    return NextResponse.json({ cues: output, duration: formatTime(durationSec), mode });
  } catch (e) {
    return NextResponse.json(
      { error: "STT falló: " + (e instanceof Error ? e.message : String(e)) },
      { status: 502 }
    );
  } finally {
    for (const f of [videoPath, audioPath, outPath]) {
      try {
        await unlink(f);
      } catch {}
    }
    try {
      const files = await readdir(tmpDir);
      for (const f of files) {
        try {
          await unlink(join(tmpDir, f));
        } catch {}
      }
    } catch {}
  }
}

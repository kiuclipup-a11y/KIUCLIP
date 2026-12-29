import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { createSupabaseAdminClient } from "@/lib/supabase-admin";
import { join } from "path";
import { writeFile, readFile, rm } from "fs/promises";
import { mkdtemp } from "fs/promises";
import { tmpdir } from "os";
import { execFile } from "child_process";
import { promisify } from "util";
import { fetchSafe, isSafeUrl } from "@/lib/url-safety";

export const maxDuration = 900;

const execFileAsync = promisify(execFile);

function storagePathFromUrl(fileUrl: string): string | null {
  try {
    const url = new URL(fileUrl);
    const parts = url.pathname.split("/");
    const objectIndex = parts.findIndex(
      (part, index) => part === "object" && (parts[index + 1] === "sign" || parts[index + 1] === "public")
    );
    if (objectIndex < 0) return null;
    const path = decodeURIComponent(parts.slice(objectIndex + 2).join("/"));
    return path || null;
  } catch {
    return null;
  }
}

function atempoFilter(speed: number): string {
  const s = Math.min(4, Math.max(0.25, speed));
  const parts: string[] = [];
  let remaining = s;
  while (remaining > 2.0) {
    parts.push("atempo=2");
    remaining /= 2;
  }
  while (remaining < 0.5) {
    parts.push("atempo=0.5");
    remaining /= 0.5;
  }
  parts.push(`atempo=${remaining.toFixed(2)}`);
  return parts.join(",");
}

interface SubtitleCue {
  start: number;
  end: number;
  text: string;
}

function assTime(sec: number): string {
  const s = Math.max(0, sec);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const whole = Math.floor(s % 60);
  const cs = Math.floor((s - Math.floor(s)) * 100);
  return `${h}:${String(m).padStart(2, "0")}:${String(whole).padStart(2, "0")}.${String(cs).padStart(2, "0")}`;
}

function fontForClass(fontClass: string): string {
  if (fontClass.includes("font-condensed")) return "Liberation Sans Narrow";
  if (fontClass.includes("font-serif-elegant")) return "DejaVu Serif";
  if (fontClass.includes("font-typewriter") || fontClass.includes("font-digital") || fontClass.includes("font-mono-clean")) return "DejaVu Sans Mono";
  if (fontClass.includes("font-rounded")) return "Trebuchet MS";
  if (fontClass.includes("font-classic-serif")) return "Liberation Serif";
  if (fontClass.includes("font-geometric")) return "Century Gothic";
  if (fontClass.includes("font-slab")) return "DejaVu Serif";
  if (fontClass.includes("font-script")) return "URW Chancery L";
  if (fontClass.includes("font-humanist")) return "Gill Sans";
  if (fontClass.includes("font-sans-heavy")) return "DejaVu Sans";
  return "Arial";
}

function assColor(hex: string): string {
  const match = /^#?([0-9A-Fa-f]{6})$/.exec(hex.trim());
  if (!match) return "&H00D3BBFF";
  const r = match[1].slice(0, 2);
  const g = match[1].slice(2, 4);
  const b = match[1].slice(4, 6);
  return `&H00${b}${g}${r}`.toUpperCase();
}

function escapeAssText(text: string): string {
  return text
    .replace(/\\/g, "\\\\")
    .replace(/\{/g, "\\{")
    .replace(/\}/g, "\\}")
    .replace(/\r?\n/g, "\\N");
}

function twoToneAssText(text: string, paletteColor: string): string {
  const explicit = text.match(/^([\s\S]*?)\s*\/\s*([\s\S]*)$/);
  const punctuated = text.match(/^([\s\S]*?[.!?;,:])\s+([\s\S]+)$/);
  let first = "";
  let second = "";
  if (explicit) {
    first = explicit[1];
    second = explicit[2];
  } else if (punctuated) {
    first = punctuated[1];
    second = punctuated[2];
  } else {
    const words = text.trim().split(/\s+/);
    if (words.length > 1) {
      const splitAt = Math.ceil(words.length / 2);
      first = words.slice(0, splitAt).join(" ");
      second = words.slice(splitAt).join(" ");
    } else {
      const characters = Array.from(text);
      const splitAt = Math.max(1, Math.ceil(characters.length / 2));
      first = characters.slice(0, splitAt).join("");
      second = characters.slice(splitAt).join("");
    }
  }
  return `{\\c${assColor("#FFD54F")}&}${escapeAssText(first)}{\\c${assColor(paletteColor)}&}${escapeAssText(second)}`;
}

function buildAss(cues: SubtitleCue[], brand: Record<string, unknown> | null, speed: number): string {
  const fontClass = String(brand?.subtitle_font_class ?? "font-sans-heavy font-bold");
  const size = Math.min(36, Math.max(12, Math.round(Number(brand?.subtitle_size ?? 18) || 18)));
  const bold = fontClass.includes("bold") || fontClass.includes("semibold") ? 1 : 0;
  const italic = fontClass.includes("italic") ? 1 : 0;
  const spacing = fontClass.includes("tracking-widest") ? 2.5 : fontClass.includes("tracking-wider") ? 1.5 : fontClass.includes("tracking-tight") ? -0.5 : 0;
  const alignment =
    brand?.subtitle_position === "start" ? 8 : brand?.subtitle_position === "end" ? 2 : 5;
  const color = assColor(String(brand?.subtitle_color ?? "#D3BBFF"));
  const caps = brand?.subtitle_caps === true;
  const twoTone = fontClass.includes("color-split-yellow-palette") || fontClass.includes("color-split-yellow-white");
  const motion = fontClass.includes("anim-pop") ? "pop"
    : fontClass.includes("anim-rise") ? "rise"
      : fontClass.includes("anim-fade") ? "fade"
        : fontClass.includes("anim-typewriter") ? "typewriter" : "none";
  const targetY = brand?.subtitle_position === "start" ? 100 : brand?.subtitle_position === "end" ? 1180 : 640;

  const events = cues
    .map((cue) => {
      const text = caps ? cue.text.toUpperCase() : cue.text;
      const renderedText = twoTone ? twoToneAssText(text, String(brand?.subtitle_color ?? "#D3BBFF")) : escapeAssText(text);
      const start = assTime(cue.start / speed);
      const end = assTime(cue.end / speed);
      if (motion === "typewriter") {
        const characters = Array.from(text);
        const totalCs = Math.max(1, Math.round(((cue.end - cue.start) / speed) * 100));
        const perCharacter = Math.max(1, Math.floor(totalCs / Math.max(1, characters.length)));
        const revealedText = characters.map((character, index) => {
          const duration = index === characters.length - 1 ? Math.max(1, totalCs - perCharacter * index) : perCharacter;
          return `{\\k${duration}}${escapeAssText(character)}`;
        }).join("");
        return `Dialogue: 0,${start},${end},Default,,0,0,0,,${revealedText}`;
      }
      const entrance = motion === "pop"
        ? "{\\fscx68\\fscy68\\t(0,180,\\fscx100\\fscy100)}"
        : motion === "rise"
          ? `{\\move(360,${targetY + 42},360,${targetY},0,220)\\fad(80,0)}`
          : motion === "fade" ? "{\\fad(220,0)}" : "";
      return `Dialogue: 0,${start},${end},Default,,0,0,0,,${entrance}${renderedText}`;
    })
    .join("\n");

  return [
    "[Script Info]",
    "ScriptType: v4.00+",
    "PlayResX: 720",
    "PlayResY: 1280",
    "WrapStyle: 2",
    "",
    "[V4+ Styles]",
    "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
    `Style: Default,${fontForClass(fontClass)},${size},${color},&HFFFFFFFF,&H00000000,&H00000000,${bold},${italic},0,0,100,100,${spacing},0,1,2,0,${alignment},40,40,48,1`,
    "",
    "[Events]",
    events,
    "",
  ].join("\n");
}

function escapeFilterPath(path: string): string {
  return path
    .replace(/\\/g, "\\\\")
    .replace(/:/g, "\\:")
    .replace(/'/g, "\\'")
    .replace(/,/g, "\\,")
   .replace(/%/g, "\\%");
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
  const speed = Number(body.playbackSpeed);
  if (!Number.isFinite(speed) || speed < 0.25 || speed > 4) {
    return NextResponse.json({ error: "Velocidad no válida (0.25x - 4.00x)" }, { status: 400 });
  }

  // 1. Buscar clip estricto por id + user_id (sin path permisivo)
  const { data: clipRow, error: clipLookupError } = await supabase
    .from("clips")
    .select("id, title, file_url, duration_sec, playback_speed, subtitles_burned_at, user_id, account_id, source_id, session_id")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();
  if (clipLookupError) {
    return NextResponse.json({ error: "No se pudo consultar el clip para procesarlo" }, { status: 500 });
  }
  if (!clipRow) {
    return NextResponse.json({ error: "Clip no encontrado" }, { status: 404 });
  }
  const clip = clipRow;

  const fileUrl = typeof clip.file_url === "string" ? clip.file_url : "";
  if (!fileUrl) {
    return NextResponse.json({ error: "El clip no tiene archivo de video" }, { status: 400 });
  }

  if (!(await isSafeUrl(fileUrl))) {
    return NextResponse.json({ error: "URL de archivo no permitida" }, { status: 400 });
  }

  const admin = createSupabaseAdminClient();
  const workDir = await mkdtemp(join(tmpdir(), "kiu-render-"));
  try {
    const inputPath = join(workDir, "input.mp4");
    const outPath = join(workDir, "output.mp4");

    const { data: clipCuesRow } = await supabase
      .from("clips")
      .select("subtitle_cues")
      .eq("id", id)
      .eq("user_id", user.id)
      .maybeSingle();

    const rawCues = Array.isArray(clipCuesRow?.subtitle_cues)
      ? (clipCuesRow.subtitle_cues as unknown[])
      : [];
    const cues: SubtitleCue[] = rawCues
      .map((item) => {
        const cue = (item && typeof item === "object" ? item : {}) as Record<string, unknown>;
        const start = Number(cue.start);
        const end = Number(cue.end);
        const text = typeof cue.text === "string" ? cue.text : "";
        return { start, end, text };
      })
      .filter((cue) => Number.isFinite(cue.start) && Number.isFinite(cue.end) && cue.text.length > 0 && cue.end > cue.start);

    const { data: brand } = await supabase
      .from("brand_settings")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle();

    const burnSubtitles =
      body.burnSubtitles !== false &&
      brand?.subtitle_assign !== false &&
      !clip.subtitles_burned_at &&
      cues.length > 0;
    const assPath = burnSubtitles ? join(workDir, "subs.ass") : null;

    if (assPath) {
      await writeFile(assPath, buildAss(cues, (brand as Record<string, unknown> | null) ?? null, speed));
    }

    const res = await fetchSafe(fileUrl);
    if (!res.ok) throw new Error("No se pudo descargar el video");
    const ab = await res.arrayBuffer();
    await writeFile(inputPath, Buffer.from(ab));

    // detectar si hay audio
    let hasAudio = false;
    try {
      const { stdout } = await execFileAsync("ffprobe", [
        "-v", "error", "-select_streams", "a", "-show_entries", "stream=index", "-of", "csv=p=0", inputPath,
      ]);
      hasAudio = stdout.trim().length > 0;
    } catch {}

    const atempo = atempoFilter(speed);
    const vf = `setpts=PTS/${speed.toFixed(2)}`;
    const subtitleFilter = assPath ? `,subtitles=${escapeFilterPath(assPath)}` : "";

    const args: string[] = ["-y", "-i", inputPath];
    if (hasAudio) {
      args.push(
        "-filter_complex",
        `[0:v]${vf}${subtitleFilter}[v0];[0:a]${atempo}[a]`,
        "-map",
        "[v0]",
        "-map",
        "[a]"
      );
    } else {
      args.push("-vf", `${vf}${subtitleFilter}`, "-map", "0:v");
    }
    args.push("-c:v", "libx264", "-preset", "veryfast", "-crf", "23");
    if (hasAudio) args.push("-c:a", "aac");
    args.push("-movflags", "+faststart", "-shortest", outPath);

    await execFileAsync("ffmpeg", args);

    const outBuffer = await readFile(outPath);
    const storagePath = storagePathFromUrl(fileUrl) ?? `${user.id}/${clip.session_id}/clip-${id}.mp4`;
    const { error: uploadError } = await admin.storage
      .from("clips")
      .upload(storagePath, outBuffer, { contentType: "video/mp4", upsert: true });
    if (uploadError) throw new Error("No se pudo subir el video procesado");

    const signed = await admin.storage
      .from("clips")
      .createSignedUrl(storagePath, 60 * 60 * 24 * 365);
    const outFileUrl = signed.data?.signedUrl ?? "";

    const durationSec = Number(clip.duration_sec);
    const newDurationSec = durationSec > 0 ? Math.round(durationSec / speed) : null;

    const { data: updated, error: updateError } = await supabase
      .from("clips")
      .update({
        file_url: outFileUrl,
        playback_speed: speed,
        duration_sec: newDurationSec,
        subtitles_burned_at: burnSubtitles ? new Date().toISOString() : clip.subtitles_burned_at,
      })
      .eq("id", id)
      .eq("user_id", user.id)
      .select("*")
      .maybeSingle();

    if (updateError) throw new Error("No se pudo actualizar el clip");

    return NextResponse.json({
      burnedSubtitles: burnSubtitles,
      clip: updated
        ? {
            id: updated.id,
            title: updated.title,
            file_url: updated.file_url,
            duration_sec: updated.duration_sec,
            playback_speed: updated.playback_speed,
            subtitles_burned_at: updated.subtitles_burned_at,
          }
        : {
            id,
            title: clip.title,
            file_url: outFileUrl,
            duration_sec: newDurationSec,
            playback_speed: speed,
            subtitles_burned_at: burnSubtitles ? new Date().toISOString() : null,
          },
    });
  } catch (e) {
    console.error("clip render failed:", e);
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "No se pudo procesar el video" },
      { status: 500 }
    );
  } finally {
    try {
      await rm(workDir, { recursive: true, force: true });
    } catch {}
  }
}

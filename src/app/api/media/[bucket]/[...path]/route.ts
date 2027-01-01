import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { MEDIA_BACKEND } from "@/lib/media-storage";
import { mimeTypeForPath, safeLocalPath, type MediaBucket } from "@/lib/media-paths";
import { readFile, stat } from "node:fs/promises";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ bucket: string; path: string[] }> }
) {
  if (MEDIA_BACKEND !== "local") {
    return NextResponse.json({ error: "No disponible" }, { status: 404 });
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const { bucket, path: segments } = await params;
  if (bucket !== "branding" && bucket !== "clips") {
    return NextResponse.json({ error: "Archivo no encontrado" }, { status: 404 });
  }
  let decoded: string[];
  try {
    decoded = (segments || []).map((s) => decodeURIComponent(s));
  } catch {
    return NextResponse.json({ error: "Ruta inválida" }, { status: 400 });
  }
  const relPath = decoded.join("/");
  // Cada cliente solo puede leer archivos dentro de su propia carpeta.
  if (!decoded[0] || decoded[0] !== user.id) {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }

  let full: string;
  try {
    full = safeLocalPath(bucket as MediaBucket, relPath);
  } catch {
    return NextResponse.json({ error: "Ruta inválida" }, { status: 400 });
  }
  const info = await stat(full).catch(() => null);
  if (!info || !info.isFile()) {
    return NextResponse.json({ error: "Archivo no encontrado" }, { status: 404 });
  }

  const contentType = mimeTypeForPath(relPath);
  const range = request.headers.get("range");
  if (range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
    if (!match) {
      return new NextResponse(null, {
        status: 416,
        headers: { "content-range": `bytes */${info.size}` },
      });
    }
    const start = match[1] ? Number(match[1]) : 0;
    const end = match[2] ? Math.min(Number(match[2]), info.size - 1) : info.size - 1;
    if (!Number.isFinite(start) || !Number.isFinite(end) || start > end || start >= info.size) {
      return new NextResponse(null, {
        status: 416,
        headers: { "content-range": `bytes */${info.size}` },
      });
    }
    const bytes = await readFile(full);
    return new NextResponse(new Uint8Array(bytes.subarray(start, end + 1)), {
      status: 206,
      headers: {
        "content-type": contentType,
        "content-length": String(end - start + 1),
        "content-range": `bytes ${start}-${end}/${info.size}`,
        "accept-ranges": "bytes",
        "cache-control": "private, max-age=3600",
      },
    });
  }

  const bytes = await readFile(full);
  return new NextResponse(new Uint8Array(bytes), {
    status: 200,
    headers: {
      "content-type": contentType,
      "content-length": String(bytes.byteLength),
      "accept-ranges": "bytes",
      "cache-control": "private, max-age=3600",
    },
  });
}

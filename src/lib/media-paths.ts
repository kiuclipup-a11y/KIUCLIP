import { resolve, sep } from "node:path";

export type MediaBucket = "branding" | "clips";

export function localRoot(): string {
  return resolve(process.env.MEDIA_LOCAL_DIR || "data/media");
}

export function safeLocalPath(bucket: MediaBucket, path: string): string {
  if (bucket !== "branding" && bucket !== "clips") {
    throw new Error("Contenedor de archivos inválido");
  }
  const normalized = String(path || "").replace(/^\/+/, "");
  if (!normalized || normalized.includes("..") || normalized.includes("\\") || normalized.includes("\0")) {
    throw new Error("Ruta de archivo inválida");
  }
  const root = localRoot();
  const full = resolve(root, bucket, normalized);
  if (!full.startsWith(root + sep)) {
    throw new Error("Ruta de archivo fuera del espacio permitido");
  }
  return full;
}

export function mediaUrlFromLocalPath(bucket: MediaBucket, path: string): string {
  const encoded = String(path)
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
  return `/api/media/${bucket}/${encoded}`;
}

export function parseMediaUrl(fileUrl: string): { bucket: MediaBucket; path: string } | null {
  const prefix = "/api/media/";
  if (!fileUrl.startsWith(prefix)) return null;
  const parts = fileUrl.slice(prefix.length).split("/");
  const bucket = parts.shift();
  if (bucket !== "branding" && bucket !== "clips") return null;
  let path: string;
  try {
    path = parts.map((segment) => decodeURIComponent(segment)).join("/");
  } catch {
    return null;
  }
  return { bucket, path };
}

export function mimeTypeForPath(path: string): string {
  const lower = path.toLowerCase();
  if (lower.endsWith(".png")) return "image/png";
  if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
  if (lower.endsWith(".webp")) return "image/webp";
  if (lower.endsWith(".mp4")) return "video/mp4";
  if (lower.endsWith(".webm")) return "video/webm";
  return "application/octet-stream";
}

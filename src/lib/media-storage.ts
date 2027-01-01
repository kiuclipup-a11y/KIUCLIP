import { createSupabaseAdminClient } from "@/lib/supabase-admin";
import { fetchSafe, isSafeUrl } from "@/lib/url-safety";
import {
  assertLocalUserQuota,
  readLocalMedia,
  removeLocalMedia,
  writeLocalMedia,
} from "./local-media";
import {
  mediaUrlFromLocalPath,
  mimeTypeForPath,
  parseMediaUrl,
  safeLocalPath,
  type MediaBucket,
} from "./media-paths";

export type { MediaBucket };
export { mediaUrlFromLocalPath, mimeTypeForPath, parseMediaUrl };

// Acepta tanto enlaces firmados de Supabase como archivos privados del servidor alquilado.
export async function isAllowedClipFileUrl(fileUrl: string): Promise<boolean> {
  const local = parseMediaUrl(fileUrl);
  if (local) {
    try {
      safeLocalPath(local.bucket, local.path);
      return true;
    } catch {
      return false;
    }
  }
  return isSafeUrl(fileUrl);
}

// "supabase" mantiene el comportamiento actual de la web publicada.
// "local" guarda los archivos en el disco del servidor alquilado, por carpeta de usuario.
export const MEDIA_BACKEND = process.env.MEDIA_STORAGE === "local" ? "local" : "supabase";

export const SIGNED_URL_TTL_SECONDS = 60 * 60 * 24 * 365;

export async function uploadMedia(
  bucket: MediaBucket,
  path: string,
  data: Buffer | Uint8Array,
  contentType: string
): Promise<void> {
  if (MEDIA_BACKEND === "local") {
    await writeLocalMedia(bucket, path, data);
    return;
  }
  const admin = createSupabaseAdminClient();
  const { error } = await admin.storage
    .from(bucket)
    .upload(path, data, { contentType, upsert: true });
  if (error) throw new Error(error.message);
}

export async function downloadMedia(bucket: MediaBucket, path: string): Promise<Buffer> {
  if (MEDIA_BACKEND === "local") {
    return readLocalMedia(bucket, path);
  }
  const { data, error } = await createSupabaseAdminClient()
    .storage.from(bucket)
    .download(path);
  if (error || !data) throw new Error("No se pudo leer el archivo");
  return Buffer.from(await data.arrayBuffer());
}

export async function removeMedia(bucket: MediaBucket, paths: string[]): Promise<void> {
  const clean = paths.filter((p) => typeof p === "string" && p.length > 0);
  if (clean.length === 0) return;
  if (MEDIA_BACKEND === "local") {
    await removeLocalMedia(bucket, clean);
    return;
  }
  await createSupabaseAdminClient().storage.from(bucket).remove(clean);
}

export async function getMediaUrl(
  bucket: MediaBucket,
  path: string,
  ttlSeconds = SIGNED_URL_TTL_SECONDS
): Promise<string> {
  if (MEDIA_BACKEND === "local") {
    return mediaUrlFromLocalPath(bucket, path);
  }
  const { data } = await createSupabaseAdminClient()
    .storage.from(bucket)
    .createSignedUrl(path, ttlSeconds);
  return data?.signedUrl ?? "";
}

// Lectura interna de un clip/archivo desde el servidor: funciona tanto con
// enlaces firmados de Supabase como con archivos locales del servidor alquilado.
export async function readMediaFromUrl(
  fileUrl: string
): Promise<{ bytes: Buffer; mimeType: string }> {
  const local = parseMediaUrl(fileUrl);
  if (local) {
    return {
      bytes: await readLocalMedia(local.bucket, local.path),
      mimeType: mimeTypeForPath(local.path),
    };
  }
  if (!(await isSafeUrl(fileUrl))) {
    throw new Error("URL de archivo no permitida");
  }
  const res = await fetchSafe(fileUrl);
  if (!res.ok) throw new Error(`No se pudo descargar el archivo (HTTP ${res.status})`);
  return {
    bytes: Buffer.from(await res.arrayBuffer()),
    mimeType: res.headers.get("content-type") ?? "video/mp4",
  };
}

// Límite de espacio por cliente según su plan (solo aplica al servidor alquilado).
export async function assertUserMediaQuota(userId: string, extraBytes: number): Promise<void> {
  if (MEDIA_BACKEND !== "local") return;
  let limitMb = Number(process.env.MEDIA_QUOTA_MB || 2048);
  try {
    const { data } = await createSupabaseAdminClient()
      .from("memberships")
      .select("plan")
      .eq("user_id", userId)
      .maybeSingle();
    if (data?.plan === "kiu_pro") {
      limitMb = Number(process.env.MEDIA_PRO_QUOTA_MB || 5120);
    }
  } catch {
    // Si no se puede consultar el plan, se aplica el límite base.
  }
  await assertLocalUserQuota(userId, extraBytes, limitMb);
}

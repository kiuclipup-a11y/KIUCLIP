import { readFile, readdir, writeFile, unlink, mkdir, stat } from "node:fs/promises";
import { dirname, join, resolve, sep } from "node:path";
import { localRoot, safeLocalPath, type MediaBucket } from "./media-paths.ts";

export async function writeLocalMedia(
  bucket: MediaBucket,
  path: string,
  data: Buffer | Uint8Array
): Promise<void> {
  const full = safeLocalPath(bucket, path);
  await mkdir(dirname(full), { recursive: true });
  await writeFile(full, data);
}

export async function readLocalMedia(bucket: MediaBucket, path: string): Promise<Buffer> {
  return readFile(safeLocalPath(bucket, path));
}

export async function removeLocalMedia(bucket: MediaBucket, paths: string[]): Promise<void> {
  await Promise.all(
    paths.map((path) => unlink(safeLocalPath(bucket, path)).catch(() => undefined))
  );
}

export async function assertLocalUserQuota(
  userId: string,
  extraBytes: number,
  limitMb = Number(process.env.MEDIA_QUOTA_MB || 2048)
): Promise<void> {
  const limitBytes = Math.max(1, limitMb) * 1024 * 1024;
  const root = localRoot();
  let used = 0;
  for (const bucket of ["branding", "clips"] as const) {
    const dir = resolve(root, bucket, userId);
    if (!dir.startsWith(root + sep)) continue;
    used += await directorySize(dir);
  }
  if (used + extraBytes > limitBytes) {
    throw new Error("Superaste el espacio disponible de tu plan");
  }
}

async function directorySize(dir: string): Promise<number> {
  let total = 0;
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return 0;
  }
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) total += await directorySize(full);
    else if (entry.isFile()) {
      const info = await stat(full).catch(() => null);
      total += info?.size ?? 0;
    }
  }
  return total;
}

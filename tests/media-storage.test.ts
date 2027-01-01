import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const paths = await import("../src/lib/media-paths.ts");
const local = await import("../src/lib/local-media.ts");

test("local media URLs round-trip and reject path traversal", () => {
  const path = "user-1/session-1/clip.mp4";
  const url = paths.mediaUrlFromLocalPath("clips", path);
  assert.equal(url, "/api/media/clips/user-1/session-1/clip.mp4");
  assert.deepEqual(paths.parseMediaUrl(url), { bucket: "clips", path });
  assert.equal(paths.parseMediaUrl("https://example.com/clip.mp4"), null);
  assert.throws(() => paths.safeLocalPath("clips", "user-1/../user-2/clip.mp4"));
  assert.throws(() => paths.safeLocalPath("clips", "user-1/..\\user-2"));
});

test("local media stores per-user files and enforces quota", async () => {
  const dir = await mkdtemp(join(tmpdir(), "kiu-media-test-"));
  process.env.MEDIA_LOCAL_DIR = dir;
  process.env.MEDIA_QUOTA_MB = "1";
  try {
    const path = "alice/session-1/clip.mp4";
    await local.assertLocalUserQuota("alice", 0);
    await local.writeLocalMedia("clips", path, Buffer.from("video-bytes"));
    const loaded = await local.readLocalMedia("clips", path);
    assert.equal(loaded.toString(), "video-bytes");
    assert.equal(
      paths.mediaUrlFromLocalPath("clips", path),
      "/api/media/clips/alice/session-1/clip.mp4"
    );
    await assert.rejects(() => local.assertLocalUserQuota("alice", 2 * 1024 * 1024), /espacio/);
    await local.removeLocalMedia("clips", [path]);
    await assert.rejects(() => local.readLocalMedia("clips", path));
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

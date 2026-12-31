import test from "node:test";
import assert from "node:assert/strict";

function claimPendingJob(job: { id: string; status: string }, claimer: string, log: string[]) {
  // Simulates atomic update ... where status='pending'
  if (job.status !== "pending") return false;
  job.status = "running";
  log.push(`${claimer}:${job.id}`);
  return true;
}

function upsertClip(rows: Array<{ session_id: string; start: number; end: number }>, row: { session_id: string; start: number; end: number }) {
  const exists = rows.some(r => r.session_id === row.session_id && r.start === row.start && r.end === row.end);
  if (!exists) rows.push(row);
  return !exists;
}

test("only one concurrent claimer wins a pending job", async () => {
  const job = { id: "job-1", status: "pending" };
  const log: string[] = [];
  await Promise.all([1,2,3,4].map(async (n) => { claimPendingJob(job, `w${n}`, log); }));
  assert.equal(log.length, 1);
  assert.equal(job.status, "running");
});

test("duplicate clip segment insert is ignored by unique key", () => {
  const rows: Array<{ session_id: string; start: number; end: number }> = [];
  const a = upsertClip(rows, { session_id: "s1", start: 0, end: 30 });
  const b = upsertClip(rows, { session_id: "s1", start: 0, end: 30 });
  const c = upsertClip(rows, { session_id: "s1", start: 30, end: 60 });
  assert.equal(a, true);
  assert.equal(b, false);
  assert.equal(c, true);
  assert.equal(rows.length, 2);
});

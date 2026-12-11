#!/usr/bin/env node
// scale-line, 2026-12-10. Where a serve's state bytes go, read-only (sqlite as immutable snapshots).
// Usage: node disk.mjs <statedir>  → JSON: R2 by class (live packs, garbage packs, other packs,
// tmp/, search/, assets) from miniflare's object table vs the blob files on disk (wrangler's
// overhead); the engine's pack cache split into live, garbage-listed and unknown packs; engine
// tmp/ and staging/; DO sqlite.
import { execFileSync } from "node:child_process";
import { readdirSync, statSync, existsSync, mkdtempSync, copyFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, basename } from "node:path";

const state = process.argv[2];
const GB = (b) => +(b / 1e9).toFixed(3);
function walk(dir, f) { if (!existsSync(dir)) return; for (const e of readdirSync(dir, { withFileTypes: true })) { const p = join(dir, e.name); e.isDirectory() ? walk(p, f) : f(p, statSync(p).size); } }
function du(dir) { let n = 0; walk(dir, (_, s) => (n += s)); return n; }
function sql(dir, q) {
  if (!existsSync(dir)) return [];
  const f = readdirSync(dir).find((n) => n.endsWith(".sqlite") && n !== "metadata.sqlite");
  if (!f) return [];
  // A copy of the database and its WAL (an immutable open would skip rows still in the WAL).
  const t = mkdtempSync(join(tmpdir(), "disk-"));
  for (const ext of ["", "-wal"]) if (existsSync(join(dir, f + ext))) copyFileSync(join(dir, f + ext), join(t, "db.sqlite" + ext));
  let out;
  try { out = execFileSync("sqlite3", ["-separator", "\t", join(t, "db.sqlite"), q], { encoding: "utf8", maxBuffer: 1 << 28 }).trim(); } finally { rmSync(t, { recursive: true, force: true }); }
  return out ? out.split("\n").map((l) => l.split("\t")) : [];
}
const repoDir = join(state, "wrangler/v3/do/githost-gateway-Repo");
const live = new Set(sql(repoDir, "select key from packs").map((r) => r[0]));
const garbage = new Set(sql(repoDir, "select key from pack_garbage").map((r) => r[0]));
const objs = sql(join(state, "wrangler/v3/r2/miniflare-R2BucketObject"), "select key, size from _mf_objects");
const r2 = { livePacks: 0, garbagePacks: 0, otherPacks: 0, tmp: 0, search: 0, other: 0 };
for (const [key, size] of objs) {
  const k = key.replace(/^packs\//, "");
  const n = +size;
  if (key.startsWith("packs/")) r2[live.has(k) ? "livePacks" : garbage.has(k) ? "garbagePacks" : "otherPacks"] += n;
  else if (key.startsWith("tmp/")) r2.tmp += n;
  else if (key.startsWith("search/")) r2.search += n;
  else r2.other += n;
}
const r2Listed = objs.reduce((a, [, s]) => a + +s, 0);
const r2Disk = du(join(state, "wrangler/v3/r2"));
const eng = { livePacks: 0, garbagePacks: 0, unmarkedPacks: 0, idx: 0, tmp: 0, staging: 0, cache: 0, other: 0 };
// keys/<key with / as _> holds the cached pack's checksum name (main.rs `marker`).
const engDir = join(state, "engine");
const byName = new Map(); // checksum -> class
for (const repo of existsSync(engDir) ? readdirSync(engDir) : []) {
  const kd = join(engDir, repo, "keys");
  if (!existsSync(kd)) continue;
  for (const m of readdirSync(kd)) {
    const key = m.replace("_", "/");
    const name = execFileSync("cat", [join(kd, m)], { encoding: "utf8" }).trim();
    byName.set(name, live.has(key) ? "livePacks" : garbage.has(key) ? "garbagePacks" : "unmarkedPacks");
  }
}
walk(engDir, (abs, sz) => {
  const p = abs.slice(engDir.length);
  if (/^\/tmp\//.test(p)) eng.tmp += sz;
  else if (/\/staging\//.test(p)) eng.staging += sz;
  else if (/\/cache\//.test(p)) eng.cache += sz;
  else if (p.endsWith(".pack")) eng[byName.get(basename(p, ".pack").replace(/^pack-/, "")) ?? "unmarkedPacks"] += sz;
  else if (p.endsWith(".idx") || p.endsWith(".rev")) eng.idx += sz;
  else eng.other += sz;
});
const out = {
  at: new Date().toISOString(),
  totalGB: GB(du(state)),
  livePackRows: live.size, garbageRows: garbage.size,
  r2GB: Object.fromEntries(Object.entries(r2).map(([k, v]) => [k, GB(v)])),
  r2ListedGB: GB(r2Listed), r2OnDiskGB: GB(r2Disk), r2OverheadGB: GB(r2Disk - r2Listed),
  engineGB: Object.fromEntries(Object.entries(eng).map(([k, v]) => [k, GB(v)])),
  doGB: GB(du(join(state, "wrangler/v3/do"))),
};
console.log(JSON.stringify(out));

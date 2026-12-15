#!/usr/bin/env node
// dogfood-storage.ts report ROOT | purge-leaks ROOT [--apply] [--min-age-hours N]
//
// The dogfood's storage, read and cleaned with the dogfood stopped. It opens ROOT's own state
// (ROOT/state/wrangler/v3, where scripts/serve.ts keeps Miniflare's) with ROOT/release's Miniflare,
// so R2 is changed only through Miniflare's own binding and its records stay consistent.
//   report       Bytes in the packs bucket by prefix (packs/, tmp/, the rest), multipart uploads
//                never completed and their parts, the local trace store, and each on disk.
//   purge-leaks  What has leaked, listed: every tmp/ object older than --min-age-hours (default 1;
//                in production an R2 lifecycle rule expires tmp/ after a day, locally nothing does),
//                every multipart upload still in progress (none is, with the dogfood stopped), and
//                Miniflare's local trace store (holds no githost data). With --apply, it deletes the
//                objects, aborts the uploads through the binding (which frees their parts) and
//                removes the trace store, then reports again. Nothing under packs/ is touched.
// It refuses while anything answers on the dogfood's port: two Miniflares on one state corrupt it.
// selfhost-lead, 2026-12-15. For agent-programs to run on the owner's machine; nothing here
// prints a credential.
import { existsSync, readdirSync, readFileSync, rmSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";

const BUCKET = "githost-packs";
const [cmd, root, ...rest] = process.argv.slice(2);
if ((cmd !== "report" && cmd !== "purge-leaks") || root === undefined) {
  console.error("usage: dogfood-storage.ts report ROOT | purge-leaks ROOT [--apply] [--min-age-hours N]");
  process.exit(2);
}
const apply = rest.includes("--apply");
const ageAt = rest.indexOf("--min-age-hours");
const minAgeHours = ageAt >= 0 ? Number(rest[ageAt + 1]) : 1;
if (!Number.isFinite(minAgeHours) || minAgeHours < 0) throw new Error("--min-age-hours: a number of hours");

const persist = join(root, "state", "wrangler", "v3");
const release = join(root, "release");
for (const p of [persist, join(release, "package.json")])
  if (!existsSync(p)) throw new Error(`no ${p}: is ${root} the dogfood's ROOT?`);

// Stopped: nothing answers on its port (dogfood.env's PORT, 7800 by default).
const port = /^PORT=(\d+)/m.exec(readFileSync(join(root, "dogfood.env"), "utf8"))?.[1] ?? "7800";
const serving = await fetch(`http://127.0.0.1:${port}/healthz`, { signal: AbortSignal.timeout(2_000) }).then(
  () => true,
  () => false,
);
if (serving) {
  console.error(`dogfood-storage: something answers on 127.0.0.1:${port}. Stop the dogfood first (dogfood.sh service stop).`);
  process.exit(1);
}

const mb = (n: number) => `${(n / 1e6).toFixed(1)} MB`;
const du = (p: string): number => {
  if (!existsSync(p)) return 0;
  const st = statSync(p);
  if (!st.isDirectory()) return st.size;
  return readdirSync(p).reduce((a, n) => a + du(join(p, n)), 0);
};

/** Miniflare's R2 records for the bucket: the SQLite files that hold its multipart tables (beside
 * them, metadata.sqlite is Miniflare's own bookkeeping). */
function r2Databases(): string[] {
  const dir = join(persist, "r2", "miniflare-R2BucketObject");
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((n) => n.endsWith(".sqlite"))
    .map((n) => join(dir, n))
    .filter((f) => {
      const db = new DatabaseSync(f, { readOnly: true });
      try {
        return db.prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = '_mf_multipart_uploads'").get() !== undefined;
      } finally {
        db.close();
      }
    });
}
interface Pending {
  key: string;
  uploadId: string;
  parts: number;
  bytes: number;
}
function multipart(): { pending: Pending[]; orphanParts: number; orphanBytes: number } {
  const pending: Pending[] = [];
  let orphanParts = 0;
  let orphanBytes = 0;
  for (const f of r2Databases()) {
    const db = new DatabaseSync(f, { readOnly: true });
    try {
      for (const r of db
        .prepare(
          "SELECT u.key AS key, u.upload_id AS uploadId, count(p.part_number) AS parts, coalesce(sum(p.size), 0) AS bytes FROM _mf_multipart_uploads u LEFT JOIN _mf_multipart_parts p ON p.upload_id = u.upload_id AND p.object_key IS NULL WHERE u.state = 0 GROUP BY u.upload_id",
        )
        .all() as unknown as Pending[])
        pending.push(r);
      // Parts no object and no open upload holds (an upload aborted or completed without them).
      const o = db
        .prepare(
          "SELECT count(*) AS n, coalesce(sum(p.size), 0) AS bytes FROM _mf_multipart_parts p JOIN _mf_multipart_uploads u ON u.upload_id = p.upload_id WHERE p.object_key IS NULL AND u.state <> 0",
        )
        .get() as { n: number; bytes: number };
      orphanParts += o.n;
      orphanBytes += o.bytes;
    } finally {
      db.close();
    }
  }
  return { pending, orphanParts, orphanBytes };
}

// ROOT/release's Miniflare, the version the dogfood runs.
const { Miniflare } = createRequire(join(release, "apps", "gateway", "package.json"))("miniflare") as typeof import("miniflare");

async function withBucket<T>(f: (b: import("miniflare").ReplaceWorkersTypes<R2Bucket>) => Promise<T>): Promise<T> {
  // As scripts/workers.ts gives serve's Workers to Miniflare: the bucket bound by its name.
  const mf = new Miniflare({
    workers: [
      {
        config: {
          name: "dogfood-storage",
          compatibilityDate: "2026-12-01",
          env: { packs: { type: "r2", name: BUCKET } },
          manifest: {
            mainModule: "index.js",
            modules: {
              "index.js": { type: "esm", contents: "export default { fetch() { return new Response(null, { status: 404 }); } };" },
            },
          },
        },
      },
    ],
    resourcePersistencePath: persist,
    enableDevRegistry: false,
    cf: false,
  });
  try {
    return await f(await mf.getR2Bucket("packs"));
  } finally {
    await mf.dispose();
  }
}

interface Obj {
  key: string;
  size: number;
  uploaded: Date;
}
async function listAll(b: import("miniflare").ReplaceWorkersTypes<R2Bucket>): Promise<Obj[]> {
  const out: Obj[] = [];
  let cursor: string | undefined;
  for (;;) {
    const page = await b.list({ limit: 1000, ...(cursor !== undefined ? { cursor } : {}) });
    for (const o of page.objects) out.push({ key: o.key, size: o.size, uploaded: o.uploaded });
    if (!page.truncated) return out;
    cursor = page.cursor;
  }
}

async function report(): Promise<void> {
  const objects = await withBucket(listAll);
  const by = new Map<string, { n: number; bytes: number }>();
  for (const o of objects) {
    const prefix = o.key.startsWith("packs/") ? "packs/" : o.key.startsWith("tmp/") ? "tmp/" : "other";
    const t = by.get(prefix) ?? { n: 0, bytes: 0 };
    t.n++;
    t.bytes += o.size;
    by.set(prefix, t);
  }
  const m = multipart();
  console.log(`R2 bucket ${BUCKET}:`);
  for (const p of ["packs/", "tmp/", "other"]) {
    const t = by.get(p) ?? { n: 0, bytes: 0 };
    console.log(`  ${p.padEnd(7)} ${String(t.n).padStart(6)} objects  ${mb(t.bytes)}`);
  }
  console.log(`  uploads in progress: ${m.pending.length}, ${m.pending.reduce((a, p) => a + p.parts, 0)} parts, ${mb(m.pending.reduce((a, p) => a + p.bytes, 0))}`);
  console.log(`  parts held by no upload or object: ${m.orphanParts}, ${mb(m.orphanBytes)}`);
  console.log(`On disk: r2 ${mb(du(join(persist, "r2")))}, trace store ${mb(du(join(persist, "observability")))}, all of state ${mb(du(join(root, "state")))}`);
}

async function purge(): Promise<void> {
  const cutoff = Date.now() - minAgeHours * 3_600_000;
  const m = multipart();
  await withBucket(async (b) => {
    const tmp = (await listAll(b)).filter((o) => o.key.startsWith("tmp/") && o.uploaded.getTime() < cutoff);
    console.log(`tmp/ objects older than ${minAgeHours} h: ${tmp.length}, ${mb(tmp.reduce((a, o) => a + o.size, 0))}`);
    for (const o of tmp) console.log(`  ${o.uploaded.toISOString()}  ${mb(o.size).padStart(10)}  ${o.key}`);
    console.log(`uploads in progress: ${m.pending.length}, ${mb(m.pending.reduce((a, p) => a + p.bytes, 0))}`);
    for (const p of m.pending) console.log(`  ${String(p.parts).padStart(4)} parts  ${mb(p.bytes).padStart(10)}  ${p.key}`);
    const trace = join(persist, "observability");
    console.log(`trace store: ${mb(du(trace))}${existsSync(trace) ? ` (${trace})` : ", none"}`);
    if (!apply) {
      console.log("Nothing deleted. Run again with --apply to delete exactly the above.");
      return;
    }
    for (let i = 0; i < tmp.length; i += 1000) await b.delete(tmp.slice(i, i + 1000).map((o) => o.key));
    for (const p of m.pending) await b.resumeMultipartUpload(p.key, p.uploadId).abort();
    rmSync(trace, { recursive: true, force: true });
    console.log(`Deleted ${tmp.length} tmp/ objects, aborted ${m.pending.length} uploads, removed the trace store.`);
  });
  if (apply) {
    console.log("After:");
    await report();
  }
}

await (cmd === "report" ? report() : purge());

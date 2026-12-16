// Put a whole githost backup (`pnpm backup backup <dir>`) into the backup bucket, in the layout
// projects/selfhost/notebooks/restore-plan.md gives ("The bucket's layout"), and add it to the
// instance's index.json, which a deploy reads to check that a verified backup of the live version
// exists.
//
//   R2_ENV=~/.config/githost/githost.ai/backup-r2.env GITHOST_CLONE=../githost \
//     node backup-to-r2.ts <backup dir> <host> <40-hex sha the instance ran when it was taken>
//
// - Every repository the backup lists as done is verified first (backup.ts's verifyExport from the
//   githost clone). A backup that doesn't verify isn't uploaded.
// - Packs (an export's objects/packs/) go to `<host>/packs/<owner>/<name>/…` once: one already there at the same size is skipped,
//   since a pack never changes once written.
// - Everything else goes to `<host>/backups/<UTC stamp>-<sha12>/…`, with verify.json beside it.
// - The index entry is written last, so an entry means every object is in the bucket.
// - Run with NODE_USE_ENV_PROXY=1 inside the sandbox.
// The bucket's credentials come from the file R2_ENV names, never argv; nothing is printed of them.
import { createHash, createHmac } from "node:crypto";
import { createReadStream, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";
import { Readable } from "node:stream";
import { pathToFileURL } from "node:url";

const [dirArg, host, sha] = process.argv.slice(2);
if (dirArg === undefined || host === undefined || !/^[0-9a-f]{40}$/.test(sha ?? ""))
  throw new Error("usage: node backup-to-r2.ts <backup dir> <host> <40-hex sha>");
const dir = resolve(dirArg);
const envFile = process.env.R2_ENV;
const clone = process.env.GITHOST_CLONE;
if (envFile === undefined || clone === undefined) throw new Error("set R2_ENV and GITHOST_CLONE");
process.loadEnvFile(envFile);
const keyId = process.env.R2_BACKUP_ACCESS_KEY_ID ?? "";
const secret = process.env.R2_BACKUP_SECRET_ACCESS_KEY ?? "";
const endpoint = (process.env.R2_BACKUP_ENDPOINT ?? "").replace(/\/$/, "");
const bucket = process.env.R2_BACKUP_BUCKET ?? "";
if (keyId === "" || secret === "" || endpoint === "" || bucket === "")
  throw new Error(`${envFile} lacks an R2_BACKUP_* value`);

const { verifyExport } = (await import(
  pathToFileURL(resolve(clone, "scripts/backup.ts")).href
)) as { verifyExport: (dir: string) => Promise<string[]> };

// --- S3 signature version 4, as R2 takes it (region "auto"), with the payload unsigned so a pack
// streams from disk rather than being read whole.
const hmac = (k: Buffer | string, s: string): Buffer => createHmac("sha256", k).update(s).digest();
const enc = (k: string): string =>
  k.split("/").map((s) => encodeURIComponent(s).replace(/[!'()*]/g, (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase())).join("/");

async function s3(
  method: "GET" | "HEAD" | "PUT",
  key: string,
  body?: { stream: () => Readable; size: number; type?: string },
): Promise<Response> {
  const url = new URL(`${endpoint}/${bucket}/${enc(key)}`);
  const now = new Date().toISOString().replace(/[-:]|\.\d{3}/g, "");
  const day = now.slice(0, 8);
  const headers: Record<string, string> = {
    host: url.host,
    "x-amz-content-sha256": "UNSIGNED-PAYLOAD",
    "x-amz-date": now,
  };
  if (body !== undefined) {
    headers["content-length"] = String(body.size);
    if (body.type !== undefined) headers["content-type"] = body.type;
  }
  const names = Object.keys(headers).sort();
  const canonical = [
    method,
    url.pathname,
    "",
    names.map((n) => `${n}:${headers[n]}\n`).join(""),
    names.join(";"),
    "UNSIGNED-PAYLOAD",
  ].join("\n");
  const scope = `${day}/auto/s3/aws4_request`;
  const toSign = ["AWS4-HMAC-SHA256", now, scope, createHash("sha256").update(canonical).digest("hex")].join("\n");
  const signing = hmac(hmac(hmac(hmac(`AWS4${secret}`, day), "auto"), "s3"), "aws4_request");
  const signature = createHmac("sha256", signing).update(toSign).digest("hex");
  const { host: _host, ...sent } = headers;
  for (let attempt = 1; ; attempt++) {
    try {
      const r = await fetch(url, {
        method,
        headers: {
          ...sent,
          authorization: `AWS4-HMAC-SHA256 Credential=${keyId}/${scope}, SignedHeaders=${names.join(";")}, Signature=${signature}`,
        },
        ...(body !== undefined
          ? { body: Readable.toWeb(body.stream()) as ReadableStream, duplex: "half" }
          : {}),
        signal: AbortSignal.timeout(60_000 + Math.ceil((body?.size ?? 0) / 65536) * 1000),
      } as RequestInit);
      if (r.status >= 500 && attempt < 5) throw new Error(`${method} ${key} → ${r.status}`);
      return r;
    } catch (e) {
      if (attempt >= 5) throw e;
      await new Promise((d) => setTimeout(d, 1000 * 2 ** attempt));
    }
  }
}

const put = async (key: string, file: string): Promise<void> => {
  const size = statSync(file).size;
  const r = await s3("PUT", key, { stream: () => createReadStream(file), size });
  if (r.status !== 200) throw new Error(`PUT ${key} → ${r.status} ${(await r.text()).slice(0, 200)}`);
};
const putJson = async (key: string, value: unknown): Promise<void> => {
  const bytes = Buffer.from(JSON.stringify(value, null, 2) + "\n");
  const r = await s3("PUT", key, { stream: () => Readable.from([bytes]), size: bytes.length, type: "application/json" });
  if (r.status !== 200) throw new Error(`PUT ${key} → ${r.status} ${(await r.text()).slice(0, 200)}`);
};

function* files(root: string): Generator<string> {
  for (const e of readdirSync(root, { withFileTypes: true })) {
    const p = join(root, e.name);
    if (e.isDirectory()) yield* files(p);
    else if (e.isFile()) yield p;
  }
}

// --- What the backup holds, verified.
const t0 = Date.now();
const backup = JSON.parse(readFileSync(join(dir, "backup.json"), "utf8")) as {
  at: string;
  done: string[];
  failed: unknown[];
};
const problems: Record<string, string[]> = {};
for (const name of backup.done) {
  const p = await verifyExport(join(dir, ...name.split("/")));
  if (p.length > 0) problems[name] = p;
}
if (Object.keys(problems).length > 0) {
  console.error(JSON.stringify(problems, null, 2));
  throw new Error(`${Object.keys(problems).length} repositories don't verify; nothing uploaded`);
}
console.log(`verified ${backup.done.length} repositories in ${((Date.now() - t0) / 1000).toFixed(0)} s`);

// --- Upload: packs once, the rest under this backup's own prefix.
const stamp = backup.at.replace(/[-:]|\.\d{3}/g, "");
const prefix = `backups/${stamp}-${sha!.slice(0, 12)}`;
let packsNew = 0, packsHeld = 0, others = 0, bytes = 0;
const repoOf = (rel: string): string | undefined =>
  backup.done.find((n) => rel.startsWith(n + "/objects/packs/"));
const one = async (file: string): Promise<void> => {
  const rel = relative(dir, file).split(sep).join("/");
  const repo = repoOf(rel);
  const size = statSync(file).size;
  if (repo !== undefined) {
    const key = `${host}/packs/${repo}/${rel.slice(repo.length + "/objects/packs/".length)}`;
    const head = await s3("HEAD", key);
    if (head.status === 200 && Number(head.headers.get("content-length")) === size) {
      packsHeld++;
      return;
    }
    await put(key, file);
    packsNew++;
  } else {
    await put(`${host}/${prefix}/${rel}`, file);
    others++;
  }
  bytes += size;
};
// Eight at a time: a backup is thousands of small table files and a few large packs.
const queue = [...files(dir)];
await Promise.all(
  Array.from({ length: 8 }, async () => {
    for (let f = queue.shift(); f !== undefined; f = queue.shift()) await one(f);
  }),
);
await putJson(`${host}/${prefix}/verify.json`, { at: new Date().toISOString(), repositories: backup.done.length, problems: {} });

// --- The index entry, last.
const got = await s3("GET", `${host}/index.json`);
const index =
  got.status === 200
    ? ((await got.json()) as { backups: unknown[] })
    : got.status === 404
      ? (await got.arrayBuffer(), { backups: [] })
      : (() => {
          throw new Error(`GET index.json → ${got.status}`);
        })();
// Uploading the same backup again replaces its entry rather than adding a second.
index.backups = index.backups.filter((b) => (b as { dir?: string }).dir !== prefix);
index.backups.unshift({
  at: backup.at,
  sha,
  dir: prefix,
  verified: true,
  repositories: backup.done.length,
  failed: backup.failed.length,
});
await putJson(`${host}/index.json`, index);
console.log(
  `${host}/${prefix}: ${packsNew} packs uploaded, ${packsHeld} already held, ${others} other files, ` +
    `${(bytes / 2 ** 20).toFixed(0)} MiB sent, ${((Date.now() - t0) / 1000).toFixed(0)} s; failed ${backup.failed.length}`,
);

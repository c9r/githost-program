// Put a whole githost backup (`pnpm backup backup <dir>`) into the backup bucket, in the layout
// projects/selfhost/notebooks/restore-plan.md gives ("The bucket's layout"), and add it to the
// instance's index.json, which a deploy reads to check that a recent verified backup exists.
//
//   R2_ENV=~/.config/githost/githost.ai/backup-r2.env GITHOST_CLONE=../githost NODE_USE_ENV_PROXY=1 \
//     node backup-to-r2.ts <backup dir> <host> <40-hex sha the instance ran when it was taken>
//
// - Every repository the backup lists as done is verified first (backup.ts's verifyExport from the
//   githost clone). A backup that doesn't verify isn't uploaded.
// - Packs (an export's objects/packs/) go to `<host>/packs/<week>/<owner>/<name>/…` once a week: one already there
//   at the same size is skipped, since a pack never changes once written.
// - Everything else goes to `<host>/backups/<UTC stamp>-<sha12>/…`, with verify.json, and files.json,
//   which lists every file and where it is in the bucket, so backup-from-r2.ts needs no listing.
// - The index entry is written last, so an entry means every object is in the bucket. Uploading the
//   same backup again replaces its entry.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";
import { bucket, pool } from "./r2.ts";

const [dirArg, host, sha] = process.argv.slice(2);
if (dirArg === undefined || host === undefined || sha === undefined || !/^[0-9a-f]{40}$/.test(sha))
  throw new Error("usage: node backup-to-r2.ts <backup dir> <host> <40-hex sha>");
const dir = resolve(dirArg);
const envFile = process.env.R2_ENV;
const clone = process.env.GITHOST_CLONE;
if (envFile === undefined || clone === undefined) throw new Error("set R2_ENV and GITHOST_CLONE");
const b = bucket(envFile);
const { verifyExport } = (await import(pathToFileURL(resolve(clone, "scripts/backup.ts")).href)) as {
  verifyExport: (dir: string) => Promise<string[]>;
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
const backup = JSON.parse(readFileSync(join(dir, "backup.json"), "utf8")) as { at: string; done: string[]; failed: unknown[] };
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
const prefix = `backups/${stamp}-${sha.slice(0, 12)}`;
// Packs go in the week (its Monday, UTC) of the backup, as githost's backup-upload.ts does, so
// retention can go by age alone: backups/ N days, packs/ N + 7 (restore-plan.md).
const t = new Date(backup.at);
const week = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate() - ((t.getUTCDay() + 6) % 7))).toISOString().slice(0, 10);
const repoOf = (rel: string): string | undefined => backup.done.find((n) => rel.startsWith(n + "/objects/packs/"));
const listed: { path: string; key: string; size: number }[] = [];
let packsNew = 0,
  packsHeld = 0,
  others = 0,
  sent = 0;
await pool([...files(dir)], 8, async (file) => {
  const rel = relative(dir, file).split(sep).join("/");
  const repo = repoOf(rel);
  const size = statSync(file).size;
  if (repo !== undefined) {
    const key = `${host}/packs/${week}/${repo}/${rel.slice(repo.length + "/objects/packs/".length)}`;
    listed.push({ path: rel, key, size });
    if ((await b.head(key)) === size) {
      packsHeld++;
      return;
    }
    await b.put(key, file);
    packsNew++;
  } else {
    const key = `${host}/${prefix}/${rel}`;
    listed.push({ path: rel, key, size });
    // Already sent by an earlier run of this backup: the bucket locks it against overwriting.
    if ((await b.head(key)) === size) return;
    await b.put(key, file);
    others++;
  }
  sent += size;
});
listed.sort((x, y) => x.path.localeCompare(y.path));
if ((await b.head(`${host}/${prefix}/files.json`)) === null) await b.putJson(`${host}/${prefix}/files.json`, { sha, at: backup.at, files: listed });
if ((await b.head(`${host}/${prefix}/verify.json`)) === null) await b.putJson(`${host}/${prefix}/verify.json`, { at: new Date().toISOString(), repositories: backup.done.length, problems: {} });

// --- The index entry, last.
const index = (await b.getJson<{ backups: { dir?: string }[] }>(`${host}/index.json`)) ?? { backups: [] };
index.backups = index.backups.filter((e) => e.dir !== prefix);
index.backups.unshift({ at: backup.at, sha, dir: prefix, verified: true, repositories: backup.done.length, failed: backup.failed.length } as { dir: string });
await b.putJson(`${host}/index.json`, index);
console.log(
  `${host}/${prefix}: ${packsNew} packs uploaded, ${packsHeld} already held, ${others} other files, ` +
    `${(sent / 2 ** 20).toFixed(0)} MiB sent, ${((Date.now() - t0) / 1000).toFixed(0)} s; failed ${backup.failed.length}`,
);

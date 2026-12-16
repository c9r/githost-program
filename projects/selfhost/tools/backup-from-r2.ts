// Bring a backup back out of the backup bucket into a folder `pnpm backup restore-all` takes: the
// way back after a bad deploy or a lost instance (restore-plan.md, "The way back").
//
//   R2_ENV=~/.config/githost/githost.ai/backup-r2.env GITHOST_CLONE=../githost NODE_USE_ENV_PROXY=1 \
//     node backup-from-r2.ts <host> <folder> [backup dir in the bucket, default the newest verified]
//
// It prints the backup's SHA: deploy that SHA before restoring, because an export restores only on
// the version that wrote it. Every repository is verified after the download (backup.ts's
// verifyExport, from the githost clone, checked out at that SHA or later).
import { existsSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { bucket, pool } from "./r2.ts";

const [host, out, chosen] = process.argv.slice(2);
if (host === undefined || out === undefined) throw new Error("usage: node backup-from-r2.ts <host> <folder> [backups/<stamp>-<sha12>]");
const envFile = process.env.R2_ENV;
const clone = process.env.GITHOST_CLONE;
if (envFile === undefined || clone === undefined) throw new Error("set R2_ENV and GITHOST_CLONE");
const b = bucket(envFile);
const { verifyExport } = (await import(pathToFileURL(resolve(clone, "scripts/backup.ts")).href)) as {
  verifyExport: (dir: string) => Promise<string[]>;
};

type Entry = { at: string; sha: string; dir: string; verified: boolean; repositories: number; failed: number };
const index = await b.getJson<{ backups: Entry[] }>(`${host}/index.json`);
if (index === null) throw new Error(`${host}/index.json: no backups`);
const entry = chosen === undefined ? index.backups.find((e) => e.verified && e.failed === 0) : index.backups.find((e) => e.dir === chosen);
if (entry === undefined) throw new Error(chosen === undefined ? "no verified backup without failures" : `${chosen} isn't in the index`);
const hours = (Date.now() - Date.parse(entry.at)) / 3_600_000;
console.log(`backup ${entry.dir}: taken ${entry.at} (${hours.toFixed(1)} h ago) on githost ${entry.sha}, ${entry.repositories} repositories`);

const t0 = Date.now();
const list = await b.getJson<{ files: { path: string; key: string; size: number }[] }>(`${host}/${entry.dir}/files.json`);
if (list === null) throw new Error(`${host}/${entry.dir}/files.json is missing: this backup predates the file list`);
const dir = resolve(out);
let got = 0,
  had = 0,
  bytes = 0;
await pool(list.files, 8, async (f) => {
  const file = join(dir, ...f.path.split("/"));
  // A folder that already holds part of it (an interrupted download) keeps what's whole.
  if (existsSync(file) && statSync(file).size === f.size) {
    had++;
    return;
  }
  bytes += await b.download(f.key, file, f.size);
  got++;
});
console.log(`downloaded ${got} files (${(bytes / 2 ** 20).toFixed(0)} MiB), ${had} already here, in ${((Date.now() - t0) / 1000).toFixed(0)} s`);

const repos = [...new Set(list.files.map((f) => /^(.+?\/.+?)\/contents\.json$/.exec(f.path)?.[1]).filter((n): n is string => n !== undefined))];
const bad: string[] = [];
for (const r of repos) {
  const p = await verifyExport(join(dir, ...r.split("/")));
  if (p.length > 0) bad.push(`${r}: ${p.join("; ")}`);
}
if (bad.length > 0) throw new Error(`${bad.length} repositories don't verify:\n${bad.join("\n")}`);
console.log(`verified ${repos.length} repositories. Next: deploy githost ${entry.sha}, then pnpm backup restore-all ${dir}`);

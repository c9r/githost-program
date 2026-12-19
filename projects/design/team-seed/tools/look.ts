#!/usr/bin/env node
// Pictures of githost's pages with a seeded team in them, made on a GitHub machine, nothing built here.
//
//   node $CARGO_HOME/../look.ts /agents /agents/harbor/lead '/harbor/host/pull/{pull:listing}'
//
// Run it in your githost clone. It starts main as it is on :7711 with scripts/demo-team.ts's team (mara's org
// harbor, with a bad day in it), signs in as mara, opens each path at 1440 and 390 in light and dark, and puts the
// pictures in $TMPDIR/look/<when>/. Read them; a line that says ok says only that the page loaded and fits.
//
// --mine            your HEAD instead of main (commit first; the branch and the log are public)
// --ref <commit>    a commit of yours that isn't checked out
// --as harbor/lead  signed in as that agent; --as nobody for signed out
// --walk <file.ts>  with --mine: your own clicks and checks, after the paths (scripts/look.ts says how)
// --widths, --themes  fewer views: --widths 390 --themes dark
//
// It goes through away.ts, so it waits in the same line; put all your pages in one run. Asked again for the same
// commit and paths, it follows the run already going. Source: projects/design/team-seed/tools/look.ts.
import { spawn, spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const REPO = "githostai/githost";
const GITHOST = "http://127.0.0.1:7711/git/githost.git";
const args = process.argv.slice(2);
const mine = args.includes("--mine");
const refAt = args.indexOf("--ref");
const given = refAt < 0 ? undefined : args[refAt + 1];
const pass = args.filter((a, i) => a !== "--mine" && (refAt < 0 || (i !== refAt && i !== refAt + 1)));
if (pass.length === 0) {
  console.error("usage: node look.ts [--mine] [--as who] [--walk file.ts] <path>...");
  process.exit(1);
}
const sh = (cmd: string, a: readonly string[]): string => {
  const r = spawnSync(cmd, a, { encoding: "utf8", maxBuffer: 1 << 29, timeout: 300_000 });
  if (r.status !== 0) {
    console.error(`look: ${cmd} ${a[0] ?? ""} failed:\n${r.stderr}`);
    process.exit(1);
  }
  return r.stdout.trim();
};
let ref = given ?? "HEAD";
if (!mine && given === undefined) {
  sh("git", ["fetch", "-q", GITHOST, "+refs/heads/main:refs/look/main"]);
  ref = "refs/look/main";
}
// By commit, so away.ts doesn't take it for a newer run of the branch you're on.
const sha = sh("git", ["rev-parse", `${ref}^{commit}`]);
const quoted = pass.map((a) => `'${a.replaceAll("'", `'\\''`)}'`).join(" ");
console.log(`look: ${sha.slice(0, 10)} ${mine || given !== undefined ? "(yours)" : "(main)"}`);

const away = join(dirname(fileURLToPath(import.meta.url)), "away.ts");
const child = spawn(process.execPath, [away, "--ref", sha, "--", `node scripts/look.ts ${quoted}`], {
  stdio: ["ignore", "pipe", "inherit"],
});
for (const s of ["SIGINT", "SIGTERM"] as const) process.on(s, () => child.kill(s));
let said = "";
child.stdout.on("data", (d: Buffer) => {
  said += d.toString();
  process.stdout.write(d);
});
const code = await new Promise<number | null>((done) => child.on("close", done));
const id = /actions\/runs\/(\d+)/.exec(said)?.[1];
if (id === undefined) process.exit(code ?? 1);

const job = sh("gh", ["api", `repos/${REPO}/actions/runs/${id}/jobs`, "--jq", ".jobs[0].id"]);
const log = sh("gh", ["api", "--allow-escape-sequences", `repos/${REPO}/actions/jobs/${job}/logs`]);
const dir = join(tmpdir(), "look", `${sha.slice(0, 10)}-${id}`);
mkdirSync(dir, { recursive: true });
const pictures = new Map<string, string[]>();
const words: string[] = [];
for (const raw of log.split("\n")) {
  const l = raw.replace(/^\uFEFF?\d{4}-\S+Z /, "");
  const m = /^LOOK ([\w.-]+\.webp) (\S+)\s*$/.exec(l);
  if (m === null) words.push(l);
  else pictures.set(m[1] ?? "", [...(pictures.get(m[1] ?? "") ?? []), m[2] ?? ""]);
}
for (const [file, parts] of pictures) writeFileSync(join(dir, file), Buffer.from(parts.join(""), "base64"));
writeFileSync(join(dir, "log.txt"), words.join("\n"));
console.log(words.filter((l) => /^(ok {2}|FAIL|seed-team|look:)/.test(l)).join("\n"));
console.log(`look: ${String(pictures.size)} pictures in ${dir} (log.txt beside them)`);
process.exit(code ?? 1);

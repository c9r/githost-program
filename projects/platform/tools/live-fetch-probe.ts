#!/usr/bin/env node
// The bar, measured live: does a clone or fetch on githost.ai start streaming within seconds?
//
//   node live-fetch-probe.ts [--host https://githost.ai] [--behind 20] [--timeout 900] [owner/name ...]
//
// For each repository (default githost/githost and githost/program), with the git that's here and its
// own credentials (nothing is printed but timings):
// - clone: `git clone --no-checkout` of the default branch, as an agent's first clone is;
// - fetch: a repository holding the default branch `--behind` commits back fetches it from the host,
//   so the host negotiates haves and sends the rest (an agent's everyday fetch).
// Each is timed to its first answer from the server (git's first `remote:` or progress line), to the
// pack's first byte (git's first "Receiving objects"), and to the end, with git's exit status and the
// bytes it says it received. The first run after a deploy is the cold engine's; run it then.
//
// Prints one Markdown table row per operation as it ends, ready to paste into notebooks/fetch-bar.md.
// plat-fetch, 2026-12-16.
import { spawn, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const args = process.argv.slice(2);
function opt(name: string, fallback: string): string {
  const i = args.indexOf(name);
  if (i === -1) return fallback;
  const v = args[i + 1];
  if (v === undefined) throw new Error(`${name} needs a value`);
  args.splice(i, 2);
  return v;
}
const host = opt("--host", "https://githost.ai").replace(/\/$/, "");
const behind = Number(opt("--behind", "20"));
const timeoutS = Number(opt("--timeout", "900"));
const repos = args.length > 0 ? args : ["githost/githost", "githost/program"];

interface Timing {
  readonly op: string;
  readonly repo: string;
  /** Seconds to the server's first line, to the pack's first byte, and to the end; undefined if never. */
  readonly firstLine: number | undefined;
  readonly firstPack: number | undefined;
  readonly total: number;
  readonly exit: string;
  readonly received: string;
  /** Which way githost served each upload-pack answer (x-githost-path: stream or engine), in order. */
  readonly path: string;
  /** The engine's own account of an engine-built pack (`remote: githost engine …`), if it gave one. */
  readonly engine: string;
}

const root = mkdtempSync(join(process.env.TMPDIR ?? tmpdir(), "fetch-probe-"));

/** Run git with progress on, timing what it says on stderr. */
function timed(op: string, repo: string, cwd: string, gitArgs: string[]): Promise<Timing> {
  return new Promise((resolve) => {
    const start = performance.now();
    const at = (): number => Math.round(performance.now() - start) / 1000;
    let firstLine: number | undefined;
    let firstPack: number | undefined;
    let received = "";
    let tail = "";
    const paths: string[] = [];
    let engine = "";
    const child = spawn("git", gitArgs, {
      cwd,
      env: {
        ...process.env,
        GIT_TERMINAL_PROMPT: "0",
        LC_ALL: "C",
        GIT_PROGRESS_DELAY: "0",
        // For x-githost-path only: headers, never bodies (the credential is redacted by git).
        GIT_TRACE_CURL: "1",
        GIT_TRACE_CURL_NO_DATA: "1",
      },
      stdio: ["ignore", "ignore", "pipe"],
      // Its own process group, so a timeout kills git's helpers too (git-remote-https, index-pack), which
      // would otherwise hold stderr open and keep the run from ending.
      detached: true,
    });
    let timedOut = false;
    const killer = setTimeout(() => {
      timedOut = true;
      if (child.pid !== undefined) process.kill(-child.pid, "SIGKILL");
    }, timeoutS * 1000);
    child.stderr.setEncoding("utf8");
    child.stderr.on("data", (chunk: string) => {
      tail = (tail + chunk.split("\n").filter((l) => !/^\d\d:\d\d:\d\d\.\d+ /.test(l)).join("\n")).slice(-2000);
      for (const line of chunk.split(/[\r\n]+/)) {
        if (line === "") continue;
        const served = /x-githost-path: (\w[\w-]*)/i.exec(line);
        if (served?.[1] !== undefined) paths.push(served[1]);
        // Trace lines (timestamped) aren't git's own words.
        if (/^\d\d:\d\d:\d\d\.\d+ /.test(line)) continue;
        if (engine === "" && line.startsWith("remote: githost engine")) engine = line.slice("remote: ".length).trim();
        if (firstLine === undefined && (line.startsWith("remote:") || /objects|Enumerating/.test(line))) firstLine = at();
        // Under transfer.unpackLimit (100 objects) git unpacks instead of indexing, and says so.
        if (line.startsWith("Receiving objects") || line.startsWith("Unpacking objects")) {
          firstPack ??= at();
          const m = /,\s*([\d.]+ [KMG]iB)/.exec(line);
          if (m?.[1] !== undefined) received = m[1];
        }
      }
    });
    child.on("close", (code, signal) => {
      clearTimeout(killer);
      const exit = timedOut ? `timed out (${String(timeoutS)} s)` : String(signal ?? code);
      if (exit !== "0") console.error(`${op} ${repo}: git said:\n${tail.split(/[\r\n]+/).slice(-8).join("\n")}`);
      resolve({ op, repo, firstLine, firstPack, total: at(), exit, received, path: paths.length > 0 ? paths.join(", ") : "–", engine });
    });
  });
}

function git(cwd: string, ...a: string[]): string {
  const r = spawnSync("git", a, { cwd, encoding: "utf8" });
  if (r.status !== 0) throw new Error(`git ${a.join(" ")}: ${r.stderr}`);
  return r.stdout.trim();
}

const s = (v: number | undefined): string => (v === undefined ? "never" : `${v.toFixed(1)} s`);
const when = new Date().toISOString().slice(0, 16).replace("T", " ");
// The deployed version, from the instance's own answer.
let version = "?";
try {
  const answer: unknown = await (await fetch(`${host}/api/instance`)).json();
  const v: unknown = typeof answer === "object" && answer !== null ? Reflect.get(answer, "version") : undefined;
  if (typeof v === "string") version = v.slice(0, 9);
} catch {
  // unknown
}
console.log("| when (UTC) | version | repository | operation | path | first line | first pack byte | total | received | exit |");
console.log("|---|---|---|---|---|---|---|---|---|---|");
const engineLines: string[] = [];
for (const repo of repos) {
  const url = `${host}/${repo}.git`;
  const dir = join(root, repo.replace("/", "-"));
  const clone = await timed("clone", repo, root, ["clone", "--no-checkout", "--progress", url, dir]);
  row(clone);
  if (clone.exit !== "0") continue;
  // A repository `behind` commits back on the default branch, then the fetch of the rest from the host.
  const branch = git(dir, "symbolic-ref", "--short", "HEAD");
  const old = join(root, `${repo.replace("/", "-")}-behind`);
  git(root, "init", "-q", "--bare", old);
  const back = git(dir, "rev-parse", `${branch}~${String(behind)}`);
  git(old, "fetch", "-q", "--no-tags", dir, `${back}:refs/remotes/origin/${branch}`);
  const fetched = await timed(`fetch (${String(behind)} behind)`, repo, old, [
    "fetch",
    "--progress",
    "--no-tags",
    url,
    `+refs/heads/${branch}:refs/remotes/origin/${branch}`,
  ]);
  row(fetched);
}
rmSync(root, { recursive: true, force: true });
if (engineLines.length > 0) console.log(`\n${engineLines.join("\n")}`);

function row(t: Timing): void {
  if (t.engine !== "") engineLines.push(`- ${t.repo} ${t.op}: \`${t.engine}\``);
  console.log(
    `| ${when} | ${version} | ${t.repo} | ${t.op} | ${t.path} | ${s(t.firstLine)} | ${s(t.firstPack)} | ${s(t.total)} | ${t.received !== "" ? t.received : "–"} | ${t.exit} |`,
  );
}

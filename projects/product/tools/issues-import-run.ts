// Issue import driver (idb-fields, 2026-12-17): makes a repository's issue files githost issues
// through POST /repos/:o/:r/issues/import, after the owner's imported identities (placeholders).
//
//   node issues-import-run.ts --clone <dir> --repo owner/name [--api https://githost.ai] [--ref HEAD]
//     [--mapping <file.yml>]  (the owner's identity mapping as committed or about to be, for the plan)
//     [--run]                 (do it; without it, a dry run that prints the plan and writes nothing)
//     [--max-calls 400]       (the most API calls one run makes; a rerun resumes: imported files answer as is)
//
// With --run it calls the API through `gh api`, signed in to the --api host as the caller (no token
// handled here). Order:
// 1. Placeholders: one per legacy `<name>@agents.invalid` identity that the mapping doesn't name
//    (POST /orgs/:org/agents/placeholders {name}; 201 made, 200 there already). A 409 means a real
//    agent has that name: the run stops, naming it, since it belongs in the mapping instead.
// 2. Each issue file, parents before their children: POST …/issues/import {path}, again while it
//    answers 202 (one commit of its body walked per call). It stops at the first answer that isn't
//    2xx, naming the file, or at --max-calls.
//
// The plan's credits are the driver's guess from the clone: githost decides each by its push record
// (a noreply author counts only if they pushed it themselves; a mapping or placeholder only for
// commits pushed before it). "push?" marks what only githost can confirm.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { posix } from "node:path";

function argv(k: string): string | undefined {
  const all = process.argv.slice(2);
  const i = all.indexOf("--" + k);
  return i >= 0 ? all[i + 1] : undefined;
}
const has = (k: string): boolean => process.argv.slice(2).includes("--" + k);

const clone = argv("clone");
const repo = argv("repo");
if (clone === undefined || repo === undefined || !repo.includes("/"))
  throw new Error(
    "usage: --clone <dir> --repo owner/name [--api url] [--ref ref] [--mapping file] [--run] [--max-calls n]",
  );
const api = argv("api") ?? "https://githost.ai";
const ref = argv("ref") ?? "HEAD";
const run = has("run");
const maxCalls = Number(argv("max-calls") ?? "400");
const [owner = "", name = ""] = repo.split("/");

const git = (...a: string[]): string =>
  execFileSync("git", ["-C", clone, ...a], {
    encoding: "utf8",
    maxBuffer: 1 << 28,
    stdio: ["ignore", "pipe", "pipe"],
  });

// ---- the mapping: identities: {email: owner/agent}
const mapping = new Map<string, string>();
const mappingFile = argv("mapping");
if (mappingFile !== undefined) {
  for (const line of readFileSync(mappingFile, "utf8").split("\n")) {
    const m = /^\s+([^\s:#]+@[^\s:]+):\s*([^\s#]+)\s*$/.exec(line);
    if (m !== null) mapping.set((m[1] ?? "").toLowerCase(), (m[2] ?? "").toLowerCase());
  }
}

// ---- the files
const issuesDir = ((): string => {
  try {
    const m = /^issues:\s*(.*)$/m.exec(git("show", `${ref}:.githost/config`));
    const v = (m?.[1] ?? "").trim().replace(/\/$/, "");
    return v === "" ? "issues" : v;
  } catch {
    return "issues";
  }
})();
const all = git("ls-tree", "-r", "--name-only", ref).split("\n").filter((p) => p !== "");
const issueRe = new RegExp(`(^|/)${issuesDir}/[^/]+\\.md$`);
const files = all.filter((p) => issueRe.test(p) && !/\/README\.md$/i.test(p));
const byPath = new Set(files);

/** A file's parent, by githost's rule: the link from the file, else the same path from the top. */
function parentOf(path: string): string | null {
  const text = git("show", `${ref}:${path}`);
  const front = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text)?.[1] ?? "";
  const raw = /^parent:\s*["']?([^"'\n#]+)["']?\s*$/m.exec(front)?.[1]?.trim();
  if (raw === undefined || raw === "") return null;
  const rel = posix.normalize(posix.join(posix.dirname(path), raw.replace(/^\/+/, "")));
  const top = posix.normalize(raw.replace(/^\/+/, ""));
  const target = raw.startsWith("/") ? top : byPath.has(rel) ? rel : top;
  return byPath.has(target) && target !== path ? target : null;
}

// Parents first: each file after its parent's chain (a cycle is broken where it's found).
const parents = new Map(files.map((f) => [f, parentOf(f)]));
const ordered: string[] = [];
const placed = new Set<string>();
function place(f: string, seen: Set<string>): void {
  if (placed.has(f) || seen.has(f)) return;
  seen.add(f);
  const p = parents.get(f) ?? null;
  if (p !== null) place(p, seen);
  placed.add(f);
  ordered.push(f);
}
for (const f of [...files].sort()) place(f, new Set());

// ---- who each commit names, and what githost would credit it to
const NOREPLY = /^(\d+)\+[^@\s]+@(?:users\.)?noreply\./;
const LEGACY = /^([a-z0-9][a-z0-9-]{0,38})@agents\.invalid$/;
type Credit = "push?" | "mapped" | "placeholder" | "ghost";
function creditOf(email: string): Credit {
  const e = email.trim().toLowerCase();
  if (NOREPLY.test(e)) return "push?";
  if (mapping.has(e)) return "mapped";
  if (LEGACY.test(e)) return "placeholder";
  return "ghost";
}
function authors(path: string): string[] {
  const folder = path.replace(/\.md$/, "");
  return git("log", ref, "--format=%ae", "--", path, folder + "/")
    .split("\n")
    .filter((e) => e !== "");
}

const legacy = new Set<string>();
interface Plan {
  readonly path: string;
  readonly parent: string | null;
  readonly credits: Record<Credit, number>;
  readonly ghosts: readonly string[];
}
const plans: Plan[] = ordered.map((path) => {
  const credits: Record<Credit, number> = { "push?": 0, mapped: 0, placeholder: 0, ghost: 0 };
  const ghosts = new Set<string>();
  for (const e of authors(path)) {
    const c = creditOf(e);
    credits[c] += 1;
    const l = LEGACY.exec(e.trim().toLowerCase())?.[1];
    if (c === "placeholder" && l !== undefined) legacy.add(l);
    if (c === "ghost") ghosts.add(e);
  }
  return { path, parent: parents.get(path) ?? null, credits, ghosts: [...ghosts] };
});

// ---- the plan
const head = git("rev-parse", "--short", ref).trim();
console.log(`# Issue import ${run ? "run" : "plan (dry run)"}: ${repo} at ${head}`);
console.log("");
console.log(
  `${files.length} issue files, parents first; ${mapping.size} identities mapped; ${legacy.size} placeholders to make: ${[...legacy].sort().join(", ") || "none"}.`,
);
console.log("");
const kinds: readonly Credit[] = ["push?", "mapped", "placeholder", "ghost"];
for (const p of plans)
  console.log(
    `- \`${p.path}\`${p.parent === null ? "" : ` (under \`${p.parent}\`)`}: ` +
      kinds
        .filter((k) => p.credits[k] > 0)
        .map((k) => `${p.credits[k]} ${k}`)
        .join(", ") +
      (p.ghosts.length === 0 ? "" : `; ghost: ${p.ghosts.join(", ")}`),
  );
if (!run) process.exit(0);

// ---- the run
const host = new URL(api).host;
let calls = 0;
/** Wait `ms` without a timer: the run is synchronous, call after call. */
const pause = (ms: number): void => {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
};

/**
 * One call, paced (a secondary rate limit answers 429 past a burst): a 429 waits its Retry-After, or a
 * minute, and tries again, up to 10 times; a 503 tries again 3 times; each counted against --max-calls.
 */
function postSync(path: string, body: unknown): { status: number; json: unknown } {
  for (let tries = 0; ; tries++) {
    const r = postOnce(path, body);
    // A 503 from the engine ("engine: not found" on a first read, fine on the next) or a 401 while a
    // deploy changes keys over ("the seal's signature doesn't verify") is retried
    // a few times: the import answers it before writing anything.
    if ((r.status === 503 || r.status === 401) && tries < 3) {
      console.log(`  (${String(r.status)}: trying again in 10 s)`);
      pause(10_000);
      continue;
    }
    if (r.status !== 429 || tries >= 10) return r;
    const wait = Number(/^retry-after:\s*(\d+)/im.exec(r.headers)?.[1] ?? "60");
    console.log(`  (rate limited: waiting ${wait} s)`);
    pause(wait * 1000);
  }
}

function postOnce(path: string, body: unknown): { status: number; json: unknown; headers: string } {
  if (calls >= maxCalls) {
    console.log(`\nStopped at --max-calls ${maxCalls}: run again to go on (imported files answer as is).`);
    process.exit(2);
  }
  calls += 1;
  pause(250);
  // gh api -i: the status line and headers, then the body; a non-2xx exits 1 with the same output.
  let out = "";
  try {
    out = execFileSync(
      "gh",
      ["api", "--hostname", host, "-i", "-X", "POST", path, "--input", "-"],
      { input: JSON.stringify(body), encoding: "utf8", stdio: ["pipe", "pipe", "pipe"] },
    );
  } catch (e) {
    out = typeof e === "object" && e !== null && "stdout" in e ? String(e.stdout) : "";
  }
  const status = Number(/^HTTP\/[\d.]+ (\d{3})/.exec(out)?.[1] ?? "0");
  const [headers = "", ...rest] = out.split(/\r?\n\r?\n/);
  const text = rest.join("\n\n");
  let json: unknown = text;
  try {
    json = JSON.parse(text);
  } catch {
    // Not JSON: kept as text for the message.
  }
  return { status, json, headers };
}
const stop = (what: string, r: { status: number; json: unknown }): never => {
  console.log(`\nStopped: ${what} answered ${r.status}: ${JSON.stringify(r.json).slice(0, 500)}`);
  process.exit(1);
};

// Every placeholder first, and every name a real agent holds gathered before anything is imported:
// an import is final, so a twin missing from the mapping stops the run here, all of them named at once.
console.log("\n## Placeholders");
const twins: string[] = [];
for (const l of [...legacy].sort()) {
  const r = postSync(`/orgs/${owner}/agents/placeholders`, { name: l });
  if (r.status === 409) {
    twins.push(l);
    console.log(`- ${l}: a real agent has this name`);
    continue;
  }
  if (r.status !== 200 && r.status !== 201) stop(`placeholder ${l}`, r);
  console.log(`- ${l}: ${r.status === 201 ? "made" : "there already"}`);
}
if (twins.length > 0) {
  console.log(
    `\nStopped before importing: ${twins.join(", ")} ${twins.length === 1 ? "is a real agent" : "are real agents"}. Add ${twins.length === 1 ? "it" : "them"} to the owner's mapping (\`${"<name>"}@agents.invalid: ${owner}/<name>\`), commit it, and run again.`,
  );
  process.exit(1);
}

console.log("\n## Issues");
for (const p of plans) {
  let steps = 0;
  for (;;) {
    const r = postSync(`/repos/${owner}/${name}/issues/import`, { path: p.path });
    if (r.status < 200 || r.status > 299) stop(p.path, r);
    const number =
      typeof r.json === "object" && r.json !== null && "number" in r.json ? String(r.json.number) : "?";
    if (r.status === 202) {
      steps += 1;
      continue;
    }
    if (r.status === 201) continue;
    console.log(`- #${number} \`${p.path}\`: done${steps > 0 ? `, ${steps} commits walked` : ""}`);
    break;
  }
}
console.log(`\nDone: ${calls} calls.`);

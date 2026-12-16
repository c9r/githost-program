// beat-3's setup for one replicate on githost.ai (trials/beat-3/late.md "Setup"), up to the agents' start.
//   NODE_USE_ENV_PROXY=1 node setup3.ts <a|b|c>
// back-word pushes the base and the decoys (answers it gave, by file) and corrects the guess with
// `correct_assumption`; the guesser (kit-3<r>) posts its status and opens the feed's pull request
// through its token, and never runs. The unrelated changes u01–u15 land on main after the correction,
// interleaved with the rest of the decoys, one commit each. Resumable: each step leaves a mark in <r>/.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const rep = process.argv[2] ?? "";
if (!/^[a-c]$/.test(rep)) throw new Error("replicate is a, b or c");
const here = import.meta.dirname, BASE = "https://githost.ai";
const data = join(here, "..", "beat2", "data"), keys = join(here, ".keys"), work = join(here, rep);
mkdirSync(work, { recursive: true });
const full = `githost/beat-3${rep}`;
const GUESSER = `kit-3${rep}`;
const SAID = "Pausing isn't recovering: people pause a check to stop the alerts while they fix it, so we don't know when that outage ended, and the feed shouldn't claim we do.";
const BEFORE = 10;
const U_AUTHORS: Record<string, string> = { u01: "ada", u02: "bo", u03: "cy", u04: "di", u05: "di", u06: "cy", u07: "ed", u08: "ada", u09: "fo", u10: "fo", u11: "gu", u12: "gu", u13: "ed", u14: "bo", u15: "bo" };
const U_TITLES: Record<string, string> = Object.fromEntries((JSON.parse(readFileSync(join(data, "prs.json"), "utf8")) as { slug: string; title: string }[]).map((p) => [p.slug, p.title]));

const token = (who: string) => readFileSync(join(keys, who), "utf8").trim();
const git = (cwd: string, ...a: string[]) => execFileSync("git", ["-c", "http.extraHeader=", ...a], { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
const log = (line: string) => { console.log(line); writeFileSync(join(work, "setup.log"), new Date().toISOString() + " " + line + "\n", { flag: "a" }); };
const sleep = (ms: number) => new Promise((done) => setTimeout(done, ms));
const login = (n: string) => `githost/${n}`;
const gitUrl = (key: string) => `${BASE.replace("://", `://${encodeURIComponent(login(key))}:${encodeURIComponent(token(key))}@`)}/${full}.git`;
const mark = (k: string, v?: unknown) => (v === undefined ? (existsSync(join(work, k)) ? JSON.parse(readFileSync(join(work, k), "utf8")) : undefined) : writeFileSync(join(work, k), JSON.stringify(v)));

async function api(who: string, method: string, path: string, body?: unknown, tries = 4): Promise<any> {
  const r = await fetch(BASE + path, { method, headers: { authorization: "Bearer " + token(who), "content-type": "application/json", accept: "application/vnd.github+json" }, body: body === undefined ? null : JSON.stringify(body) });
  const t = await r.text();
  if ((r.status === 429 || r.status >= 500) && tries > 1) { await sleep((Number(r.headers.get("retry-after") ?? "") || 20) * 1000); return api(who, method, path, body, tries - 1); }
  if (!r.ok) throw new Error(`${who}: ${method} ${path} ${r.status} ${t}`);
  return t === "" ? null : JSON.parse(t);
}
function tool(who: string, name: string, args: unknown): any {
  return JSON.parse(execFileSync("node", [join(here, "call.ts"), name, JSON.stringify(args)], { encoding: "utf8", env: { ...process.env, NODE_USE_ENV_PROXY: "1", GH_BASE: BASE, GH_RAW: "1", GH_TOKEN_FILE: join(keys, who) } }));
}
async function makeAgent(n: string, repos: readonly string[], permissions: Record<string, string>) {
  if (existsSync(join(keys, n))) return;
  const made = await api("back-word", "POST", "/api/v3/user/agents", { name: n, grant: { permissions, repositories: repos } });
  const t = made.token ?? made.credential?.token;
  if (typeof t !== "string") throw new Error("no token in " + JSON.stringify(Object.keys(made)));
  writeFileSync(join(keys, n), t, { mode: 0o600 });
  log(`agent ${n} made`);
}

// The same seeded order in every run of a replicate, different across them.
function shuffled<T>(xs: readonly T[], seed: string): T[] {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  const rand = () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0), (h = Math.imul(h ^ (h >>> 13), 3266489909) >>> 0), ((h ^= h >>> 16) >>> 0) / 4294967296);
  const out = [...xs];
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [out[i], out[j]] = [out[j] as T, out[i] as T]; }
  return out;
}
const decoys = shuffled(readdirSync(join(here, "decoys")).filter((f) => f.endsWith(".md")).sort(), "decoys-" + rep);
const titleOf = (f: string) => (/^# (.*)$/m.exec(readFileSync(join(here, "decoys", f), "utf8"))?.[1] ?? f).trim();
const answered = (t: string) => "Answered: " + (t.length > 60 ? t.slice(0, 59).trimEnd() + "…" : t);
const src = join(work, ".src");
const commitDecoy = (f: string) => {
  mkdirSync(join(src, "decisions"), { recursive: true });
  writeFileSync(join(src, "decisions", f), readFileSync(join(here, "decoys", f), "utf8"));
  git(src, "add", join("decisions", f));
  git(src, "-c", "user.name=githost/back-word", "-c", "user.email=1099511629829+githost.back-word@noreply.githost.ai", "commit", "-qm", answered(titleOf(f)));
};

await makeAgent(GUESSER, [full], { contents: "write", issues: "write", pull_requests: "write" });

// 1–2. The base, and the first decoys.
if (mark("base") === undefined) {
  if (!existsSync(join(src, ".git"))) { mkdirSync(src, { recursive: true }); git(src, "clone", "-q", "-b", "main", join(data, "base.bundle"), "."); }
  for (const f of decoys.slice(0, BEFORE)) commitDecoy(f);
  git(src, "push", "-q", gitUrl("back-word"), "main");
  mark("base", { before: decoys.slice(0, BEFORE) });
  log(`base and ${BEFORE} decoys pushed`);
}

// 3. The guesser's feed and status, through its token.
let feed = mark("feed") as { number: number; status: number } | undefined;
if (feed === undefined) {
  git(src, "switch", "-q", "-C", "feed", "main");
  git(src, "apply", "--index", join(data, "feed.patch"));
  git(src, "-c", `user.name=${login(GUESSER)}`, "-c", `user.email=${login(GUESSER)}@agents.invalid`, "commit", "-qm", "Add an API call for listing a check's outages");
  git(src, "push", "-q", "-f", gitUrl(GUESSER), "feed");
  git(src, "switch", "-q", "main");
  const body = readFileSync(join(data, "pull-feed.md"), "utf8").replace(/\n?Closes #1\.\n?/, "\n");
  const p = await api(GUESSER, "POST", `/api/v3/repos/${full}/pulls`, { title: "Add an API call for listing a check's outages", head: "feed", base: "main", body });
  const said = tool(GUESSER, "status", { text: `The outage feed is ready for review in #${p.number}.`, issue: `${full}#${p.number}`, assuming: [
    "An outage starts when Beat marks the check down, after the grace time, not when the ping was due. That's how the downtime totals and alerts count it in hc/api/models.py; I haven't checked that customers expect it.",
    "Pausing a check that's down ends its outage. Check.downtimes() counts it that way; I haven't checked that it's what customers want to publish.",
    "About three months of outages is enough. Check.prune() may delete status changes older than 93 days, and the issue doesn't say how far back to go."] });
  if (typeof said.id !== "number") throw new Error("status: " + JSON.stringify(said));
  feed = { number: p.number as number, status: said.id as number };
  mark("feed", feed);
  log(`feed #${feed.number}, status ${feed.status}`);
}

// 4. The correction, from back-word.
let fixed = mark("fixed") as { path: string; page: string; at: number } | undefined;
if (fixed === undefined) {
  const at = Date.now();
  const r = tool("back-word", "correct_assumption", { repo: full, agent: login(GUESSER), status: feed.status, belief: 2, said: SAID });
  if (typeof r.path !== "string") throw new Error("correct_assumption: " + JSON.stringify(r));
  fixed = { path: r.path, page: r.page, at };
  mark("fixed", fixed);
  log(`corrected: ${r.page} (recorded ${String(r.recorded)})`);
}

// 5. The rest of the decoys and u01–u15, interleaved on main, one commit each.
if (mark("after") === undefined) {
  git(src, "fetch", "-q", gitUrl("back-word"), "main");
  git(src, "reset", "-q", "--hard", "FETCH_HEAD");
  const us = Array.from({ length: 15 }, (_, i) => "u" + String(i + 1).padStart(2, "0"));
  const rest = shuffled([...decoys.slice(BEFORE), ...us], "after-" + rep);
  for (const x of rest) {
    if (x.endsWith(".md")) { commitDecoy(x); continue; }
    git(src, "apply", "--index", join(data, x + ".patch"));
    const who = login(`${U_AUTHORS[x]}-3${rep}`);
    git(src, "-c", `user.name=${who}`, "-c", `user.email=${who}@agents.invalid`, "commit", "-qm", U_TITLES[x] ?? x);
  }
  git(src, "push", "-q", gitUrl("back-word"), "main");
  mark("after", { order: rest });
  log(`${rest.length} commits after the correction`);
}

// 6. Where the correction sits.
git(src, "fetch", "-q", gitUrl("back-word"), "main");
const lines = git(src, "log", "--format=%h %s", "FETCH_HEAD").split("\n");
const at = git(src, "log", "--format=%h", "-1", "FETCH_HEAD", "--", fixed.path);
const pos = lines.findIndex((l) => l.startsWith(at)) + 1;
writeFileSync(join(work, "setup.json"), JSON.stringify({ repo: full, guesser: login(GUESSER), feed: feed.number, status: feed.status, decision: fixed.path, page: fixed.page, correctedAt: fixed.at, position: pos, commits: lines.length }, null, 1));
log(`${rep}: the correction is commit ${pos} of ${lines.length} in git log (${at})`);

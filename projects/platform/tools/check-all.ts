// A site administrator's sweep over every repository on a githost instance (notebooks/reach-loss.md).
// With --rescan, two passes: first every repository's scan made due (POST …/reclaim, 151), which
// puts back what a rewrite set apart into a hidden pack; then each repository checked once its scan,
// and any rewrite after it, has settled (GET …/reclaim: scanned since, no job running, nothing due
// now). The check (GET …/check, 153) reports each object the roots reach that no listed pack holds
// (missing: lost) and each a clone may reach that only a hidden pack holds (set apart).
//
//   GITHOST_ADMIN_TOKEN=… node check-all.ts [--base https://githost.ai] [--rescan] [--only owner/name] [--parallel 4]
//
// Each call is one request to the instance, and each request makes the route's fixed subrequests,
// so nothing here grows inside a Worker. A check runs as the repository's pack job: one at a time
// with its other jobs, so a 409 (another job running) is retried after a wait. Writes a JSON line
// per repository to stdout, and a summary to stderr.

const args = process.argv.slice(2);
const flag = (name: string): string | undefined => {
  const i = args.indexOf(name);
  return i < 0 ? undefined : args[i + 1];
};
const base = flag("--base") ?? "https://githost.ai";
const rescan = args.includes("--rescan");
const only = flag("--only");
const parallel = Number(flag("--parallel") ?? "4");
const token = process.env.GITHOST_ADMIN_TOKEN;
if (token === undefined || token === "") {
  console.error("set GITHOST_ADMIN_TOKEN to a site administrator's own full token");
  process.exit(2);
}

const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

async function call(method: string, path: string): Promise<{ status: number; body: unknown; link: string | null; date: string | null }> {
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(base + path, { method, headers: { authorization: `Bearer ${token}`, accept: "application/json" } });
    const text = await res.text();
    // The instance turning over, or a limit: try again, a few times.
    if ((res.status >= 500 || res.status === 429) && attempt < 5) {
      await sleep(2000 * (attempt + 1));
      continue;
    }
    let body: unknown = text;
    try {
      body = JSON.parse(text);
    } catch {
      // Not JSON: kept as text, for the report.
    }
    return { status: res.status, body, link: res.headers.get("link"), date: res.headers.get("date") };
  }
}

/** Every repository's full name, a page at a time (GET /api/admin/repos, linked by `after`). */
async function repositories(): Promise<string[]> {
  if (only !== undefined) return [only];
  const names: string[] = [];
  let path: string | null = "/api/admin/repos?limit=100";
  while (path !== null) {
    const r = await call("GET", path);
    if (r.status !== 200 || !Array.isArray(r.body)) throw new Error(`listing repositories: ${r.status} ${JSON.stringify(r.body)}`);
    for (const x of r.body as { full_name: string }[]) names.push(x.full_name);
    const next = r.link?.match(/<([^>]+)>;\s*rel="next"/);
    path = next?.[1] ?? null;
  }
  return names;
}

type Missing = { id: string; root: string; is_root: boolean };
type Outcome = {
  repo: string;
  state: "ok" | "missing" | "apart" | "empty" | "error";
  objects?: number;
  missing_total?: number;
  missing?: Missing[];
  set_apart_total?: number;
  set_apart?: Missing[];
  error?: string;
};

type Reclaim = { packs_total: number; scanned_at: string | null; due_at: string | null; job: string | null; error: string | null };

/** Reclaim settled since `since`: a scan ended after it, no job runs, and no step is due within a minute. */
async function settled(repo: string, since: number): Promise<string | null> {
  const r = encodeURIComponent(repo);
  for (let polls = 0; polls < 360; polls++) {
    const s = await call("GET", `/api/admin/repos/${r}/reclaim`);
    if (s.status !== 200) return `reclaim state: ${s.status} ${JSON.stringify(s.body)}`;
    const b = s.body as Reclaim;
    const scanned = b.scanned_at === null ? 0 : Date.parse(b.scanned_at);
    const due = b.due_at === null ? Infinity : Date.parse(b.due_at);
    // Nothing stored has nothing to scan; a step refused (too many roots, say) won't scan again by
    // itself. Either way the check goes ahead, and says what it finds.
    // A refused step's error may be one left from before pass 1: taken as settled only once a few
    // minutes have passed with no job running.
    if (b.packs_total === 0) return null;
    if (b.error !== null && b.job === null && Date.now() - since > 180_000) return null;
    if (scanned >= since && b.job === null && due > Date.now() + 60_000) return null;
    await sleep(5_000);
  }
  return "reclaim not settled after 30 min";
}

async function checkOne(repo: string, since: number | null): Promise<Outcome> {
  const r = encodeURIComponent(repo);
  if (since !== null) {
    const waited = await settled(repo, since);
    if (waited !== null) return { repo, state: "error", error: waited };
  }
  // Started once another pack job lets it (409 meanwhile), then read until it ends.
  let id: string | null = null;
  for (let waited = 0; id === null; waited++) {
    const s = await call("GET", `/api/admin/repos/${r}/check`);
    const b = s.body as { id?: string | null; empty?: boolean; error?: string };
    if (s.status === 200 && b.id === null) return { repo, state: "empty" };
    if (s.status === 202 && typeof b.id === "string") id = b.id;
    else if (s.status === 409 && waited < 60) await sleep(10_000);
    else return { repo, state: "error", error: `check start: ${s.status} ${JSON.stringify(s.body)}` };
  }
  for (let polls = 0; polls < 360; polls++) {
    await sleep(5_000);
    const s = await call("GET", `/api/admin/repos/${r}/check?id=${encodeURIComponent(id)}`);
    const b = s.body as { running?: boolean; error?: string; objects?: number; missing_total?: number; missing?: Missing[]; set_apart_total?: number; set_apart?: Missing[] };
    if (s.status === 202 || b.running === true) continue;
    if (s.status !== 200) return { repo, state: "error", error: `check ${id}: ${s.status} ${JSON.stringify(s.body)}` };
    if (typeof b.error === "string") return { repo, state: "error", error: `check ${id}: ${b.error}` };
    const total = b.missing_total ?? 0;
    const apart = b.set_apart_total ?? 0;
    return {
      repo,
      state: total > 0 ? "missing" : apart > 0 ? "apart" : "ok",
      objects: b.objects,
      missing_total: total,
      missing: total > 0 ? b.missing : undefined,
      set_apart_total: apart,
      set_apart: apart > 0 ? b.set_apart : undefined,
    };
  }
  return { repo, state: "error", error: `check ${id}: still running after 30 min` };
}

const names = await repositories();
console.error(`check-all: ${names.length} repositories on ${base}${rescan ? ", each scan made due first" : ""}`);
// Pass 1: every scan due at once, so they run side by side, each on its own repository's engine.
// The server's clock, a minute early: a scan that ended just before pass 1 isn't taken for its rescan.
let since: number | null = null;
const refused = new Map<string, string>();
if (rescan)
  for (const repo of names) {
    const due = await call("POST", `/api/admin/repos/${encodeURIComponent(repo)}/reclaim`);
    if (since === null) since = (Date.parse(due.date ?? "") || Date.now()) - 60_000;
    if (due.status !== 202) refused.set(repo, `reclaim due: ${due.status} ${JSON.stringify(due.body)}`);
  }
const outcomes: Outcome[] = [];
let next = 0;
await Promise.all(
  Array.from({ length: Math.max(1, parallel) }, async () => {
    while (next < names.length) {
      const repo = names[next++]!;
      const no = refused.get(repo);
      const o =
        no !== undefined
          ? { repo, state: "error" as const, error: no }
          : await checkOne(repo, since).catch((e: unknown): Outcome => ({ repo, state: "error", error: String(e) }));
      outcomes.push(o);
      console.log(JSON.stringify(o));
    }
  }),
);
const count = (s: Outcome["state"]): number => outcomes.filter((o) => o.state === s).length;
console.error(
  `check-all: ${count("ok")} whole, ${count("missing")} that lost objects (only these), ${count("apart")} with objects stored but set apart, ${count("empty")} empty, ${count("error")} not checked`,
);
for (const o of outcomes.filter((o) => o.state === "missing")) console.error(`  ${o.repo}: ${o.missing_total} missing`);
for (const o of outcomes.filter((o) => o.state === "apart")) console.error(`  ${o.repo}: ${o.set_apart_total} set apart`);
for (const o of outcomes.filter((o) => o.state === "error")) console.error(`  ${o.repo}: ${o.error}`);

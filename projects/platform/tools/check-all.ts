// A site administrator's sweep over every repository on a githost instance (notebooks/reach-loss.md):
// for each, optionally make reclaim's next scan due (POST …/reclaim, 151: what puts back objects a
// rewrite set apart into a hidden pack), then run the connectivity check (GET …/check) and report
// every object the repository's roots reach that no listed pack holds.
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

async function call(method: string, path: string): Promise<{ status: number; body: unknown; link: string | null }> {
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
    return { status: res.status, body, link: res.headers.get("link") };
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
type Outcome = { repo: string; state: "ok" | "missing" | "empty" | "error"; objects?: number; missing_total?: number; missing?: Missing[]; error?: string };

async function checkOne(repo: string): Promise<Outcome> {
  const r = encodeURIComponent(repo);
  if (rescan) {
    const due = await call("POST", `/api/admin/repos/${r}/reclaim`);
    if (due.status !== 202) return { repo, state: "error", error: `reclaim due: ${due.status} ${JSON.stringify(due.body)}` };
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
    const b = s.body as { running?: boolean; error?: string; objects?: number; missing_total?: number; missing?: Missing[] };
    if (s.status === 202 || b.running === true) continue;
    if (s.status !== 200) return { repo, state: "error", error: `check ${id}: ${s.status} ${JSON.stringify(s.body)}` };
    if (typeof b.error === "string") return { repo, state: "error", error: `check ${id}: ${b.error}` };
    const total = b.missing_total ?? 0;
    return { repo, state: total > 0 ? "missing" : "ok", objects: b.objects, missing_total: total, missing: total > 0 ? b.missing : undefined };
  }
  return { repo, state: "error", error: `check ${id}: still running after 30 min` };
}

const names = await repositories();
console.error(`check-all: ${names.length} repositories on ${base}${rescan ? ", each scan made due first" : ""}`);
const outcomes: Outcome[] = [];
let next = 0;
await Promise.all(
  Array.from({ length: Math.max(1, parallel) }, async () => {
    while (next < names.length) {
      const repo = names[next++]!;
      const o = await checkOne(repo).catch((e: unknown): Outcome => ({ repo, state: "error", error: String(e) }));
      outcomes.push(o);
      console.log(JSON.stringify(o));
    }
  }),
);
const count = (s: Outcome["state"]): number => outcomes.filter((o) => o.state === s).length;
console.error(`check-all: ${count("ok")} whole, ${count("missing")} missing objects, ${count("empty")} empty, ${count("error")} not checked`);
for (const o of outcomes.filter((o) => o.state === "missing")) console.error(`  ${o.repo}: ${o.missing_total} missing`);
for (const o of outcomes.filter((o) => o.state === "error")) console.error(`  ${o.repo}: ${o.error}`);

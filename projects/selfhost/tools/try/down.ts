// Takes down one of the program's own githosts (up.ts) whole: every Worker, container application,
// queue, database, KV namespace, bucket and R2 token whose name starts with its prefix, then lists
// them again. Lists only, unless --delete is given. TRY names the prefix: try, run, or a throwaway
// instance's (walk, say). githost.ai's (gh) is refused, as is any prefix that's part of another's.
//   TRY=run NODE_USE_ENV_PROXY=1 CLOUDFLARE_ACCOUNT_ID=… node down.ts [--delete]     (in the githost checkout)
import { spawnSync } from "node:child_process";
const name = process.env.TRY ?? "";
if (!/^[a-z][a-z0-9]{2,}$/.test(name) || ["gh", "githost"].includes(name)) throw new Error("TRY is an instance's prefix: try, run, walk…; never githost.ai's");
const remove = process.argv.includes("--delete"), prefix = `${name}-`;
const cf = (args: string[]): { ok: boolean; out: string } => {
  const r = spawnSync("node_modules/.bin/cf", args, { encoding: "utf8", maxBuffer: 1 << 28, env: { CLOUDFLARE_AUTH_PROFILE: "githost", ...process.env } });
  return { ok: r.status === 0, out: r.status === 0 ? r.stdout : r.stdout + r.stderr };
};
interface Kind { what: string; list: string[]; paged: boolean; name: string; id: string; del: string[] }
const KINDS: Kind[] = [
  { what: "Worker", list: ["workers", "list"], paged: true, name: "name", id: "name", del: ["workers", "delete", "--delete-with-references", "--delete-containers", "--force"] },
  { what: "container application", list: ["containers", "applications", "list"], paged: false, name: "name", id: "id", del: ["containers", "applications", "delete", "--force"] },
  { what: "queue", list: ["queues", "list"], paged: true, name: "queue_name", id: "queue_id", del: ["queues", "delete", "--force"] },
  { what: "database", list: ["d1", "list"], paged: true, name: "name", id: "uuid", del: ["d1", "delete", "--force"] },
  { what: "KV namespace", list: ["kv", "namespaces", "list"], paged: true, name: "title", id: "id", del: ["kv", "namespaces", "delete", "--force"] },
  { what: "bucket", list: ["r2", "buckets", "list", "--name-contains", prefix], paged: false, name: "name", id: "name", del: ["r2", "buckets", "delete", "--force"] },
  { what: "API token", list: ["accounts", "tokens", "list"], paged: false, name: "name", id: "id", del: ["accounts", "tokens", "delete", "--force"] },
];
type Row = Record<string, unknown>;
function ours(k: Kind): { name: string; id: string }[] {
  const rows: Row[] = [];
  for (let page = 1; ; page++) {
    const r = cf([...k.list, ...(k.paged ? ["--page", String(page), "--per-page", "100"] : [])]);
    if (!r.ok) throw new Error(`${k.list.join(" ")}: ${r.out.slice(0, 400)}`);
    const got = JSON.parse(r.out) as Row[] | { buckets: Row[] };
    const batch = Array.isArray(got) ? got : got.buckets;
    rows.push(...batch);
    if (!k.paged || batch.length < 100) break;
  }
  return rows.map((r) => ({ name: String(r[k.name]), id: String(r[k.id]) })).filter((r) => r.name.startsWith(prefix));
}
// A queue's consumers go first: Cloudflare won't delete a Worker that consumes one.
if (remove)
  for (const q of ours(KINDS.find((k) => k.what === "queue")!)) {
    const r = cf(["queues", "consumers", "list", "--queue-id", q.id]);
    if (!r.ok) throw new Error(`${q.name}'s consumers: ${r.out.slice(0, 400)}`);
    for (const c of JSON.parse(r.out) as Row[]) { const d = cf(["queues", "consumers", "delete", "--queue-id", q.id, String(c["consumer_id"]), "--force"]); if (!d.ok) console.log(`  refused ${q.name}'s consumer: ${d.out.trim().split("\n")[1] ?? ""}`); }
  }
// R2 refuses to delete a bucket that holds anything, so each is emptied first, a thousand keys at a time.
function empty(bucket: string): void {
  let gone = 0;
  for (;;) {
    const r = cf(["r2", "objects", "list", "--bucket-name", bucket, "--per-page", "1000"]);
    if (!r.ok) throw new Error(`${bucket}'s objects: ${r.out.slice(0, 400)}`);
    const keys = (JSON.parse(r.out.slice(r.out.search(/^\[/m))) as Row[]).map((o) => String(o["key"]));
    if (keys.length === 0) break;
    const d = cf(["r2", "objects", "bulk-delete", "--bucket-name", bucket, "--body", JSON.stringify(keys), "--force"]);
    if (!d.ok) throw new Error(`emptying ${bucket}: ${d.out.slice(0, 400)}`);
    gone += keys.length;
  }
  if (gone > 0) console.log(`  emptied bucket ${bucket}: ${gone} objects`);
}
if (remove) for (const b of ours(KINDS.find((k) => k.what === "bucket")!)) empty(b.name);
let left = 0;
for (const k of KINDS) {
  // A Worker another still binds is refused at first, so what's left is tried again.
  for (let round = 0; remove && round < 3 && (round === 0 || ours(k).length > 0); round++) for (const x of ours(k)) { const r = cf([...k.del, x.id]); console.log(`  ${r.ok ? "deleted" : "refused"} ${k.what} ${x.name}${r.ok ? "" : `: ${r.out.trim().split("\n")[1] ?? ""}`}`); }
  const still = ours(k); left += still.length;
  console.log(`${k.what}: ${still.length === 0 ? "none" : still.map((x) => x.name).join(", ")}`);
}
if (remove && left > 0) process.exitCode = 1;

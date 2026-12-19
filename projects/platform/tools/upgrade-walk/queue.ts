// The actor queue through an upgrade that rebuilds its table (actor/0003): every stored message counted per object.
// node walk/queue.ts plant|settle|report <state dir> <before.json> [server log]
//   plant:  server stopped, old schema: adds work in the states that could go wrong, records every row, and applies
//           the migration to a copy of every object, held to an expectation worked out here and not by its SQL.
//   settle: new code serving: waits until no message is due in an object that has migrated.
//   report: server stopped again: what became of every message, per object.
import { DatabaseSync } from "node:sqlite";
import { copyFileSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import { basename, dirname, join } from "node:path";

type Any = any; // eslint-disable-line
interface Row { type: string; payload: string; priority: number; scheduled: number; attempts: number; heldUntil: number | null; claimedAt: number | null }
interface Want { type: string; payload: string; copies: number; scheduled: number; latest: number | null; attempts: number; heldUntil: number | null }
const [mode, state, file, log] = process.argv.slice(2) as [string, string, string, string | undefined];
const MIN = 60_000, HOUR = 60 * MIN;
let bad = 0;
const say = (good: boolean, what: string): void => { if (!good) bad++; console.log(`${good ? "ok  " : "FAIL"} ${what}`); };
const keyOf = (r: { type: string; payload: string }): string => `${r.type} ${r.payload}`;
const tally = (xs: readonly string[]): string => [...xs.reduce((m, x) => m.set(x, (m.get(x) ?? 0) + 1), new Map<string, number>())].sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} x${String(n)}`).join(", ") || "none";

function stores(): string[] {
  const out: string[] = [];
  const walk = (d: string): void => { for (const e of readdirSync(d)) { const p = join(d, e); if (statSync(p).isDirectory()) walk(p); else if (p.endsWith(".sqlite")) out.push(p); } };
  walk(join(state, "workers"));
  return out;
}
const nameOf = (p: string): string => `${basename(dirname(p))}/${basename(p, ".sqlite").slice(0, 8)}`;
const has = (db: DatabaseSync, table: string): boolean => db.prepare("SELECT 1 FROM sqlite_master WHERE name = ?").get(table) !== undefined;
const columns = (db: DatabaseSync, table: string): string[] => (db.prepare(`PRAGMA table_xinfo(${table})`).all() as Any[]).map((c) => String(c.name));
const migrated = (db: DatabaseSync): boolean => columns(db, "actor_queue").includes("latest");

/** A copy of one store, with its WAL: never the file a server has open. */
function copied<T>(p: string, f: (db: DatabaseSync) => T): T {
  const d = mkdtempSync(join(tmpdir(), "queue-")), q = join(d, "a.sqlite");
  try {
    copyFileSync(p, q); if (existsSync(`${p}-wal`)) copyFileSync(`${p}-wal`, `${q}-wal`);
    const db = new DatabaseSync(q); try { return f(db); } finally { db.close(); }
  } finally { rmSync(d, { recursive: true, force: true }); }
}

/** One row per message, by its earliest time; again by its latest, if that's another or a failed one has a fresh twin. */
function wanted(rows: readonly Row[]): Want[] {
  const by = new Map<string, Row[]>();
  for (const r of rows) by.set(keyOf(r), [...(by.get(keyOf(r)) ?? []), r]);
  return [...by.values()].map((g) => {
    const first = Math.min(...g.map((r) => r.scheduled)), last = Math.max(...g.map((r) => r.scheduled)), attempts = Math.max(...g.map((r) => r.attempts));
    const held = g.flatMap((r) => (r.heldUntil === null ? [] : [r.heldUntil]));
    return { type: g[0]!.type, payload: g[0]!.payload, copies: g.length, scheduled: first, latest: last > first || (g.length > 1 && attempts > 0) ? last : null, attempts, heldUntil: held.length === 0 ? null : Math.max(...held) };
  });
}
const OLD = "SELECT type, payload, priority, scheduled, attempts, heldUntil, claimedAt FROM actor_queue ORDER BY messageId";

/** The stored alarm moved to `at`, in the object and in the runtime's list, as the enqueue that asked would have. */
function arm(p: string, db: DatabaseSync, at: number): boolean {
  const unit = (v: bigint): bigint => (v > 10n ** 17n ? 1_000_000n : v > 10n ** 14n ? 1000n : 1n); // ns, us or ms
  let set = false;
  if (has(db, "_cf_METADATA")) {
    const q = db.prepare("SELECT value FROM _cf_METADATA WHERE key = 1"); q.setReadBigInts(true);
    const now = (q.get() as Any)?.value as unknown;
    if (typeof now === "bigint") { const u = unit(now); if (now / u > BigInt(at)) db.prepare("UPDATE _cf_METADATA SET value = ? WHERE key = 1").run(BigInt(at) * u); set = true; }
  }
  const list = join(dirname(dirname(p)), "metadata.sqlite");
  for (const m of [list, join(dirname(p), "metadata.sqlite")].filter((f) => existsSync(f))) {
    const a = new DatabaseSync(m);
    try {
      if (!has(a, "_cf_ALARM")) continue;
      const q = a.prepare("SELECT scheduled_time AS t FROM _cf_ALARM WHERE actor_id = ?"); q.setReadBigInts(true);
      const t = (q.get(basename(p, ".sqlite")) as Any)?.t as unknown;
      if (typeof t === "bigint") { const u = unit(t); if (t / u > BigInt(at)) a.prepare("UPDATE _cf_ALARM SET scheduled_time = ? WHERE actor_id = ?").run(BigInt(at) * u, basename(p, ".sqlite")); set = true; } else set = false;
    } finally { a.close(); }
  }
  return set;
}

function plant(): void {
  const now = Date.now();
  const meta = stores().filter((p) => basename(p) === "metadata.sqlite");
  for (const m of meta.slice(0, 1)) { const db = new DatabaseSync(m); console.log(`     alarms kept in ${basename(dirname(m))}/metadata.sqlite: ${JSON.stringify(db.prepare("SELECT sql FROM sqlite_master").all()).slice(0, 400)}`); db.close(); }
  const before: Record<string, { rows: Row[]; armed: boolean; tenant?: number }> = {};
  const sql = readFileSync("packages/lib/migrations/actor/0003-coalesced.sql", "utf8");
  let natural = 0, all = 0, kept = 0, wrong = 0;
  const planted: string[] = [];
  for (const p of stores()) {
    if (basename(p) === "metadata.sqlite") continue;
    const db = new DatabaseSync(p);
    try {
      if (!has(db, "actor_queue")) continue;
      if (migrated(db)) { say(false, `${nameOf(p)} has the new queue before the upgrade`); continue; }
      const was = db.prepare(OLD).all() as unknown as Row[];
      natural += was.length;
      const add = (type: string, payload: string, priority: number, scheduled: number, o: { attempts?: number; claimedAt?: number; what: string }): void => {
        db.prepare("INSERT INTO actor_queue (type, payload, priority, scheduled, attempts, claimedAt, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?)").run(type, payload, priority, scheduled, o.attempts ?? 0, o.claimedAt ?? null, now);
        planted.push(o.what);
      };
      const bare = (type: string): string => JSON.stringify({ type });
      // What waited already, asked for twice more: at the same time, and half an hour later.
      for (const r of new Map(was.map((r) => [keyOf(r), r])).values()) {
        add(r.type, r.payload, r.priority, r.scheduled, { what: "identical" });
        add(r.type, r.payload, r.priority, r.scheduled + 30 * MIN, { what: "identical, later" });
      }
      let tenant: number | undefined;
      if (has(db, "archived_backfill") && has(db, "repos")) {
        // A message that asks for itself again: one page of the organization's repositories a run.
        tenant = Number((db.prepare("SELECT COUNT(*) AS n FROM repos").get() as Any).n);
        if (tenant > 0) {
          db.exec("INSERT OR REPLACE INTO archived_backfill (id, after) VALUES (1, 0)");
          add("directory/archived", bare("directory/archived"), 1, now - HOUR, { what: "asks for itself again" });
          add("directory/archived", bare("directory/archived"), 1, now - HOUR, { what: "identical" });
        }
      } else if (has(db, "refs") && has(db, "issues") && has(db, "pulls")) {
        for (let i = 0; i < 3; i++) add("issues/sweep", bare("issues/sweep"), 1, now - HOUR, { what: "overdue, identical" });
        add("pulls/sweep", bare("pulls/sweep"), 1, now - 24 * HOUR, { what: "overdue" });
        add("merge/sweep", bare("merge/sweep"), 1, now - HOUR, { attempts: 5, what: "on its last attempt, and works" });
        add("decisions/sweep", bare("decisions/sweep"), 1, now - HOUR, { attempts: 1, claimedAt: now - HOUR, what: "claimed when the server stopped" });
        add("walk/last", bare("walk/last"), 1, now - HOUR, { attempts: 5, what: "on its last attempt, and fails" });
      }
      const rows = db.prepare(OLD).all() as unknown as Row[];
      const due = rows.filter((r) => r.claimedAt === null).map((r) => r.scheduled);
      const armed = due.length === 0 || arm(p, db, Math.min(...due));
      before[p] = { rows, armed, ...(tenant === undefined ? {} : { tenant }) };
      all += rows.length;
    } finally { db.close(); }
    // The migration itself, on a copy: the same messages, at the same times, and nothing else.
    const want = wanted(before[p]!.rows);
    copied(p, (c) => {
      c.exec(sql);
      const got = new Map((c.prepare("SELECT type, payload, scheduled, latest, attempts, heldUntil FROM actor_queue").all() as Any[]).map((r) => [keyOf(r), r]));
      const off = want.filter((w) => { const g = got.get(keyOf(w)); return g === undefined || g.scheduled !== w.scheduled || g.latest !== w.latest || g.attempts !== w.attempts || g.heldUntil !== w.heldUntil; });
      kept += got.size;
      if (off.length > 0 || got.size !== want.length) { wrong++; say(false, `${nameOf(p)}: ${String(want.length)} messages wanted, ${String(got.size)} there, ${String(off.length)} wrong: ${tally(off.map((w) => w.type))}`); }
    });
  }
  writeFileSync(file, JSON.stringify(before));
  console.log(`     planted: ${tally(planted)}`);
  console.log(`     objects with a queue: ${String(Object.keys(before).length)}; messages waiting by themselves: ${String(natural)}; with what was planted: ${String(all)} rows; ${String(Object.values(before).filter((b) => !b.armed).length)} objects whose alarm couldn't be moved`);
  say(wrong === 0 && all > 0, `the migration on a copy of every object: ${String(all)} rows become ${String(kept)} messages, ${String(wrong)} objects wrong`);
}

const NEW = "SELECT type, payload, scheduled, latest, attempts, heldUntil FROM actor_queue";
/** Messages an object should have run by `by`: due, and not held with their lane. */
function overdue(rows: readonly Any[], by: number): Any[] {
  const held = new Map<string, number>();
  const lane = (r: Any): string => String(r.type).split("/")[0]!;
  for (const r of rows) if (r.heldUntil !== null) held.set(lane(r), Math.max(held.get(lane(r)) ?? 0, r.heldUntil));
  return rows.filter((r) => r.scheduled <= by && (held.get(lane(r)) ?? 0) <= by);
}

async function settle(): Promise<void> {
  const start = Date.now();
  let left: string[] = [];
  while (Date.now() - start < 240_000) {
    left = [];
    for (const p of stores()) {
      if (basename(p) === "metadata.sqlite") continue;
      try { copied(p, (db) => { if (has(db, "actor_queue")) for (const r of migrated(db) ? overdue(db.prepare(NEW).all(), Date.now() - 2000) : overdue(db.prepare(OLD).all(), Date.now() - 2000)) left.push(`${basename(dirname(p))} ${migrated(db) ? "" : "(not woken) "}${String(r.type)}`); }); } catch { /* copied while it was written: the next look has it */ }
    }
    if (left.length === 0) break;
    await new Promise((r) => setTimeout(r, 5000));
  }
  console.log(`     waited ${String(Math.round((Date.now() - start) / 1000))} s for what was due; still due: ${tally(left)}`);
}

function report(): void {
  // A type queued with `replace` takes its time from its own mark, in place of any waiting: a later time planted on it goes.
  const replaced = new Set([...execFileSync("git", ["grep", "-h", "-A4", "QueueSql.replace", "--", "apps"], { encoding: "utf8" }).matchAll(/type: "([a-z-]+\/[a-z-]+)"/g)].map((m) => m[1]!));
  const before = JSON.parse(readFileSync(file, "utf8")) as Record<string, { rows: Row[]; armed: boolean; tenant?: number }>;
  const lines = log === undefined ? [] : readFileSync(log, "utf8").split("\n");
  const dropped = lines.flatMap((l) => { const m = /DROPPED \S+ queue .*?: ([a-z-]+\/[a-z-]+) #/.exec(l); return m === null ? [] : [m[1]!]; });
  const end = statSync(file.replace(/\.json$/, ".halt")).mtimeMs;
  const missing: string[] = [], later: string[] = [], stuck: string[] = [], ran: string[] = [], changed: string[] = [], touched: string[] = [];
  let woken = 0, asleep = 0, waiting = 0, messages = 0;
  for (const [was, b] of Object.entries(before)) {
    const p = was, want = wanted(b.rows);
    if (!existsSync(p)) { say(false, `${nameOf(p)} is gone, with ${String(want.length)} messages`); continue; }
    copied(p, (db) => {
      if (!migrated(db)) {
        asleep++;
        const rows = db.prepare(OLD).all() as unknown as Row[];
        if (JSON.stringify(rows) !== JSON.stringify(b.rows)) touched.push(nameOf(p));
        return;
      }
      woken++; messages += want.length;
      const rows = db.prepare(NEW).all() as Any[], now = new Map(rows.map((r) => [keyOf(r), r]));
      let left = 0, done = 0;
      for (const w of want) {
        const g = now.get(keyOf(w));
        if (g === undefined) {
          done++;
          if (w.scheduled > end) missing.push(w.type); else if (w.latest !== null && w.latest > end && !replaced.has(w.type)) later.push(w.type); else ran.push(w.type);
          continue;
        }
        left++;
        if (g.scheduled !== w.scheduled) (w.scheduled <= end ? ran : changed).push(w.type);
      }
      waiting += left;
      for (const r of overdue(rows, end - 15_000)) stuck.push(`${nameOf(p)} ${String(r.type)}`);
      if (want.length > 0) console.log(`     ${nameOf(p)}: ${String(b.rows.length)} rows, ${String(want.length)} messages; after: ${String(left)} of them wait, ${String(done)} done; ${String(rows.length - left)} new`);
      if (b.tenant !== undefined && b.tenant > 0) {
        const c = db.prepare("SELECT after FROM archived_backfill").get();
        say(c === undefined && !now.has("directory/archived {\"type\":\"directory/archived\"}"), `${nameOf(p)}: the message that asks for itself again went through its ${String(b.tenant)} repositories, 4 a run, and ended`);
      }
    });
  }
  console.log(`     objects woken and migrated: ${String(woken)}, with ${String(messages)} messages: ${String(waiting)} wait, the rest done; never woken: ${String(asleep)}`);
  console.log(`     ran: ${tally(ran)}`);
  console.log(`     types queued with replace, whose later time isn't held: ${String(replaced.size)}`);
  console.log(`     not due, and at another time now: ${tally(changed)}`);
  say(woken > 0, "objects migrated while serving");
  say(missing.length === 0, `nothing went before it was due: ${tally(missing)}`);
  say(later.length === 0, `nothing lost the later time it was also asked for: ${tally(later)}`);
  say(stuck.length === 0, `nothing overdue still waits: ${tally(stuck)}`);
  say(touched.length === 0, `an object never woken is as it was: ${tally(touched)}`);
  const fails = Object.entries(before).filter(([p, b]) => b.rows.some((r) => r.type === "walk/last") && existsSync(p) && copied(p, migrated)).length;
  say(dropped.filter((t) => t === "walk/last").length === fails, `each message that fails its last attempt is dropped and logged, once: ${String(dropped.filter((t) => t === "walk/last").length)} of ${String(fails)}`);
  const others = dropped.filter((t) => t !== "walk/last");
  say(others.length === 0, `nothing else was dropped: ${tally(others)}`);
}

if (mode === "plant") plant(); else if (mode === "settle") await settle(); else report();
if (mode !== "settle") console.log(`queue ${mode}: ${String(bad)} failed`);
process.exitCode = bad === 0 ? 0 : 1;

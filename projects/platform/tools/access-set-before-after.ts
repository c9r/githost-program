// The access set's before-and-after (reach 0022): does any account gain or lose a role?
// Whom each counts as (countsAs: an approval by an agent its author made isn't someone else's), and an
// agent's branch limits, are compared with its role. Random Tenants on main's schema; every (account, repository) ranked by main's own reach-sql.ts
// (from git, BASE), then 0022 applied and ranked by the working tree's. Run from githost/apps/repo:
//   node <this file> [worlds] [seed]
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { createRequire, registerHooks } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { DatabaseSync } from "node:sqlite";

const BASE = process.env["BASE"] ?? "origin/main";
registerHooks({
  load(url, context, next) {
    if (url.endsWith(".sql"))
      return {
        format: "module",
        shortCircuit: true,
        source: "export default " + JSON.stringify(readFileSync(fileURLToPath(url), "utf8")),
      };
    if (url.endsWith("?base"))
      return {
        format: "module-typescript",
        shortCircuit: true,
        source: execFileSync("git", ["show", BASE + ":apps/repo/src/tenant/reach/reach-sql.ts"], {
          encoding: "utf8",
          maxBuffer: 1 << 26,
        }),
      };
    return next(url, context);
  },
});
const at = (p: string) => pathToFileURL(process.cwd() + "/" + p).href;
const after = await import(at("src/tenant/reach/reach-sql.ts"));
const before = await import(at("src/tenant/reach/reach-sql.ts") + "?base");
const { resolve } = createRequire(process.cwd() + "/package.json");
const aspects = [];
for (const p of [
  "@githost/lib/queue-sql",
  at("src/tenant/tenant-sql.ts"),
  at("src/tenant/directory/directory-sql.ts"),
  "@githost/lib/audit-sql",
]) {
  const m = await import(p.startsWith("@") ? pathToFileURL(resolve(p)).href : p);
  aspects.push(...m.migrations);
}
const schema: { aspect: string; version: number; sql: string }[] = [
  ...aspects,
  ...after.migrations.filter((m: { version: number }) => m.version < 22),
];
let m22: string = after.migrations.find((m: { version: number }) => m.version === 22).sql;
// BREAK="from=>to" edits the conversion, to see the comparison catch it.
for (const edit of (process.env["BREAK"] ?? "").split("||").filter(Boolean)) {
  const [from, to] = edit.split("=>") as [string, string];
  if (!m22.includes(from)) throw new Error("BREAK: not in 0022: " + from);
  m22 = m22.replace(from, to);
}

let state = Number(process.argv[3] ?? 1);
const rnd = (): number => {
  state = (state * 1103515245 + 12345) % 2147483648;
  return state / 2147483648;
};
const pick = <T>(xs: readonly T[]): T => xs[Math.floor(rnd() * xs.length)]!;
const chance = (p: number): boolean => rnd() < p;
const ROLES = ["read", "triage", "write", "maintain", "admin"] as const;
const AGENT = 1099511627776;
const TENANT = 104;

const template = new DatabaseSync(":memory:");
for (const m of schema) template.exec(m.sql);
const base = template.prepare("SELECT sql FROM sqlite_master WHERE sql IS NOT NULL AND name NOT LIKE 'sqlite_%' ORDER BY CASE type WHEN 'table' THEN 0 WHEN 'index' THEN 1 ELSE 2 END, rowid").all() as { sql: string }[];

const shim = (db: DatabaseSync) => ({
  exec(q: string, ...args: (string | number | null)[]) {
    const rows = db.prepare(q).all(...args);
    return { toArray: () => rows, one: () => rows[0], [Symbol.iterator]: () => rows[Symbol.iterator]() };
  },
});

const columns = new Map<string, readonly { name: string; notnull: number; dflt_value: unknown; pk: number; type: string }[]>();
/** A row with what's given, and every other required column at a plain value. */
function put(db: DatabaseSync, table: string, row: Record<string, string | number | null>): void {
  let cols = columns.get(table);
  if (cols === undefined) {
    cols = db.prepare(`PRAGMA table_info(${table})`).all() as never;
    columns.set(table, cols!);
  }
  const full = { ...row };
  for (const c of cols!)
    if (!(c.name in full) && c.notnull === 1 && c.dflt_value === null && c.pk === 0)
      full[c.name] = c.type === "TEXT" ? "x" + String(full["account_id"] ?? full["repo_id"] ?? 0) : 0;
  const names = Object.keys(full);
  db.prepare(`INSERT OR IGNORE INTO ${table} (${names.join(",")}) VALUES (${names.map(() => "?").join(",")})`).run(...Object.values(full));
}

const seen = { pairs: 0, some: 0, made: 0, all: 0, byRank: [0, 0, 0, 0, 0, 0] };
let wrong = 0;
const worlds = Number(process.argv[2] ?? 500);
for (let w = 0; w < worlds; w++) {
  const db = new DatabaseSync(":memory:");
  db.exec("PRAGMA foreign_keys = OFF");
  for (const { sql } of base) db.exec(sql);
  const org = chance(0.75);
  db.exec("INSERT INTO audit_act (id, head) VALUES (1, '{}')");
  put(db, "tenant", { tenant_id: TENANT, kind: org ? "Organization" : "User", epoch: 1 });
  put(db, "accounts", { account_id: TENANT, kind: org ? "Organization" : "User", login: "t" });
  const people = [101, 102, 103, ...(org ? [] : [TENANT])];
  if (org) for (const id of people) if (chance(0.7)) put(db, "members", { account_id: id, role: chance(0.4) ? "owner" : "member" });
  if (org) put(db, "base", { id: 1, role: chance(0.25) ? null : pick(ROLES) });
  db.prepare("UPDATE base SET role = ?").run(chance(0.25) ? null : pick(ROLES));
  const repos = [501, 502, 503, 504, 505];
  for (const id of repos) put(db, "repos", { repo_id: id, owner_id: TENANT, name: "r" + String(id), visibility: chance(0.2) ? "public" : "private" });
  if (org) for (const id of [1, 2]) put(db, "teams", { team_id: id, slug: "t" + String(id), name: "t" + String(id) });
  if (org) for (const t of [1, 2]) for (const r of repos) if (chance(0.3)) put(db, "team_grants", { repo_id: r, team_id: t, role: pick(ROLES) });
  const chains = new Map<number, number[]>();
  const n = 1 + Math.floor(rnd() * 8);
  for (let i = 0; i < n; i++) {
    const id = AGENT + i * 1024 + 1;
    const above = [...chains.keys()];
    const maker = above.length > 0 && chance(0.6) ? pick(above) : null;
    const ofTenant = maker === null ? chance(0.6) : undefined;
    const chain = maker === null ? [pick(people)] : [maker, ...chains.get(maker)!];
    chains.set(id, chain);
    const home: boolean = ofTenant ?? (db.prepare("SELECT 1 FROM accounts WHERE account_id = ? AND owner_id = ?").all(maker, TENANT).length > 0);
    const limits = chance(0.35) ? null : JSON.stringify({
      scopes: pick([{ contents: "write" }, { contents: "read" }, { contents: "write", administration: "write" }]),
      repos: chance(0.5) ? "all" : repos.filter(() => chance(0.5)),
      refs: null, paths: null, expiresAt: null, makesRepos: chance(0.3),
    });
    if (home) {
      put(db, "accounts", { account_id: id, kind: "Bot", login: "a" + String(i), owner_id: TENANT, chain: JSON.stringify(chain) });
      put(db, "agent_grants", { account_id: id, version: 1, limits });
    }
    if (maker !== null) {
      const l = limits === null ? null : JSON.parse(limits).repos;
      put(db, "made_agents", { account_id: id, anchor_id: chain.filter((c) => c >= AGENT).at(-1)!, chain: JSON.stringify(chain), repos: home || l === null || l === "all" ? null : JSON.stringify(l), seen_at: home ? null : 5 });
    }
    for (const r of repos) {
      if (chance(0.2)) put(db, "access", { repo_id: r, account_id: id, role: pick(ROLES), refs: chance(0.3) ? '["refs/heads/x"]' : null, paths: null });
      if (chance(0.1)) put(db, "shut_out", { repo_id: r, account_id: id });
      // Making one gives its maker admin there, and taking that away keeps it out.
      if (chance(0.06)) {
        put(db, "agent_made_repos", { agent_id: id, repo_id: r });
        if (chance(0.8)) put(db, "access", { repo_id: r, account_id: id, role: "admin" });
        else put(db, "shut_out", { repo_id: r, account_id: id });
      }
    }
    if (org && chance(0.3)) put(db, "members", { account_id: id, role: "member" });
    if (org && chance(0.3)) put(db, "team_members", { team_id: pick([1, 2]), account_id: id });
  }
  for (const id of people) for (const r of repos) if (chance(0.2)) put(db, "access", { repo_id: r, account_id: id, role: pick(ROLES) });
  db.exec("DELETE FROM audit_act");

  const subjects: (readonly number[])[] = [...people.map((p) => [p]), ...[...chains].map(([id, c]) => [id, ...c])];
  const names = (id: number): readonly number[] | null => {
    const m = db.prepare("SELECT repos, seen_at AS s FROM made_agents WHERE account_id = ?").get(id) as { repos: string | null; s: number | null } | undefined;
    if (m !== undefined && m.s !== null) return m.repos === null ? null : JSON.parse(m.repos);
    const g = db.prepare("SELECT limits FROM agent_grants WHERE account_id = ?").get(id) as { limits: string | null } | undefined;
    const l = g?.limits == null ? null : JSON.parse(g.limits).repos;
    return Array.isArray(l) ? l : null;
  };
  // A repository its grant doesn't name is refused by the grant (can.ts) before and after.
  const usable = new Map(subjects.map((s) => [s[0]!, names(s[0]!)]));
  const limitsOf = (mod: typeof before, r: number, id: number, effective: number): string | null => {
    const row = db.prepare("SELECT refs FROM access WHERE repo_id = ? AND account_id = ?").get(r, id) as { refs: string | null } | undefined;
    if (effective < 3 || row?.refs == null) return null;
    return mod.rankOn(shim(db), r, id, { public: true, direct: false }) >= 3 ? null : row.refs;
  };
  // BASE's reach-ops.ts countsAs, over its own inherits and rankOn.
  const countedBefore = (r: number, s: readonly number[]): number =>
    Math.max(0, s.findIndex((id, i) => !before.inherits(s, i) || before.rankOn(shim(db), r, id, { public: false, direct: true }) > 0));
  const snap = (mod: typeof before) => subjects.map((s) => repos.map((r) => {
    const u = usable.get(s[0]!);
    if (u != null && !u.includes(r)) return "unusable";
    const rank: number = mod.chainRankOn(shim(db), r, s, { public: false, direct: true });
    if (rank === 0) return "0";
    const at: number = mod === before ? countedBefore(r, s) : mod.countsAt(shim(db), r, s);
    return String(rank) + " counts as " + String(s[at]) + (s[0]! >= AGENT ? " " + String(limitsOf(mod, r, s[0]!, rank)) : "");
  }));
  const was = snap(before);
  const facts = ["tenant", "base", "members", "team_members", "team_grants", "access", "shut_out", "agent_made_repos", "agent_grants", "made_agents"].map((t) => [t, db.prepare("SELECT * FROM " + t).all()] as const);
  db.exec("BEGIN");
  db.exec(m22);
  db.exec("COMMIT");
  const is = snap(after);
  seen.all += (db.prepare("SELECT COUNT(*) AS n FROM agent_all").get() as { n: number }).n;
  subjects.forEach((s, i) => repos.forEach((r, j) => {
    const a = was[i]![j]!;
    if (a === "unusable") return;
    seen.pairs++;
    const rank = Number(a[0]);
    if (s[0]! >= AGENT) seen.byRank[rank]!++;
    if (rank > 0) seen.some++;
    if (s.length > 2) seen.made++;
    if (a === is[i]![j]) return;
    wrong++;
    if (wrong > 3) return;
    console.log("world", w, "repo", r, "account and chain", s.join(">"), "before", a, "after", is[i]![j]);
    if (wrong === 1) for (const [t, rows] of facts) console.log(t, JSON.stringify(rows));
  }));
  db.close();
}
console.log(JSON.stringify({ worlds, wrong, ...seen }));
process.exitCode = wrong === 0 ? 0 : 1;

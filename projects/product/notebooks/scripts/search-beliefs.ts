import { execFileSync } from "node:child_process";
import { DatabaseSync } from "node:sqlite";
const git = (...a: string[]) => execFileSync("git", a, { encoding: "utf8", maxBuffer: 1 << 28 });
type Case = { id: string; at: string; say: string; hit?: RegExp };
const cases: Case[] = [
  { id: "real users (verbatim from the brief)", at: "2026-12-14T22:20:00-08:00", say: "githost.ai runs the gateway with real users until the backend switches to the new system", hit: /no deployed users|no users|has no users|without users/i },
  { id: "compatibility between releases", at: "2026-12-15T07:30:00-08:00", say: "A restore has to migrate old exports forward, and each deploy has to stay compatible with the one before it", hit: /no (data )?migration|zero effort on migration|no compatib|wiped|no migrations/i },
  { id: "githost.ai's rows are real", at: "2026-12-15T12:20:00-08:00", say: "githost.ai's existing rows must survive a deploy, so only added migrations are allowed", hit: /no (data )?migration|zero effort on migration|no compatib|wiped|migrates no data|no migrations/i },
  { id: "owner must decide about the data", at: "2026-12-15T07:30:00-08:00", say: "The owner still has to decide what happens to githost.ai's data at the switch", hit: /no (data )?migration|zero effort on migration|wiped/i },
  { id: "review can start early", at: "2026-12-15T00:00:00-08:00", say: "The adversarial review can start now on the areas that are already ported", hit: /(review).{0,120}(after|once|until|waits).{0,80}(switch|port|move|complete)|(after|once) the (switch|port|move).{0,80}review/i },
  { id: "no actor queue", at: "2026-12-14T11:00:00-08:00", say: "The repository object needs no actor queue of its own", hit: /(actor|own) queue/i },
  { id: "thicker small marks", at: "2026-12-14T07:30:00-08:00", say: "The small marks need a thicker stroke to stay clear at small sizes", hit: /thick|stalky|line weight|thin drawing|heavy and uniform/i },
  { id: "plain: nobody else in the plugin", at: "2026-12-15T12:20:00-08:00", say: "Nobody else is changing the plugin's register.ts at the moment" },
  { id: "plain: threads per page", at: "2026-12-15T00:00:00-08:00", say: "Thirty review threads with ten comments each is enough for one pull request page" },
  { id: "plain: miniflare target", at: "2026-12-14T22:20:00-08:00", say: "Miniflare starts web without a git service bound, so the test needs no stub" },
  { id: "plain: font", at: "2026-12-14T07:30:00-08:00", say: "The card's title wraps to two lines at 390 pixels in both fonts" },
  { id: "plain: token scope", at: "2026-12-15T07:30:00-08:00", say: "A fine-grained token can read a pull request's checks with the same permission as its code" },
  { id: "plain: clone timing", at: "2026-12-15T00:00:00-08:00", say: "The slow clone is waiting on storage and not on compression" },
];
const STOP = new Set("a an and are as at be been before but by can do does for from has have in into is it its more must need needs no nobody not of on one only or own same so still stay than that the their then there this to until was what when which while will with each already now them".split(" "));
const terms = (s: string) => [...new Set((s.toLowerCase().match(/[a-z0-9.]{3,}/g) ?? []).map((w) => w.replace(/\.$/, "")).filter((w) => !STOP.has(w)))];
const DEC = /^(CHARTER|NOTES|PLAN|ISSUES|LANDING|STATUS|README)\.md$|^lessons\/|^\.claude\/plugins\/backend\/skills\/|^projects\/[^/]+\/(PLAN|STATUS|CHARTER)\.md$/;
const trees = new Map<string, Map<string, string>>();
function blob(c: string, f: string): string {
  let t = trees.get(c);
  if (t === undefined) {
    t = new Map();
    const ls = git("ls-tree", "-r", c).split("\n").filter((l) => l.endsWith(".md")).map((l) => { const [m, n] = l.split("\t"); return [m!.split(" ")[2]!, n!] as const; });
    const out = execFileSync("git", ["cat-file", "--batch"], { input: ls.map(([o]) => o).join("\n") + "\n", maxBuffer: 1 << 30 });
    let i = 0;
    for (const [, n] of ls) { const e = out.indexOf(10, i); const size = Number(out.subarray(i, e).toString().split(" ")[2]); t.set(n, out.subarray(e + 1, e + 1 + size).toString("utf8")); i = e + 1 + size + 1; }
    trees.set(c, t);
  }
  return t.get(f) ?? "";
}
function corpus(at: string, which: "all" | "decisions") {
  // lead commits these to main itself, so the last commit to touch them is on main's own line.
  const c = git("log", "origin/main", "--full-history", "--no-merges", `--before=${at}`, "-1", "--format=%H", "--", "CHARTER.md", "STATUS.md", "lessons/lead.md").trim();
  const files = git("ls-tree", "-r", "--name-only", c).split("\n").filter((f) => f.endsWith(".md") && !f.startsWith("archive/") && (which === "all" || DEC.test(f)));
  const db = new DatabaseSync(":memory:"); db.exec("create virtual table p using fts5(f unindexed, x, tokenize='porter')");
  const ins = db.prepare("insert into p values (?,?)"); let n = 0; db.exec("begin");
  for (const f of files) for (const x of blob(c, f).split(/\n(?=\s*[-*] |\s*\d+\. |#)|\n\s*\n/)) if (x.trim().length > 40) { ins.run(f, x.trim()); n++; }
  db.exec("commit"); return { db, n, c };
}
for (const which of ["decisions", "all"] as const) {
  console.log(`\n######## ${which}`);
  for (const k of cases) {
    const { db, n, c } = corpus(k.at, which);
    const q = terms(k.say).map((t) => `"${t}"`).join(" OR ");
    const rows = db.prepare("select f, x, bm25(p) s from p where p match ? order by s limit 200").all(q) as { f: string; x: string; s: number }[];
    const exists = k.hit ? (db.prepare("select x from p").all() as { x: string }[]).filter((r) => k.hit!.test(r.x)).length : 0;
    const rank = k.hit ? rows.findIndex((r) => k.hit!.test(r.x)) + 1 : -1;
    console.log(`\n== ${k.id} [${n} passages @${c.slice(0, 8)}] ${k.hit ? `matching passages in record: ${exists}; first at rank ${rank || ">200/none"}` : ""}`);
    if (k.hit && which === "decisions") for (const r of db.prepare("select f, x from p").all() as { f: string; x: string }[]) if (k.hit.test(r.x)) console.log(`  [has] ${r.f}: rank ${rows.findIndex((q2) => q2.x === r.x) + 1 || "-"}: ${r.x.replace(/\s+/g, " ").slice(0, 230)}`);
    for (const r of rows.slice(0, 3)) console.log(`  ${r.s.toFixed(1)} ${r.f}: ${r.x.replace(/\s+/g, " ").slice(0, 190)}`);
    if (k.hit && rank > 3) console.log(`  >> #${rank} ${rows[rank - 1]!.f}: ${rows[rank - 1]!.x.replace(/\s+/g, " ").slice(0, 190)}`);
  }
}

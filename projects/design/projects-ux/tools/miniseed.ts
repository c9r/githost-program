// A minimal Projects fixture on the system (projects-ux, 2026-12-15): ines claims the instance, makes
// ines/orbit, and pushes a project with issues in each state, a goal with children, start and due
// dates, a README and orbit's views.yaml. It stands in for seed-system while that can't finish.
//
// Run it as demo-system's seed. In your githost clone, change demo-system's seed path locally to
//   [process.env.SEED_SCRIPT ?? join(root, "scripts/seed-system.ts"), work]
// then: GITHOST=$PWD SEED_SCRIPT=<this file> PORT=<port> GITHOST_STATE_DIR=$TMPDIR/s node scripts/demo-system.ts $TMPDIR/w
// Sign in as ines through the mock IdP: POST /signin/oidc {intent: signin} (redirect manual), GET the
// location + `&mock_user=ines`, GET the callback; its githost_session cookie is the session.
import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { tmpdir } from "node:os";
// GITHOST: your githost clone (its tests/signin/claim.ts claims the instance).
const { claimFirstAdmin } = (await import(
  `${process.env.GITHOST}/tests/signin/claim.ts`
)) as typeof import("../../../../../githost/tests/signin/claim.ts");
const BASE = process.env.BASE!;
const token = await claimFirstAdmin(BASE, process.env.ADMIN_CLAIM!, "ines");
const api = async (method: string, path: string, body?: unknown) => {
  const r = await fetch(BASE + path, { method, headers: { authorization: `Bearer ${token}`, "content-type": "application/json" }, body: body === undefined ? null : JSON.stringify(body) });
  const t = await r.text();
  if (!r.ok) throw new Error(`${method} ${path} -> ${r.status} ${t}`);
  return JSON.parse(t) as { clone_url: string };
};
const made = await api("POST", "/api/v3/user/repos", { name: "orbit", private: true });
const day = (n: number) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
const issue = (front: Record<string, string | number | string[]>, title: string) =>
  `---\n${Object.entries(front).map(([k, v]) => `${k}: ${Array.isArray(v) ? `[${v.join(", ")}]` : v}`).join("\n")}\n---\n\n# ${title}\n\nDone when: it is.\n`;
const GA = "../../../issues/reverse-ga.md";
const files: Record<string, string> = {
  ".githost/config": "status: STATUS.md\nissues: issues/\n",
  "STATUS.md": "# Status\n\nReverse geocoding is on track for the 20th.\n",
  "issues/views.yaml": "# The tabs on orbit's Projects page, in order; the first is where it opens.\n# A view's query is the filter box's text.\nviews:\n  - name: Team backlog\n    query: is:open\n    group: assignee\n  - name: My work\n    layout: table\n    query: is:open assignee:@me\n    sort: due\n  # Triage on Mondays: anything labeled bug that nobody has taken.\n  - name: Bug triage\n    layout: table\n    query: is:open label:bug\n  - name: Launch\n    query: label:launch\n  - name: Due this week\n    layout: table\n    query: is:open due:<=@today+7d\n    sort: due\n  - name: Roadmap\n    layout: roadmap\n    query: has:due\n    group: parent\n    zoom: month\n  - name: Latency\n    query: label:latency\n  - name: Done\n    layout: table\n    query: is:closed\n    sort: updated\n",
  "issues/reverse-ga.md": issue({ state: "doing", rank: 1, assignees: ["ines"], labels: ["launch"], start: day(-21), due: day(7) }, "Reverse geocoding GA"),
  "issues/launch-note.md": issue({ state: "todo", rank: 1, assignees: ["ines"], labels: ["launch"], due: day(-1) }, "Write the launch note"),
  "projects/geocoding/STATUS.md": "# Geocoding\n\nForward lookups are live at 38 ms p95.\n",
  "projects/geocoding/issues/README.md": "# Geocoding\n\nFrom a point to the place a person would name.\n",
  "projects/geocoding/issues/radius.md": issue({ state: "doing", rank: 2, assignees: ["ines"], labels: ["api"], parent: GA, start: day(-12), due: day(4) }, "Radius search for reverse lookups"),
  "projects/geocoding/issues/antimeridian.md": issue({ state: "todo", rank: 3, labels: ["bug"], parent: GA, start: day(-3), due: day(9) }, "Handle negative longitudes across the antimeridian"),
  "projects/geocoding/issues/tiles.md": issue({ state: "blocked", rank: 4, labels: ["latency"], parent: GA, due: day(6) }, "Warm the tile cache before peak"),
  "projects/geocoding/issues/p95.md": issue({ state: "done", rank: 5, labels: ["latency"], start: day(-20), due: day(-15) }, "Measure p95 on staging"),
};
const dir = mkdtempSync(join(tmpdir(), "orbit-"));
for (const [p, c] of Object.entries(files)) { mkdirSync(dirname(join(dir, p)), { recursive: true }); writeFileSync(join(dir, p), c); }
const git = (...a: string[]) => execFileSync("git", ["-C", dir, "-c", "user.name=ines", "-c", "user.email=ines@claim.test", ...a], { stdio: "pipe" }).toString();
git("init", "-q", "-b", "main"); git("add", "."); git("commit", "-qm", "Start the orbit program");
const u = new URL(made.clone_url, BASE); u.username = "ines"; u.password = token;
git("push", "-q", u.toString(), "HEAD:main");
console.log("SEEDED ines", token);

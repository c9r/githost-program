#!/usr/bin/env node
// ROOT/tools/dogfood-setup.mjs --owner LOGIN [--lead NAME] [--maintainers a,b] [--agents c,d] [--shadow]
//
// The one-time setup after `dogfood.sh install` (LANDING-ON-GITHOST.md sections 2, 3 and 7), run
// by lead, outside the agent sandbox, from ROOT's copy only (never an agent's folder or a program
// checkout), with the administrator token (ROOT/secrets/acceptance-token, or GITHOST_TOKEN). Every
// step checks first and only makes what's missing, so it is safe to run again, and running it
// again without --shadow is the cutover's "protection with the queue on".
//   1. The owner: a person, a site administrator (made with a token in ROOT/secrets/owner-token
//      if they don't exist yet), recorded as OWNER in dogfood.env.
//   2. Org `program` (base role read), the owner its owner; teams `agents` and `maintainers`.
//   3. Repository `program/githost`, private; `agents` write, `maintainers` maintain.
//   4. Its content: every branch and tag of githost from 7711 (DOGFOOD_ORIGIN), pushed by the owner,
//      when the repository has no main yet. A main already there is left alone (the sync's job).
//   5. The repository variables gate.yml reads: the toolchains and caches, which must match the
//      runner's GITHOST_RUNNER_ALLOW_WRITE in dogfood.sh run.
//   6. gate.yml on main, checked (it comes with githost fc1dc3dc or later).
//   7. Enrollment (dogfood-enroll.mjs): lead an owner of the org and in `maintainers`, then
//      --maintainers (leads) and --agents. Their tokens go into their own folders, which needs
//      this to run outside the agent sandbox.
//   8. Protection on main: a pull request (no approvals: landers judge their own work), required
//      check `gate` run by githost's runner (app_id 15368), linear history, no force pushes or deletions, admins not enforced (lead's
//      break-glass, and the shadow sync's push), and the merge queue (REBASE, one group at a
//      time, 60-minute check timeout). --shadow leaves the queue off, for the shadow day.
// Node built-ins only. selfhost (sh-dogfood), 2026-12-12.
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { ORG, REPO, enroll, instance, say, setEnv } from "./dogfood-lib.mjs";

const args = process.argv.slice(2);
const opt = (k) => {
  const i = args.indexOf(k);
  return i >= 0 ? args[i + 1] : undefined;
};
const list = (k) => (opt(k) ?? "").split(",").filter(Boolean);
const owner = opt("--owner");
if (!owner) {
  console.error("usage: node ROOT/tools/dogfood-setup.mjs --owner LOGIN [--lead NAME] [--maintainers a,b] [--agents c,d] [--shadow]");
  process.exit(2);
}
const lead = opt("--lead") ?? "lead";
const shadow = args.includes("--shadow");
// /api/repos/:repo takes the full name as one segment; /api/v3 takes owner/name.
const R = encodeURIComponent(REPO);

try {
  const I = instance();
  const { api, env, url } = I;
  const me = (await api("GET", "/api/me")).json;
  if (!me.admin) throw new Error(`the token is ${me.name}'s, not an administrator's`);

  // 1. The owner.
  const ownerFile = join(I.root, "secrets/owner-token");
  const o = await api("GET", `/api/admin/accounts/${owner}`, null, { ok: [200, 404] });
  if (o.status === 404) {
    const t = (await api("POST", "/api/principals", { name: owner, kind: "human", admin: true })).json.token;
    writeFileSync(ownerFile, `${t}\n`, { mode: 0o600 });
    say(`${owner}: made, a site administrator; their token is in ${ownerFile} (sign in with it, then link a provider)`);
  } else {
    if (o.json.type !== "User" || !o.json.siteAdmin) throw new Error(`${owner} exists but isn't a person who is a site administrator`);
    // A token this script wrote that no longer works (after a restore, nobody's does): a new one.
    // An owner without the file (they claimed the instance themselves) is left alone.
    const kept = existsSync(ownerFile) ? readFileSync(ownerFile, "utf8").trim() : null;
    if (kept && (await api("GET", "/api/me", null, { ok: [200, 401], auth: `Bearer ${kept}` })).status === 401) {
      const t = (await api("POST", `/api/principals/${owner}/token`)).json.token;
      writeFileSync(ownerFile, `${t}\n`, { mode: 0o600 });
      say(`${owner}: exists; the token in ${ownerFile} no longer worked, so it has a new one`);
    } else say(`${owner}: exists`);
  }
  setEnv(I.root, "OWNER", owner);
  env.OWNER = owner;

  // 2. The org and its teams.
  if ((await api("GET", `/api/orgs/${ORG}`, null, { ok: [200, 404] })).status === 404) {
    await api("POST", "/api/orgs", { login: ORG, baseRole: "read" });
    say(`org ${ORG}: made`);
  } else say(`org ${ORG}: exists`);
  await api("PUT", `/api/admin/orgs/${ORG}/members/${owner}`, { role: "owner" });
  const teams = new Set((await api("GET", `/api/orgs/${ORG}/teams`)).json.map((t) => t.slug));
  for (const slug of ["agents", "maintainers"]) {
    if (!teams.has(slug)) await api("POST", `/api/orgs/${ORG}/teams`, { name: slug, slug });
    say(`team ${slug}: ${teams.has(slug) ? "exists" : "made"}`);
  }

  // 3. The repository and its team grants.
  let repo = await api("GET", `/api/repos/${R}`, null, { ok: [200, 404] });
  if (repo.status === 404) {
    await api("POST", "/api/repos", { name: "githost", owner: ORG, visibility: "private" });
    repo = await api("GET", `/api/repos/${R}`);
    say(`${REPO}: made`);
  } else say(`${REPO}: exists`);
  await api("PUT", `/api/repos/${R}/teams/agents`, { role: "write" });
  await api("PUT", `/api/repos/${R}/teams/maintainers`, { role: "maintain" });
  say(`${REPO}: agents write, maintainers maintain`);

  // 4. The content, once.
  const refs = (await api("GET", `/api/repos/${R}/refs`)).json;
  const hasMain = JSON.stringify(refs).includes("refs/heads/main");
  if (!hasMain) {
    if (!existsSync(ownerFile)) throw new Error(`${REPO} is empty and there is no ${ownerFile} to push its content with`);
    const ownerToken = readFileSync(ownerFile, "utf8").trim();
    const origin = process.env.DOGFOOD_ORIGIN || "http://127.0.0.1:7711/git/githost.git";
    const tmp = mkdtempSync(join(I.root, "import-"));
    try {
      const t0 = Date.now();
      execFileSync("git", ["clone", "-q", "--bare", origin, tmp], { stdio: "inherit" });
      const u = new URL(repo.json.url);
      u.username = owner;
      u.password = ownerToken;
      execFileSync("git", ["-C", tmp, "push", "-q", u.toString(), "refs/heads/*:refs/heads/*", "refs/tags/*:refs/tags/*"], { stdio: "inherit" });
      const n = execFileSync("git", ["-C", tmp, "for-each-ref", "--format=x"], { encoding: "utf8" }).split("\n").filter(Boolean).length;
      say(`${REPO}: imported ${n} branches and tags from ${origin} in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  } else say(`${REPO}: has main already; not importing`);

  // 5. Variables (configuration, not secrets: paths only).
  const cache = env.CACHE;
  const vars = {
    CARGO_HOME: `${cache}/cargo`,
    RUSTUP_HOME: process.env.RUSTUP_HOME || join(homedir(), ".rustup"),
    CARGO_TARGET_DIR: `${I.root}/ci-target`,
    PNPM_STORE: `${cache}/pnpm-store`,
    XDG_CACHE_HOME: `${cache}/xdg`,
  };
  for (const [name, value] of Object.entries(vars)) {
    const v = await api("GET", `/api/v3/repos/${REPO}/actions/variables/${name}`, null, { ok: [200, 404] });
    if (v.status === 404) await api("POST", `/api/v3/repos/${REPO}/actions/variables`, { name, value });
    else if (v.json.value !== value) await api("PATCH", `/api/v3/repos/${REPO}/actions/variables/${name}`, { value });
  }
  say(`variables: ${Object.entries(vars).map(([k, v]) => `${k}=${v}`).join(" ")}`);

  // 6. gate.yml.
  const g = await api("GET", `/api/v3/repos/${REPO}/contents/.github/workflows/gate.yml?ref=main`, null, { ok: [200, 404] });
  if (g.status === 404) throw new Error(`main has no .github/workflows/gate.yml: dogfood needs githost fc1dc3dc or later on main`);
  say(`gate.yml: on main`);

  // 7. Enrollment.
  await enroll(I, lead, { team: "maintainers", orgOwner: true });
  for (const m of list("--maintainers")) await enroll(I, m, { team: "maintainers" });
  for (const a of list("--agents")) await enroll(I, a, { team: "agents" });

  // 8. Protection.
  const GITHOST_RUNNER_APP = 15368;
  const rule = {
    required_pull_request_reviews: { required_approving_review_count: 0, dismiss_stale_reviews: false },
    // `gate` counts only when githost's runner ran it (GitHub's app_id; 15368 is githost's runner,
    // githost 6e71ee80 or later). By name alone, any agent could post its own green `gate`.
    required_status_checks: { strict: false, checks: [{ context: "gate", app_id: GITHOST_RUNNER_APP }] },
    enforce_admins: false,
    required_linear_history: true,
    allow_force_pushes: false,
    allow_deletions: false,
    ...(shadow
      ? {}
      : {
          merge_queue: {
            check_response_timeout_minutes: 60,
            grouping_strategy: "ALLGREEN",
            max_entries_to_build: 1,
            max_entries_to_merge: 1,
            min_entries_to_merge: 1,
            min_entries_to_merge_wait_minutes: 0,
            merge_method: "REBASE",
          },
        }),
  };
  await api("PUT", `/api/repos/${R}/branches/main/protection`, rule);
  const ruleset = (await api("GET", `/api/repos/${R}/rules/branches/main`)).json;
  // An instance older than 6e71ee80 ignores app_id and would require `gate` by name alone: refuse.
  const witnessed = ruleset
    .filter((r) => r.type === "required_status_checks")
    .flatMap((r) => r.parameters?.required_status_checks ?? [])
    .some((c) => c.context === "gate" && c.integration_id === GITHOST_RUNNER_APP);
  if (!witnessed)
    throw new Error(`main requires gate by name only, not from githost's runner: this instance is older than githost 6e71ee80. Upgrade dogfood (dogfood.sh upgrade TAG SHA) to a release with it, then rerun.`);
  const rules = ruleset.map((r) => r.type);
  say(`main: ${rules.join(", ")}${shadow ? " (shadow: no queue; run again without --shadow at cutover)" : ""}`);
  say(`done: ${url}/${REPO}`);
} catch (e) {
  console.error(`dogfood-setup: ${e.message}`);
  process.exit(1);
}

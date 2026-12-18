// Walk the secrets Settings pages (parity row #5) in a real browser on a running githost, as each kind of
// person: ines, at her own level (Codespaces); olga, owner of the org lumen (Codespaces and Actions); remy,
// an admin of ines/orbit who doesn't own it (Actions and Codespaces). Each adds a secret, refuses a bad one
// (the value is asked for again), updates it (new value and a selection), and deletes it. An agent's prefill
// link is followed, and saving from it replies on the issue. Every request the browser sends, and every answer,
// is searched for the made-up values: a value must leave the browser sealed. Screenshots per step,
// at 1440 light, 1440 dark and 390 (narrow) light and dark.
//
//   GITHOST=<githost clone> node walk.ts             (starts githost with serve:system and a mock IdP)
//
// Needs $PROGRAM_BROWSER, and playwright-core where Node resolves it (GITHOST's node_modules).
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { createInterface } from "node:readline";

const ROOT = process.env.GITHOST!;
const PORT = Number(process.env.PORT ?? 8961);
const BASE = `http://127.0.0.1:${PORT}`;
const SHOTS = process.env.SHOTS ?? join(process.env.TMPDIR!, "secrets-shots");
mkdirSync(SHOTS, { recursive: true });
const CLAIM = randomBytes(24).toString("base64url");
const { claimIdp, claimFirstAdminSession, signInByLink } = (await import(join(ROOT, "tests/signin/claim.ts"))) as typeof import("../../../../githost/tests/signin/claim.ts");
const { chromium } = createRequire(join(ROOT, "apps/web/package.json"))("playwright-core") as typeof import("playwright-core");

console.log("starting the mock IdP");
const idp = await claimIdp(BASE, ["ada", "ines", "olga", "remy"]);
console.log("starting serve:system on", PORT);
const child = spawn("pnpm", ["serve:system"], {
  cwd: ROOT,
  env: { ...process.env, ...idp.env, GITHOST_RUNNER_ALLOW_UNISOLATED: "1", GITHOST_RUNNER_NETWORK: "1", PORT: String(PORT), ADMIN_CLAIM: CLAIM, ACCEPTANCE_TOKEN: "walk" },
  stdio: ["ignore", "pipe", "pipe"],
  detached: true,
});
const stop = () => {
  try {
    process.kill(-child.pid!, "SIGTERM");
  } catch {}
  void idp.close();
};
process.on("exit", stop);
const { createWriteStream } = await import("node:fs");
const serveLog = createWriteStream(join(SHOTS, "serve.log"));
child.stderr!.pipe(serveLog);
await new Promise<void>((ok, no) => {
  const t = setTimeout(() => no(new Error("serve: no ready line")), 7_000_000);
  createInterface({ input: child.stdout! }).on("line", (l) => {
    serveLog.write(l + "\n");
    if (l.includes("ready")) {
      clearTimeout(t);
      ok();
    }
  });
  child.on("exit", (c) => no(new Error(`serve exited ${c}`)));
});
console.log("serve ready at", BASE);

async function api<T>(method: string, path: string, token: string, body?: unknown): Promise<T> {
  const r = await fetch(BASE + path, {
    method,
    headers: { authorization: `Bearer ${token}`, accept: "application/json", ...(body === undefined ? {} : { "content-type": "application/json" }) },
    body: body === undefined ? null : JSON.stringify(body),
  });
  const t = await r.text();
  if (!r.ok) throw new Error(`${method} ${path}: ${r.status} ${t}`);
  return (t === "" ? null : JSON.parse(t)) as T;
}

// ---- Seed: ada claims the instance; ines, olga and remy sign in by ada's links.
const ada = await claimFirstAdminSession(BASE, CLAIM, "ada");
async function person(login: string) {
  await api("POST", "/api/v3/admin/users", ada.session, { login });
  const { url } = await api<{ url: string }>("POST", "/api/admin/signin/links", ada.session, { login });
  return signInByLink(BASE, url, login, login);
}
const ines = await person("ines");
const olga = await person("olga");
const remy = await person("remy");
await api("POST", "/api/v3/user/repos", ines.token, { name: "orbit", private: true, auto_init: true });
await api("POST", "/api/v3/user/repos", ines.token, { name: "notes", auto_init: true });
const agent = await api<{ login: string }>("POST", "/api/v3/user/agents", ines.token, { name: "deployer" });
const issue = await api<{ number: number }>("POST", "/api/v3/repos/ines/orbit/issues", ines.token, { title: "Needs the Cloudflare token to deploy" });
await api("POST", "/api/orgs", olga.session, { login: "lumen", fullName: "Lumen", baseRole: "read", owners: ["olga"] });
await api("POST", "/api/v3/orgs/lumen/repos", olga.token, { name: "site", private: true, auto_init: true });
await api("POST", "/api/v3/orgs/lumen/repos", olga.token, { name: "docs", auto_init: true });
await api("PUT", "/api/v3/repos/ines/orbit/collaborators/remy", ines.token, { permission: "admin" });
const invites = await api<{ id: number }[]>("GET", "/api/v3/user/repository_invitations", remy.token);
for (const i of invites) await api("PATCH", `/api/v3/user/repository_invitations/${i.id}`, remy.token);
console.log("seeded: ines (agent", agent.login + "), olga (lumen), remy (admin of ines/orbit), issue #" + issue.number);

// ---- The walk.
const browser = await chromium.connectOverCDP(process.env.PROGRAM_BROWSER!);
const report: string[] = [];
let leaks = 0;
let problems = 0;
const note = (s: string) => {
  console.log(s);
  report.push(s);
};
const expect = (ok: boolean, what: string) => {
  if (!ok) problems++;
  note(`${ok ? "ok  " : "FAIL"} ${what}`);
};

async function walk(who: string, session: string, width: number, scheme: "light" | "dark", pages: { path: string; level: "user" | "organization" | "repository" }[]) {
  const tag = `${width}-${scheme}`;
  const ctx = await browser.newContext({ viewport: { width, height: width < 600 ? 844 : 900 }, colorScheme: scheme });
  await ctx.addCookies([{ name: "githost_session", value: session, url: BASE, httpOnly: true }]);
  const p = await ctx.newPage();
  const values: string[] = [];
  const seen: Promise<void>[] = [];
  p.on("request", (r) => {
    const body = r.postData() ?? "";
    for (const v of values) if ((r.url() + body).includes(v)) (leaks++, note(`LEAK in request ${r.method()} ${r.url()}`));
  });
  p.on("response", (r) =>
    seen.push(
      (async () => {
        const body = await r.text().catch(() => "");
        for (const v of values) if (body.includes(v)) (leaks++, note(`LEAK in answer ${r.url()}`));
      })(),
    ),
  );
  p.on("pageerror", (e) => note(`pageerror ${e.message}`));
  const shot = async (name: string) => {
    await p.evaluate(() => document.fonts.ready.then(() => undefined));
    // The whole page in one frame: the window as tall as the page while it's taken.
    const tall = await p.evaluate(() => document.documentElement.scrollHeight);
    await p.setViewportSize({ width, height: Math.max(width < 600 ? 844 : 900, tall) });
    const c = await ctx.newCDPSession(p);
    const got = new Promise<string>((ok) => c.once("Page.screencastFrame", (e) => ok(e.data)));
    await c.send("Page.startScreencast", { format: "png" });
    writeFileSync(join(SHOTS, `${who}-${name}-${tag}.png`), Buffer.from(await got, "base64"));
    await c.send("Page.stopScreencast");
    await p.setViewportSize({ width, height: width < 600 ? 844 : 900 });
    await c.detach();
    const over = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (over > 0) note(`     ${who} ${name} ${tag}: ${over}px wider than the window`);
  };
  /** The form, once the island that seals the value runs: what's typed before then is never sent. */
  const form = async (path: string) => {
    await p.goto(BASE + path);
    await p.locator('input[name="sealing"]').waitFor({ state: "attached" });
  };
  const flash = async () => (await p.locator(".flash").first().textContent().catch(() => ""))?.replace(/\s+/g, " ").trim() ?? "";

  for (const page of pages) {
    const kind = page.path.includes("actions") ? "actions" : "codespaces";
    const label = `${who} ${page.path} ${tag}`;
    const name = `DEPLOY_TOKEN_${kind.toUpperCase()}`;
    const v1 = `made-up-${who}-${kind}-${tag}-one-${randomBytes(4).toString("hex")}`;
    const v2 = `made-up-${who}-${kind}-${tag}-two-${randomBytes(4).toString("hex")}`;
    const bad = `made-up-${who}-${kind}-${tag}-bad-${randomBytes(4).toString("hex")}`;
    values.push(v1, v2, bad);
    const list = page.path;
    const newPath = page.level === "user" ? `${list}/secrets/new` : `${list}/new`;
    const editPath = page.level === "user" ? `${list}/secrets/${name}/edit` : `${list}/${name}`;
    const slug = kind + "-" + page.level;

    await p.goto(BASE + list);
    await shot(`${slug}-01-empty`);
    // New, refused: a name GitHub's rule refuses, with a value: the value is asked for again.
    await form(newPath);
    await p.fill("#secret-name", "1_BAD");
    await p.fill("#secret-value", bad);
    await Promise.all([p.waitForNavigation(), p.click('button[value="save"]')]);
    await p.locator('input[name="sealing"]').waitFor({ state: "attached" });
    const valueWhy = (await p.locator("#secret-value-why").textContent().catch(() => "")) ?? "";
    expect(/again/i.test(valueWhy) && (await p.inputValue("#secret-value")) === "", `${label}: refused name, value asked again ("${valueWhy.trim()}")`);
    await shot(`${slug}-02-refused`);
    // New, saved.
    await p.fill("#secret-name", name.toLowerCase());
    await p.fill("#secret-value", v1);
    if (page.level === "organization") await p.check('input[name="visibility"][value="selected"]');
    if (page.level !== "repository") await p.locator('input[name="repo"]').first().check();
    // githost's own: which agents, on a person's; held back, on a Codespaces secret.
    if (page.level === "user") {
      await p.check('input[name="agents"][value="selected"]');
      await p.locator('input[name="agent"]').first().check();
    }
    if (kind === "codespaces") {
      await p.check('input[name="held"][value="1"]');
      await p.fill("#secret-hosts", "api.cloudflare.com");
    }
    await shot(`${slug}-03-new-filled`);
    await p.click('button[value="save"]');
    await p.waitForURL((u) => u.pathname === list);
    expect((await flash()).includes(`${name} added`), `${label}: added (${await flash()})`);
    await shot(`${slug}-04-added`);
    // Update: a new value and another selection.
    const kept = await api<{ total_count: number }>("GET", `${apiOf(page.path)}/${name}/repositories`, session).catch(() => undefined);
    if (page.level !== "repository") expect(kept?.total_count === 1, `${label}: the API has it for one selected repository (${kept?.total_count})`);
    type Kept = { held_back?: { hosts: string[] } | null; agents?: string };
    const read = () => api<Kept>("GET", `${apiOf(page.path)}/${name}`, session);
    const heldIs = async (hosts: string) => kind === "actions" || (await read()).held_back?.hosts.join(" ") === hosts;
    expect(await heldIs("api.cloudflare.com"), `${label}: the API has it held back to its host`);
    if (page.level === "user") {
      const chosen = await api<{ total_count: number }>("GET", `${apiOf(page.path)}/${name}/agents`, session);
      expect((await read()).agents === "selected" && chosen.total_count === 1, `${label}: the API has it for one selected agent (${chosen.total_count})`);
    }
    await form(editPath);
    await shot(`${slug}-05-update`);
    if (kind === "codespaces") await p.fill("#secret-hosts", "api.cloudflare.com\n*.example.com");
    await p.fill("#secret-value", v2);
    if (page.level !== "repository") {
      const boxes = p.locator('input[name="repo"]');
      if ((await boxes.count()) > 1) await boxes.nth(1).check();
    }
    await p.click('button[value="save"]');
    await p.waitForURL((u) => u.pathname === list);
    expect((await flash()).includes(`${name} updated`), `${label}: updated (${await flash()})`);
    expect(await heldIs("api.cloudflare.com *.example.com"), `${label}: the API has its two hosts after the update`);
    // Delete, confirmed in place.
    await p.click(`a[aria-label="Delete ${name}"]`);
    await shot(`${slug}-06-confirm-delete`);
    await p.click('#delete button[type="submit"]');
    await p.waitForURL((u) => u.pathname === list);
    expect((await flash()).includes(`${name} deleted`), `${label}: deleted (${await flash()})`);
    await shot(`${slug}-07-deleted`);
  }
  await Promise.all(seen);
  await ctx.close();
}

/** The REST base a page's secrets are at. */
function apiOf(path: string): string {
  if (path === "/settings/codespaces") return "/api/v3/user/codespaces/secrets";
  const org = /^\/orgs\/([^/]+)\/settings\/secrets\/(\w+)$/.exec(path);
  if (org !== null) return `/api/v3/orgs/${org[1]}/${org[2]}/secrets`;
  const repo = /^\/([^/]+\/[^/]+)\/settings\/secrets\/(\w+)$/.exec(path)!;
  return `/api/v3/repos/${repo[1]}/${repo[2]}/secrets`;
}

// API checks between steps would race the walk; the walk's flashes come from the API's own answers.
const sizes: [number, "light" | "dark"][] = [
  [1440, "light"],
  [1440, "dark"],
  [390, "light"],
  [390, "dark"],
];
/** The window in one screencast frame, which doesn't hold the display awake as a screenshot does. */
async function frameOf(ctx: import("playwright-core").BrowserContext, p: import("playwright-core").Page, name: string) {
  const c = await ctx.newCDPSession(p);
  const got = new Promise<string>((ok) => c.once("Page.screencastFrame", (e) => ok(e.data)));
  await c.send("Page.startScreencast", { format: "png" });
  writeFileSync(join(SHOTS, `${name}.png`), Buffer.from(await got, "base64"));
  await c.send("Page.stopScreencast");
  await c.detach();
}
for (const [w, s] of sizes) {
  await walk("ines", ines.session, w, s, [{ path: "/settings/codespaces", level: "user" }]);
  await walk("olga", olga.session, w, s, [
    { path: "/orgs/lumen/settings/secrets/codespaces", level: "organization" },
    { path: "/orgs/lumen/settings/secrets/actions", level: "organization" },
  ]);
  await walk("remy", remy.session, w, s, [
    { path: "/ines/orbit/settings/secrets/actions", level: "repository" },
    { path: "/ines/orbit/settings/secrets/codespaces", level: "repository" },
  ]);
}

// The prefill link an agent asks with, and the reply on the issue.
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.addCookies([{ name: "githost_session", value: ines.session, url: BASE, httpOnly: true }]);
  const p = await ctx.newPage();
  const link = `/settings/codespaces/secrets/new?name=CLOUDFLARE_API_TOKEN&held=1&hosts=api.cloudflare.com&repo=ines/orbit&thread=ines/orbit%23${issue.number}`;
  await p.goto(BASE + link);
  await p.locator('input[name="sealing"]').waitFor({ state: "attached" });
  const held = p.locator('input[name="held"][value="1"]');
  const heldSaid = await held.isChecked();
  const picked = await p.locator('input[name="repo"]:checked').count();
  expect((await p.inputValue("#secret-name")) === "CLOUDFLARE_API_TOKEN" && heldSaid && picked === 1, `prefill link fills the name and the repository (${picked}), and chooses held back (${heldSaid})`);
  await frameOf(ctx, p, "ines-ask-link-1440-light");
  await p.fill("#secret-value", "made-up-asked-" + randomBytes(4).toString("hex"));
  await p.click('button[value="save"]');
  await p.waitForURL((u) => u.pathname === "/settings/codespaces");
  const f = (await p.locator(".flash").first().textContent())?.replace(/\s+/g, " ") ?? "";
  expect(f.includes("Replied on"), `saved from the link, replied (${f.trim()})`);
  const comments = await api<{ body: string; user: { login: string } }[]>("GET", `/api/v3/repos/ines/orbit/issues/${issue.number}/comments`, ines.token);
  expect(comments.some((c) => c.body.includes("CLOUDFLARE_API_TOKEN") && c.user.login === "ines"), `the issue has ines's reply: ${JSON.stringify(comments.map((c) => c.body))}`);
  // The model login with its choices left alone: all her agents, held back to Anthropic's API.
  await p.goto(`${BASE}/settings/codespaces/secrets/new?name=ANTHROPIC_API_KEY&repo=ines/orbit`);
  await p.locator('input[name="sealing"]').waitFor({ state: "attached" });
  await frameOf(ctx, p, "ines-model-login-1440-light");
  await p.fill("#secret-value", "made-up-model-" + randomBytes(4).toString("hex"));
  await p.click('button[value="save"]');
  await p.waitForURL((u) => u.pathname === "/settings/codespaces");
  const login = await api<{ agents: string; held_back: { hosts: string[] } | null }>("GET", "/api/v3/user/codespaces/secrets/ANTHROPIC_API_KEY", ines.session);
  expect(login.agents === "all" && login.held_back?.hosts.join(" ") === "api.anthropic.com", `the model login starts for all her agents, held back (${JSON.stringify(login)})`);
  await frameOf(ctx, p, "ines-list-1440-light");
  await ctx.close();
}

// An organization's Actions secret, set on its page for lumen/site alone, reaches that repository's jobs and
// no other's, masked; then the repository's own of the same name, set on its page, wins. A hash says which.
{
  const { createHash } = await import("node:crypto");
  const sha = (x: string) => createHash("sha256").update(x).digest("hex");
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.addCookies([{ name: "githost_session", value: olga.session, url: BASE, httpOnly: true }]);
  const p = await ctx.newPage();
  const set = async (list: string, value: string, repo?: string) => {
    await p.goto(`${BASE}${list}/new`);
    await p.locator('input[name="sealing"]').waitFor({ state: "attached" });
    await p.fill("#secret-name", "GREETING");
    await p.fill("#secret-value", value);
    if (repo !== undefined) {
      await p.check('input[name="visibility"][value="selected"]');
      await p.locator(".secret-picks label", { hasText: repo }).locator("input").check();
    }
    await p.click('button[value="save"]');
    await p.waitForURL((u) => u.pathname === list);
  };
  let runs = 0;
  const job = async (repo: string): Promise<string> => {
    const file = `.github/workflows/greeting-${++runs}.yml`;
    const yml = `name: greeting-${runs}\non: push\njobs:\n  say:\n    runs-on: ubuntu-latest\n    steps:\n      - env:\n          GREETING: \${{ secrets.GREETING }}\n        run: |\n          echo "it says [$GREETING]"\n          node -e 'console.log("hash " + require("crypto").createHash("sha256").update(process.env.GREETING).digest("hex"))'\n`;
    const made = await api<{ commit: { sha: string } }>("PUT", `/api/v3/repos/${repo}/contents/${file}`, olga.token, { message: `greeting ${runs}`, content: Buffer.from(yml).toString("base64") });
    for (let i = 0; i < 180; i++) {
      const { workflow_runs } = await api<{ workflow_runs: { id: number; path: string; status: string }[] }>("GET", `/api/v3/repos/${repo}/actions/runs?head_sha=${made.commit.sha}`, olga.token);
      const run = workflow_runs.find((r) => r.path.startsWith(file));
      if (run?.status === "completed") {
        const { jobs } = await api<{ jobs: { id: number; conclusion: string }[] }>("GET", `/api/v3/repos/${repo}/actions/runs/${run.id}/jobs`, olga.token);
        const r = await fetch(`${BASE}/api/v3/repos/${repo}/actions/jobs/${jobs[0]!.id}/logs`, { headers: { authorization: `Bearer ${olga.token}` } });
        const log = await r.text();
        writeFileSync(join(SHOTS, `job-${runs}.log`), `${repo} ${jobs[0]!.conclusion}\n${log}`);
        return log;
      }
      await new Promise((ok) => setTimeout(ok, 1000));
    }
    throw new Error(`no finished run for ${file} in ${repo}`);
  };
  const orgValue = "made-up-org-" + randomBytes(8).toString("hex");
  const repoValue = "made-up-repo-" + randomBytes(8).toString("hex");
  await set("/orgs/lumen/settings/secrets/actions", orgValue, "lumen/site");
  const one = await job("lumen/site");
  expect(one.includes(`hash ${sha(orgValue)}`), "a job in the selected repository gets the organization's secret");
  expect(one.includes("it says [***]") && !one.includes(orgValue), "its log masks it");
  const other = await job("lumen/docs");
  expect(other.includes(`hash ${sha("")}`), "a job in a repository that isn't selected gets nothing");
  await set("/lumen/site/settings/secrets/actions", repoValue);
  const two = await job("lumen/site");
  expect(two.includes(`hash ${sha(repoValue)}`), "the repository's own secret of the same name wins");
  expect(!two.includes(repoValue) && !two.includes(orgValue), "its log shows neither value");
  await ctx.close();
}

note(`leaks: ${leaks}; problems: ${problems}; shots in ${SHOTS}`);
writeFileSync(join(SHOTS, "walk.txt"), report.join("\n") + "\n");
await browser.close().catch(() => {});
stop();
process.exit(leaks + problems > 0 ? 1 : 0);

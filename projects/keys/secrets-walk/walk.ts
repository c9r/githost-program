// Walk the secrets Settings pages (parity row #5) in a real browser on a running githost, as each kind of
// person: ines, at her own level (Codespaces); olga, owner of the org lumen (Codespaces and Actions); remy,
// an admin of ines/orbit who doesn't own it (Actions and Codespaces). Each one adds a secret, refuses a bad one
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
  env: { ...process.env, ...idp.env, PORT: String(PORT), ADMIN_CLAIM: CLAIM, ACCEPTANCE_TOKEN: "walk" },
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
    await p.waitForLoadState("networkidle").catch(() => {});
    const c = await ctx.newCDPSession(p);
    const got = new Promise<string>((ok) => c.once("Page.screencastFrame", (e) => ok(e.data)));
    await c.send("Page.startScreencast", { format: "png" });
    writeFileSync(join(SHOTS, `${who}-${name}-${tag}.png`), Buffer.from(await got, "base64"));
    await c.send("Page.stopScreencast");
    await c.detach();
    const over = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (over > 0) note(`     ${who} ${name} ${tag}: ${over}px wider than the window`);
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
    await p.goto(BASE + newPath);
    await p.fill("#secret-name", "1_BAD");
    await p.fill("#secret-value", bad);
    await p.click('button[value="save"]');
    await p.waitForLoadState("load");
    const valueWhy = (await p.locator("#secret-value-why").textContent().catch(() => "")) ?? "";
    expect(/again/i.test(valueWhy) && (await p.inputValue("#secret-value")) === "", `${label}: refused name, value asked again ("${valueWhy.trim()}")`);
    await shot(`${slug}-02-refused`);
    // New, saved.
    await p.fill("#secret-name", name.toLowerCase());
    await p.fill("#secret-value", v1);
    if (page.level === "organization") await p.check('input[name="visibility"][value="selected"]');
    if (page.level !== "repository") await p.locator('input[name="repo"]').first().check();
    if (page.level === "user") {
      await p.check('input[name="agents"][value="selected"]');
      await p.locator('input[name="agent"]').first().check().catch(() => {});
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
    await p.goto(BASE + editPath);
    await shot(`${slug}-05-update`);
    await p.fill("#secret-value", v2);
    if (page.level !== "repository") {
      const boxes = p.locator('input[name="repo"]');
      if ((await boxes.count()) > 1) await boxes.nth(1).check();
    }
    await p.click('button[value="save"]');
    await p.waitForURL((u) => u.pathname === list);
    expect((await flash()).includes(`${name} updated`), `${label}: updated (${await flash()})`);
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

// API checks between steps would race the walk; the walk's flashes come from the API's own answers.
const sizes: [number, "light" | "dark"][] = [
  [1440, "light"],
  [1440, "dark"],
  [390, "light"],
  [390, "dark"],
];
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
  const prefilled = (await p.inputValue("#secret-name")) === "CLOUDFLARE_API_TOKEN" && (await p.isChecked('input[name="held"][value="1"]'));
  expect(prefilled, "prefill link fills the name and held back");
  writeFileSync(join(SHOTS, "ines-ask-link-1440-light.png"), await p.screenshot({ fullPage: true }));
  await p.fill("#secret-value", "made-up-asked-" + randomBytes(4).toString("hex"));
  await p.click('button[value="save"]');
  await p.waitForURL((u) => u.pathname === "/settings/codespaces");
  const f = (await p.locator(".flash").first().textContent())?.replace(/\s+/g, " ") ?? "";
  expect(f.includes("Replied on"), `saved from the link, replied (${f.trim()})`);
  const comments = await api<{ body: string; user: { login: string } }[]>("GET", `/api/v3/repos/ines/orbit/issues/${issue.number}/comments`, ines.token);
  expect(comments.some((c) => c.body.includes("CLOUDFLARE_API_TOKEN") && c.user.login === "ines"), `the issue has ines's reply: ${JSON.stringify(comments.map((c) => c.body))}`);
  await ctx.close();
}

note(`leaks: ${leaks}; problems: ${problems}; shots in ${SHOTS}`);
writeFileSync(join(SHOTS, "walk.txt"), report.join("\n") + "\n");
await browser.close().catch(() => {});
stop();
process.exit(leaks + problems > 0 ? 1 : 0);

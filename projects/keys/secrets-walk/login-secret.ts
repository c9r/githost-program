// Walk: a site administrator sets their Claude login for Remote Control as a person does, with the real
// `gh secret set REMOTE_CONTROL_CREDENTIALS_JSON --user`, against a githost this starts from a clone; the old login
// store's routes answer as removed; and the agent's page has no line or take-back for it. Every value is made up.
//
// Then the login's job: an agent started in githost's container under Remote Control, and the container's own ask for
// the login, on the engine's claim, opened with the engine's key. No container or claude.ai runs here: that's
// githost.ai's walk. And an upgrade: the account's object put back as it was before the migration, with a login in the
// old tables, then githost started again on it.
//
//   PORT=8799 node login-secret.ts <githost clone> <output folder>
//
// It signs in through the mock provider and runs gh as the clone's own tests/gh does: plain HTTP through that suite's
// proxy, with a home of its own, so nobody's gh settings are read or written. It stops what it started.
import { type ChildProcess, spawn, spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { createWriteStream, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { createInterface } from "node:readline";
import { DatabaseSync } from "node:sqlite";
import { pathToFileURL } from "node:url";

interface Claim {
  claimIdp(base: string, logins: readonly string[]): Promise<{ env: Record<string, string>; close: () => Promise<unknown> }>;
  claimFirstAdminSession(base: string, code: string, login: string): Promise<{ token: string; session: string }>;
}
interface Egress {
  startEgress(port: number, log: string): Promise<{ url: string; refused(): string[]; close(): void }>;
}
interface Sign {
  importSigningKey(ring: string, of: { iss: string; ring: string }): Promise<unknown>;
  signClaims(key: unknown, claims: object, now: number): Promise<string>;
}
interface Box {
  openBox(ring: string, context: string, box: string): Promise<string | undefined>;
}
interface Answer {
  readonly status: number;
  readonly text: string;
}

const clone = resolve(process.argv[2] ?? ".");
const out = resolve(process.argv[3] ?? "walk-out");
const port = Number(process.env["PORT"] ?? 8799);
const base = `http://127.0.0.1:${String(port)}`;
const code = randomBytes(16).toString("hex");
const NAME = "REMOTE_CONTROL_CREDENTIALS_JSON";
const MARK = "made-up-walk";
const LOGIN = JSON.stringify({
  claudeAiOauth: { accessToken: `sk-ant-oat01-${MARK}-a`, refreshToken: `sk-ant-ort01-${MARK}-r`, expiresAt: Date.now() + 3_600_000 },
});
const BOOT = "11111111-1111-4111-8111-111111111111";
const state = join(out, "state");
rmSync(state, { recursive: true, force: true });
mkdirSync(state, { recursive: true });
mkdirSync(join(out, "home"), { recursive: true });

const { claimIdp, claimFirstAdminSession } = (await import(pathToFileURL(join(clone, "tests/signin/claim.ts")).href)) as Claim;
const { startEgress } = (await import(pathToFileURL(join(clone, "tests/gh/egress.ts")).href)) as Egress;

const { importSigningKey, signClaims } = (await import(pathToFileURL(join(clone, "packages/lib/src/claims-sign.ts")).href)) as Sign;
const { openBox } = (await import(pathToFileURL(join(clone, "packages/lib/src/sealed-box.ts")).href)) as Box;

let failed = 0;
const seen: string[] = [];
function check(what: string, ok: boolean, detail = ""): void {
  if (!ok) failed++;
  console.log(`${ok ? "ok  " : "FAIL"} ${what}${detail === "" ? "" : `: ${detail.replaceAll(/\s+/g, " ").slice(0, 240)}`}`);
}

const idp = await claimIdp(base, ["ines"]);
let serve: ChildProcess | undefined;
/** githost on `state`, once it's ready. */
async function start(): Promise<void> {
  const child = spawn("pnpm", ["-s", "serve:system"], {
    cwd: clone,
    env: { ...process.env, PORT: String(port), ADMIN_CLAIM: code, GITHOST_STATE_DIR: state, ...idp.env },
    stdio: ["ignore", "pipe", "pipe"],
    detached: true,
  });
  serve = child;
  const log = createWriteStream(join(out, "serve.log"), { flags: "a" });
  child.stderr.pipe(log);
  await new Promise<void>((ready, gone) => {
    child.once("exit", (c) => gone(new Error(`githost stopped (${String(c)}) before it was ready: ${join(out, "serve.log")}`)));
    createInterface({ input: child.stdout }).on("line", (l) => {
      log.write(l + "\n");
      if (l.includes("githost ready on")) ready();
    });
  });
}
/** Stopped, and its files let go. */
async function halt(): Promise<void> {
  const child = serve;
  if (child?.pid === undefined || child.exitCode !== null) return;
  const ended = new Promise((done) => child.once("exit", done));
  process.kill(-child.pid, "SIGTERM");
  await ended;
  // Its whole group: workerd has the files open until it's gone.
  for (let i = 0; i < 300; i++) {
    try {
      process.kill(-child.pid, 0);
    } catch {
      return;
    }
    await new Promise((ok) => setTimeout(ok, 200));
  }
  throw new Error("githost didn't stop within a minute");
}
/** Every SQLite file githost keeps that has table `name`. */
function holding(name: string): string[] {
  return readdirSync(state, { recursive: true, encoding: "utf8" })
    .filter((f) => f.endsWith(".sqlite"))
    .map((f) => join(state, f))
    .filter((f) => {
      const db = new DatabaseSync(f);
      try {
        return db.prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = ?").get(name) !== undefined;
      } finally {
        db.close();
      }
    });
}
let egress: Awaited<ReturnType<Egress["startEgress"]>> | undefined;
const stop = (): void => {
  egress?.close();
  try {
    if (serve?.pid !== undefined) process.kill(-serve.pid, "SIGTERM");
  } catch {
    // Gone already.
  }
};
process.on("exit", stop);
for (const s of ["SIGINT", "SIGTERM", "SIGHUP"] as const) process.on(s, () => process.exit(1));

try {
  await start();
  const { token, session } = await claimFirstAdminSession(base, code, "ines");
  console.log(`githost at ${base}; ines is its first site administrator`);

  async function call(method: string, path: string, body?: unknown, headers: Record<string, string> = {}): Promise<Answer> {
    const r = await fetch(base + path, {
      method,
      redirect: "manual",
      headers: { authorization: `Bearer ${token}`, "content-type": "application/json", ...headers },
      body: body === undefined ? null : JSON.stringify(body),
    });
    const text = await r.text();
    seen.push(JSON.stringify([...r.headers]) + text);
    return { status: r.status, text };
  }

  // The login, as a person sets it.
  egress = await startEgress(port, join(out, "egress.log"));
  const home = join(out, "home");
  const ghEnv = {
    PATH: process.env["PATH"] ?? "",
    HOME: home,
    GH_CONFIG_DIR: join(home, "gh"),
    GH_HOST: "github.localhost",
    GH_TOKEN: token,
    GH_ENTERPRISE_TOKEN: token,
    HTTP_PROXY: egress.url,
    HTTPS_PROXY: egress.url,
    GH_PROMPT_DISABLED: "1",
    GH_NO_UPDATE_NOTIFIER: "1",
    GH_TELEMETRY: "false",
    NO_COLOR: "1",
  };
  const gh = (args: readonly string[], input = ""): { ok: boolean; out: string } => {
    const r = spawnSync("gh", args, { encoding: "utf8", env: ghEnv, input, cwd: home, timeout: 60_000 });
    const said = r.stdout + r.stderr;
    seen.push(said);
    return { ok: r.status === 0, out: said.trim() };
  };
  const set = gh(["secret", "set", NAME, "--user"], LOGIN);
  check(`gh secret set ${NAME} --user`, set.ok, set.out);
  const listed = gh(["secret", "list", "--user"]);
  check("gh secret list --user names it", listed.ok && listed.out.includes(NAME), listed.out);
  const one = await call("GET", `/api/v3/user/codespaces/secrets/${NAME}`);
  check("GitHub's route answers it, without its value", one.status === 200 && one.text.includes(NAME), `${String(one.status)} ${one.text}`);

  // The routes that stay ask auth about a container's claim; the removed ones are no route at all.
  const forged = { authorization: "Bearer v2.forged.signature", "x-githost-owner": "9" };
  const kept = await call("POST", "/api/runner/claude-login", { boot: BOOT }, forged);
  check("POST /api/runner/claude-login still asks who calls", kept.status === 401, `${String(kept.status)} ${kept.text}`);
  for (const method of ["POST", "PUT"]) {
    const r = await call(method, "/api/runner/claude-login/carry", { boot: BOOT, box: "x" }, forged);
    const none = await call(method, "/api/runner/claude-login/never-a-route", { boot: BOOT, box: "x" }, forged);
    check(`${method} /api/runner/claude-login/carry answers as a path that never was`, r.status === none.status && r.text === none.text, `${String(r.status)} ${r.text}`);
  }

  // The agent's page, as its owner sees it.
  const made = await call("POST", "/api/principals", { name: "ines/helper", kind: "agent", owner: "ines" });
  check("an agent of hers", made.status === 201, String(made.status));
  for (const path of ["/agents/ines/helper", "/agents/ines/helper?confirm=release"]) {
    const r = await call("GET", path, undefined, { cookie: `githost_session=${session}`, authorization: "" });
    writeFileSync(join(out, path.includes("release") ? "agent-release.html" : "agent.html"), r.text);
    check(`${path} has no Claude login line or take-back`, r.status === 200 && r.text.includes("helper") && !/Claude login|id="release"|confirm=release#/.test(r.text), String(r.status));
  }
  const pw = process.env["PLAYWRIGHT_DIR"];
  const endpoint = process.env["PROGRAM_WEBKIT"];
  if (pw !== undefined && endpoint !== undefined) {
    const { webkit } = createRequire(join(pw, "package.json"))("playwright-core") as typeof import("playwright-core");
    const browser = await webkit.connect(endpoint);
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    await context.addCookies([{ name: "githost_session", value: session, url: base, httpOnly: true }]);
    const page = await context.newPage();
    await page.goto(`${base}/agents/ines/helper`);
    await page.screenshot({ path: join(out, "agent.png") });
    await page.locator("header summary, header button[aria-haspopup]").last().click({ timeout: 5_000 }).catch(() => console.log("note: the More menu wasn't opened"));
    await page.screenshot({ path: join(out, "agent-more.png") });
    await browser.close();
  }

  // The login's job: the agent's container asks for it, as the engine does (apps/engine/src/agent-githost.ts callAs).
  const key = gh(["secret", "set", "ANTHROPIC_API_KEY", "--user"], "sk-ant-stand-in-walk");
  check("gh secret set ANTHROPIC_API_KEY --user, for the agent to run on", key.ok, key.out);
  const idOf = async (path: string): Promise<number> => Number((JSON.parse((await call("GET", path)).text) as { id: number }).id);
  const me = await idOf("/api/v3/user");
  const helper = await idOf("/api/v3/users/ines/helper");
  const began = await call("POST", "/api/v3/users/ines/helper/sessions", { runner: "githost", remote_control: true, message: "hello" });
  check("the agent starts in githost's container, under Remote Control", began.status === 201 || began.status === 202, `${String(began.status)} ${began.text}`);
  const rings = JSON.parse(readFileSync(join(state, "keys.json"), "utf8")) as { service: Record<string, string>; shared: Record<string, string> };
  const engine = await importSigningKey(rings.service["engine"] ?? "", { iss: "engine", ring: "service" });
  const ask = async (boot: string): Promise<{ status: number; kind?: string; box?: string }> => {
    const now = Date.now();
    const claim = await signClaims(
      engine,
      { sub: { kind: "service", purpose: "container", for: helper }, aud: ["auth"], exp: now + 60_000, rid: crypto.randomUUID() },
      now,
    );
    const r = await call("POST", "/api/runner/claude-login", { boot }, { authorization: `Bearer ${claim}`, "x-githost-owner": String(me) });
    return { status: r.status, ...(r.status === 200 ? (JSON.parse(r.text) as object) : {}) };
  };
  const opened = async (box: string | undefined): Promise<boolean> =>
    box !== undefined && (await openBox(rings.shared["KEYS_PRIVATE_KEYS"] ?? "", `codespace-secret a${String(me)} ${NAME}`, box))?.trim() === LOGIN;
  const given = await ask(BOOT);
  check("its container is given the login, and the engine opens it as it was set", given.kind === "given" && (await opened(given.box)), `${String(given.status)} ${given.kind ?? ""}`);
  const other = await ask("22222222-2222-4222-8222-222222222222");
  check("another container start isn't given it while that one holds it", other.kind === "held", `${String(other.status)} ${other.kind ?? ""}`);
  const stopped = await call("PUT", "/api/v3/users/ines/helper/suspended", {});
  check("the agent is stopped", stopped.status < 300, `${String(stopped.status)} ${stopped.text}`);
  const after = await ask(BOOT);
  check("a stopped agent's container is refused it", after.kind === "refused", `${String(after.status)} ${after.kind ?? ""}`);

  // The upgrade: her account's object as the release before this one left it, a login in the old tables.
  await halt();
  const accounts = holding("ClaudeKey").concat(holding("OwnedAgent")).filter((f, i, all) => all.indexOf(f) === i);
  const counts = (db: DatabaseSync): Record<string, number> =>
    Object.fromEntries(
      (db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '_cf_%'").all() as { name: string }[])
        .filter((t) => !["_migrations", "ClaudeLogin", "ClaudeLoginBoot"].includes(t.name))
        .map((t) => [t.name, Number((db.prepare(`SELECT count(*) AS n FROM "${t.name}"`).get() as { n: number }).n)]),
    );
  const mine = accounts.filter((f) => {
    const db = new DatabaseSync(f);
    try {
      return db.prepare("SELECT 1 FROM Account WHERE accountId = ?").get(me) !== undefined;
    } finally {
      db.close();
    }
  });
  check("her account's object is found on disk", mine.length === 1, String(mine.length));
  const file = mine[0] ?? "";
  let before: Record<string, number> = {};
  {
    const db = new DatabaseSync(file);
    db.exec(readFileSync(join(clone, "apps/auth/migrations/claude/0003-login.sql"), "utf8"));
    db.prepare("INSERT INTO ClaudeLogin (accountId, box, expiresAt, seed, generation, updatedAt) VALUES (?, 'b1.made-up', ?, 'seed', 1, ?)").run(me, Date.now() + 3_600_000, Date.now());
    db.prepare("INSERT INTO ClaudeLoginBoot (boot, at) VALUES (?, ?)").run(BOOT, Date.now());
    const undone = db.prepare("DELETE FROM _migrations WHERE aspect = 'claude' AND name = 'no-login'").run();
    check("it's put back to before the migration, with a login in the old store", Number(undone.changes) === 1, String(undone.changes));
    before = counts(db);
    db.close();
  }
  await start();
  const back = await call("GET", "/api/v3/user");
  check("she's still signed in after the upgrade", back.status === 200, String(back.status));
  const still = gh(["secret", "list", "--user"]);
  check("her login's secret is still listed", still.ok && still.out.includes(NAME), still.out);
  await call("DELETE", "/api/v3/users/ines/helper/suspended");
  const again = await call("POST", "/api/v3/users/ines/helper/sessions", { runner: "githost", remote_control: true, fresh: true, message: "hello again" });
  console.log(`note: started again after the upgrade: ${String(again.status)} ${again.text.slice(0, 160)}`);
  const anew = await ask("33333333-3333-4333-8333-333333333333");
  check("after the upgrade the agent's container is given the login from the secret", anew.kind === "given" && (await opened(anew.box)), `${String(anew.status)} ${anew.kind ?? ""}`);

  // And back out, as a person takes it away.
  const gone = gh(["secret", "delete", NAME, "--user"]);
  check(`gh secret delete ${NAME} --user`, gone.ok, gone.out);
  check("it's gone", (await call("GET", `/api/v3/user/codespaces/secrets/${NAME}`)).status === 404);
  check(`no answer carried the login (${String(seen.length)} searched)`, !seen.some((t) => t.includes(MARK)));
  check("gh asked nobody but githost", egress.refused().length === 0, egress.refused().join(", "));

  // What the migration left on disk.
  await halt();
  {
    const db = new DatabaseSync(file);
    const tables = (db.prepare("SELECT name FROM sqlite_master WHERE name LIKE 'ClaudeLogin%'").all() as { name: string }[]).map((t) => t.name);
    check("the old tables are gone from her account", tables.length === 0, tables.join(", "));
    check("the migration is recorded once", (db.prepare("SELECT 1 FROM _migrations WHERE aspect = 'claude' AND name = 'no-login'").all()).length === 1);
    const now = counts(db);
    const lost = Object.keys(before).filter((t) => now[t] === undefined || (t !== "ClaudeKey" && now[t] < (before[t] ?? 0)));
    check("no other table of hers was lost, or has fewer rows", lost.length === 0, lost.map((t) => `${t} ${String(before[t])} → ${String(now[t])}`).join(", "));
    db.close();
  }
} catch (error) {
  check("the walk finished", false, error instanceof Error ? error.message : String(error));
} finally {
  stop();
  await idp.close();
}
console.log(failed === 0 ? "walk: all ok" : `walk: ${String(failed)} failed`);
process.exit(failed === 0 ? 0 : 1);

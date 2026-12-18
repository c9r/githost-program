// Walk: a site administrator sets their Claude login for Remote Control as a person does, with the real
// `gh secret set REMOTE_CONTROL_CREDENTIALS_JSON --user`, against a githost this starts from a clone; the old login
// store's routes answer as removed; and the agent's page has no line or take-back for it. Every value is made up.
//
//   PORT=8799 node login-secret.ts <githost clone> <output folder>
//
// It signs in through the mock provider and runs gh as the clone's own tests/gh does: plain HTTP through that suite's
// proxy, with a home of its own, so nobody's gh settings are read or written. It stops what it started.
import { type ChildProcess, spawn, spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { createWriteStream, mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { createInterface } from "node:readline";
import { pathToFileURL } from "node:url";

interface Claim {
  claimIdp(base: string, logins: readonly string[]): Promise<{ env: Record<string, string>; close: () => Promise<unknown> }>;
  claimFirstAdminSession(base: string, code: string, login: string): Promise<{ token: string; session: string }>;
}
interface Egress {
  startEgress(port: number, log: string): Promise<{ url: string; refused(): string[]; close(): void }>;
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
mkdirSync(join(out, "home"), { recursive: true });

const { claimIdp, claimFirstAdminSession } = (await import(pathToFileURL(join(clone, "tests/signin/claim.ts")).href)) as Claim;
const { startEgress } = (await import(pathToFileURL(join(clone, "tests/gh/egress.ts")).href)) as Egress;

let failed = 0;
const seen: string[] = [];
function check(what: string, ok: boolean, detail = ""): void {
  if (!ok) failed++;
  console.log(`${ok ? "ok  " : "FAIL"} ${what}${detail === "" ? "" : `: ${detail.replaceAll(/\s+/g, " ").slice(0, 240)}`}`);
}

const idp = await claimIdp(base, ["ines"]);
const serve: ChildProcess = spawn("pnpm", ["-s", "serve:system"], {
  cwd: clone,
  env: { ...process.env, PORT: String(port), ADMIN_CLAIM: code, ...idp.env },
  stdio: ["ignore", "pipe", "pipe"],
  detached: true,
});
let egress: Awaited<ReturnType<Egress["startEgress"]>> | undefined;
const stop = (): void => {
  egress?.close();
  try {
    if (serve.pid !== undefined) process.kill(-serve.pid, "SIGTERM");
  } catch {
    // Gone already.
  }
};
process.on("exit", stop);
for (const s of ["SIGINT", "SIGTERM", "SIGHUP"] as const) process.on(s, () => process.exit(1));

try {
  const log = createWriteStream(join(out, "serve.log"));
  serve.stderr?.pipe(log);
  await new Promise<void>((ready, gone) => {
    serve.once("exit", (c) => gone(new Error(`githost stopped (${String(c)}) before it was ready: ${join(out, "serve.log")}`)));
    if (serve.stdout === null) throw new Error("no stdout");
    createInterface({ input: serve.stdout }).on("line", (l) => {
      log.write(l + "\n");
      if (l.includes("githost ready on")) ready();
    });
  });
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

  // And back out, as a person takes it away.
  const gone = gh(["secret", "delete", NAME, "--user"]);
  check(`gh secret delete ${NAME} --user`, gone.ok, gone.out);
  check("it's gone", (await call("GET", `/api/v3/user/codespaces/secrets/${NAME}`)).status === 404);
  check(`no answer carried the login (${String(seen.length)} searched)`, !seen.some((t) => t.includes(MARK)));
  check("gh asked nobody but githost", egress.refused().length === 0, egress.refused().join(", "));
} catch (error) {
  check("the walk finished", false, error instanceof Error ? error.message : String(error));
} finally {
  stop();
  await idp.close();
}
console.log(failed === 0 ? "walk: all ok" : `walk: ${String(failed)} failed`);
process.exit(failed === 0 ? 0 : 1);

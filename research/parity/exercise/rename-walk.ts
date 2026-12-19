// A parity check by use, not for main: renaming a repository from its settings, as a person would. A taken name
// and an invalid one are refused with the words kept; then a rename, and the old name tried on the page, the API
// and git (clone and push). Only on repositories it makes. For scripts/look.ts, on githost main a819db3ea5 or later.
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Walk } from "./look.ts";

export default async function walk(w: Walk): Promise<void> {
  const { page, base: B, check, shot } = w;
  const t = Date.now().toString(36);
  const pause = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));
  // What the server answers is printed as it came, so it stays unknown-shaped here.
  const api = async (method: string, path: string, body?: unknown): Promise<{ status: number; json: any; url: string }> => {
    if (method !== "GET") await pause(900);
    const r = await fetch(B + path, { method, headers: { authorization: `Bearer ${w.seed.token}`, "content-type": "application/json" }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
    const text = await r.text();
    try { return { status: r.status, json: JSON.parse(text), url: r.url }; } catch { return { status: r.status, json: text.slice(0, 200), url: r.url }; }
  };
  page.setDefaultTimeout(30_000);
  const first = await api("POST", "/api/v3/user/repos", { name: `old-${t}`, auto_init: true });
  await api("POST", "/api/v3/user/repos", { name: `taken-${t}`, auto_init: true });
  const owner = String(first.json.owner.login);
  const say = async (): Promise<string> => (await page.locator("main").innerText()).replace(/\s+/g, " ");
  const rename = async (to: string): Promise<void> => {
    await page.locator("#repo-name").fill(to);
    await page.getByRole("button", { name: "Rename", exact: true }).click();
    await page.waitForLoadState("load");
  };

  await page.goto(`${B}/${owner}/old-${t}/settings`);
  await shot("rename-form");
  for (const [what, to] of [["a taken name", `taken-${t}`], ["an invalid name", "no spaces allowed"]] as const) {
    await rename(to);
    const words = await say();
    const kept = await page.locator("#repo-name").inputValue();
    check(`${what} is refused, the words kept`, kept === to && (await api("GET", `/api/v3/repos/${owner}/old-${t}`)).json?.name === `old-${t}`, [kept, words.match(/[^.]{0,40}(already|can't|isn't|only|refus|invalid)[^.]{0,120}/i)?.[0]]);
    await shot(`rename-${what.replace(/\W+/g, "-")}`);
  }
  await rename(`new-${t}`);
  await shot("rename-done");
  const done = await say();
  check("the rename says so", /now .*new-/.test(done), done.match(/[^.]*is now[^.]*\.[^.]*\./)?.[0]);
  check("the API has the new name", (await api("GET", `/api/v3/repos/${owner}/new-${t}`)).json?.name === `new-${t}`);

  // The old name, three ways.
  const page2 = await fetch(`${B}/${owner}/old-${t}`, { redirect: "manual", headers: { cookie: `githost_session=${w.seed.session}` } });
  check("the old name's page redirects to the new one", page2.status >= 300 && page2.status < 400 && String(page2.headers.get("location")).includes(`new-${t}`), [page2.status, page2.headers.get("location")]);
  const rest = await api("GET", `/api/v3/repos/${owner}/old-${t}`);
  check("the API at the old name answers the repository", rest.status === 200 && rest.json?.name === `new-${t}`, [rest.status, rest.json?.full_name ?? rest.json]);
  const dir = mkdtempSync(join(tmpdir(), "rename-"));
  const ask = join(dir, "askpass.sh");
  writeFileSync(ask, `#!/bin/sh\ncase "$1" in Username*) echo "${owner}";; *) echo "${w.seed.token}";; esac\n`, { mode: 0o700 });
  const git = (...a: string[]): string => execFileSync("git", a, { cwd: dir, encoding: "utf8", env: { ...process.env, GIT_ASKPASS: ask, GIT_TERMINAL_PROMPT: "0" }, stdio: ["ignore", "pipe", "pipe"] });
  let cloned = false, pushed = false, saw = "";
  try {
    git("clone", "-q", `${B}/${owner}/old-${t}.git`, "c"); cloned = true;
    writeFileSync(join(dir, "c", "after.txt"), "pushed to the old name\n");
    git("-C", "c", "add", "after.txt"); git("-C", "c", "-c", "user.name=walk", "-c", "user.email=walk@example.invalid", "commit", "-qm", "Pushed to the old name");
    git("-C", "c", "push", "-q", "origin", "HEAD:main"); pushed = true;
  } catch (e: any) { saw = String(e.stderr ?? e).slice(0, 300); }
  check("git clones the old name", cloned, saw || undefined);
  await pause(1500);
  const landed = await api("GET", `/api/v3/repos/${owner}/new-${t}/contents/after.txt`);
  check("a push to the old name lands in the renamed repository", pushed && landed.status === 200, [pushed, landed.status, saw || undefined]);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${B}/${owner}/new-${t}/settings`);
  await shot("rename-form-390", true);
}

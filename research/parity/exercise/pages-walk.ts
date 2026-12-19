// A parity check by use, not for main: branches from the pages, Update branch, a public repository's pull
// requests read signed out, Archive and Unarchive, and a run's page
// followed without reloading at 1440 and 390 while one job passes and one fails. Only on repositories it makes.
// The run needs a job runner: start look.ts with GITHOST_RUNNER_ALLOW_UNISOLATED=1 on a machine of its own.
import type { Page } from "playwright-core";
import type { Walk } from "./look.ts";

export default async function walk(w: Walk): Promise<void> {
  const { page, context, base: B, check, shot } = w;
  const t = Date.now().toString(36);
  const pause = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));
  // What the server answers is printed as it came, so it stays unknown-shaped here.
  const api = async (method: string, path: string, body?: unknown): Promise<{ status: number; json: any }> => {
    if (method !== "GET") await pause(900);
    const r = await fetch(B + path, { method, headers: { authorization: `Bearer ${w.seed.token}`, "content-type": "application/json" }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
    const text = await r.text();
    try { return { status: r.status, json: JSON.parse(text) }; } catch { return { status: r.status, json: text.slice(0, 200) }; }
  };
  const words = async (p: Page = page): Promise<string> => (await p.locator("main").innerText()).replace(/\s+/g, " ");
  const part = async (name: string, f: () => Promise<void>): Promise<void> => {
    console.log(`\n## ${name}`);
    try { await f(); } catch (e) { check(`${name}: ran to its end`, false, String(e).slice(0, 300)); await shot(`stopped-${name.replace(/\W+/g, "-")}`).catch(() => undefined); }
  };
  page.setDefaultTimeout(20_000);
  const made = await api("POST", "/api/v3/user/repos", { name: `pages-${t}`, auto_init: true });
  check("made a repository", made.status === 201, made.status);
  const own = String(made.json.full_name);
  const R = `/api/v3/repos/${own}`;
  const b64 = (s: string): string => Buffer.from(s).toString("base64");
  const ref = async (b: string): Promise<number> => (await api("GET", `${R}/git/ref/heads/${b}`)).status;

  await part("branches from the pages", async () => {
    await page.goto(`${B}/${own}/branches`);
    await page.locator("a.br-new").click();
    await page.locator("#nb-name").fill("from-the-page");
    await shot("new-branch");
    await page.getByRole("button", { name: "Create branch" }).click();
    await page.waitForLoadState("load");
    check("New branch made it", (await ref("from-the-page")) === 200, page.url().replace(B, ""));
    await page.goto(`${B}/${own}/tree?ref=main&path=`);
    await page.locator(".bpick-btn").first().click();
    await page.locator(".bpick-q").first().fill("from-the-picker");
    const create = page.locator(".bpick-create").first();
    console.log("  .. the picker's foot says:", await create.innerText());
    await shot("picker");
    await create.click();
    await page.waitForLoadState("load");
    await shot("picker-next");
    if ((await ref("from-the-picker")) !== 200) { await page.getByRole("button", { name: "Create branch" }).click(); await page.waitForLoadState("load"); }
    check("the picker's Create branch made it", (await ref("from-the-picker")) === 200, page.url().replace(B, ""));
    await page.goto(`${B}/${own}/branches`);
    await shot("branches", true);
    check("the default branch has no Delete", (await page.getByLabel("Delete main").count()) === 0);
    await page.getByLabel("Delete from-the-page").click();
    await page.waitForLoadState("load");
    await pause(800);
    check("Delete took it away", (await ref("from-the-page")) === 404);
    await shot("branch-deleted", true);
    await page.goto(`${B}/${own}/branches`);
    await page.getByLabel("Restore from-the-page").click();
    await page.waitForLoadState("load");
    await shot("restore-branch", true);
    await page.getByRole("button", { name: /^Restore/ }).click();
    await page.waitForLoadState("load");
    await pause(800);
    check("Restore brought it back", (await ref("from-the-page")) === 200);
    // One with an open pull request asks first.
    await api("PUT", `${R}/contents/a.txt`, { message: "A change", content: b64("a\n"), branch: "from-the-picker" });
    await api("POST", `${R}/pulls`, { title: "Open from the picker's branch", head: "from-the-picker", base: "main" });
    await page.goto(`${B}/${own}/branches`);
    await page.getByLabel("Delete from-the-picker").click();
    await page.waitForLoadState("load");
    check("one with an open pull request asks first", (await ref("from-the-picker")) === 200 && (await words()).includes("is open from this branch"));
    await shot("delete-asks", true);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${B}/${own}/branches`);
    await shot("branches-390", true);
    await page.setViewportSize({ width: 1440, height: 900 });
  });

  await part("a pull request behind its base, then read signed out", async () => {
    await api("PUT", `${R}/contents/b.txt`, { message: "Main moves on", content: b64("b\n"), branch: "main" });
    // The page offers it where the branch must be up to date to merge, for the person looking too.
    const rule = await api("PUT", `${R}/branches/main/protection`, { required_status_checks: { strict: true, contexts: ["build"] }, enforce_admins: true, required_pull_request_reviews: null, restrictions: null });
    const open = await api("GET", `${R}/pulls`);
    const n = Number(open.json[0]?.number);
    console.log("  .. protection", rule.status, "pull request", n);
    const path = `${B}/${own}/pull/${String(n)}`;
    const before = String((await api("GET", `${R}/pulls/${String(n)}`)).json.head.sha);
    await pause(3000);
    await page.goto(path);
    await shot("pull-behind", true);
    const button = page.getByRole("button", { name: "Update branch", exact: true });
    check("a pull request behind its base offers Update branch", (await button.count()) === 1);
    await button.click();
    await page.waitForLoadState("load");
    await pause(1500);
    const after = String((await api("GET", `${R}/pulls/${String(n)}`)).json.head.sha);
    const commit = await api("GET", `${R}/commits/${after}`);
    check("Update branch merged main into it", after !== before && commit.json.parents?.length === 2, commit.json.commit?.message);
    await page.goto(path);
    check("and the offer is gone", (await button.count()) === 0);
    await shot("pull-updated", true);
    const out = async (): Promise<number[]> => Promise.all(["/pulls", `/pulls/${String(n)}`, `/pulls/${String(n)}/files`].map(async (p) => (await fetch(`${B}${R}${p}`)).status));
    const hidden = await out();
    check("signed out, a private repository's pull requests are 404", hidden.every((s) => s === 404), hidden);
    await api("PATCH", R, { private: false });
    const shown = await out();
    check("signed out, a public repository's are 200", shown.every((s) => s === 200), shown);
  });

  await part("archive and unarchive from Settings", async () => {
    for (const [act, then] of [["Archive", true], ["Unarchive", false]] as const) {
      await page.goto(`${B}/${own}/settings`);
      await page.locator('a[href*="confirm=archive"]').click();
      await page.waitForLoadState("load");
      await shot(`${act}-asks`);
      await page.locator(`button:has-text("${act} this repository")`).click();
      await page.waitForLoadState("load");
      await pause(800);
      check(`${act} did it`, (await api("GET", R)).json.archived === then);
      await page.goto(`${B}/${own}`);
      const says = (await page.locator("body").innerText()).includes("This repository has been archived");
      check(`the repository's page ${then ? "says" : "no longer says"} it's archived`, says === then);
      await shot(`${act}d`);
    }
  });

  await part("a run's page, followed", async () => {
    const step = (who: string, n: number): string => `for i in $(seq ${String(n)}); do echo "${who} $i"; sleep 3; done`;
    const wf = `name: Watch me\non: workflow_dispatch\njobs:\n  good:\n    runs-on: ubuntu-latest\n    steps:\n      - run: ${step("good", 12)}\n  bad:\n    runs-on: ubuntu-latest\n    steps:\n      - name: Count\n        run: ${step("bad", 5)}\n      - name: Fails\n        run: exit 3\n  after:\n    needs: [bad]\n    runs-on: ubuntu-latest\n    steps:\n      - run: echo never\n`;
    const put = await api("PUT", `${R}/contents/.github/workflows/watch.yml`, { message: "A run to watch", content: b64(wf) });
    const go = await api("POST", `${R}/actions/workflows/watch.yml/dispatches`, { ref: "main" });
    console.log("  .. workflow", put.status, "dispatch", go.status);
    let id = 0;
    for (let i = 0; i < 20 && id === 0; i++) { id = Number((await api("GET", `${R}/actions/runs`)).json.workflow_runs?.[0]?.id ?? 0); if (id === 0) await pause(500); }
    check("a run started", id !== 0);
    if (id === 0) return;
    const narrow = await context.newPage();
    await narrow.setViewportSize({ width: 390, height: 844 });
    const views = [["1440", page], ["390", narrow]] as const;
    const loads: Record<string, number> = {}, last: Record<string, string> = {}, asks: Record<string, number> = {};
    for (const [name, p] of views) {
      loads[name] = 0; asks[name] = 0;
      p.on("load", () => { loads[name] = (loads[name] ?? 0) + 1; });
      p.on("request", (r) => { if (r.url().includes(`/actions/runs/${String(id)}`)) asks[name] = (asks[name] ?? 0) + 1; });
      await p.goto(`${B}/${own}/actions/runs/${String(id)}`);
    }
    const t0 = Date.now();
    let done = 0;
    let shown = false;
    while (Date.now() - t0 < 150_000) {
      for (const [name, p] of views) {
        // A tab in the background doesn't ask, so each is brought forward in turn.
        await p.bringToFront();
        await pause(6000);
        const now = (await words(p)).slice(0, 420);
        if (now !== last[name]) console.log(`  .. ${String(Math.round((Date.now() - t0) / 1000))} s at ${name}:`, now);
        last[name] = now;
        const wide = Boolean(await p.evaluate("document.documentElement.scrollWidth > innerWidth"));
        if (wide) check(`the run's page fits ${name}`, false);
      }
      if (!shown) { shown = true; await page.bringToFront(); await shot("run-going", true); }
      const run = await api("GET", `${R}/actions/runs/${String(id)}`);
      if (run.json.status === "completed") { if (done++ === 0) console.log("  .. REST says completed:", run.json.conclusion); if (done > 2) break; }
    }
    check("the run finished", done > 0);
    check("neither page reloaded", loads["1440"] === 1 && loads["390"] === 1, loads);
    for (const [name] of views) check(`at ${name} the page says it failed, with no reload`, /fail/i.test(last[name] ?? ""));
    const before = asks["1440"] ?? 0;
    await page.bringToFront();
    await pause(13_000);
    check("a finished run's page stops asking", (asks["1440"] ?? 0) === before, (asks["1440"] ?? 0) - before);
    await shot("run-failed", true);
    await page.setViewportSize({ width: 390, height: 844 });
    await shot("run-failed-390", true);
    await narrow.close();
  });
}

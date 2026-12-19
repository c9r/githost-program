// A wiki whose repository can't be asked what it is: what its pages say, and what becomes of words being
// written as it happens. The branch this runs on makes the repository refuse while its description says
// "unasked"; nothing else differs. Made-up data only.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { createRequire } from "node:module";
const R = resolve(process.env.GITHOST!);
const { chromium } = createRequire(join(R, "package.json"))("playwright-core") as typeof import("playwright-core");
const { capture } = (await import(join(R, "tests/ui/capture.ts"))) as { capture: (p: unknown, o?: { full?: boolean }) => Promise<Buffer> };
const [base, seedFile, out] = process.argv.slice(2) as [string, string, string];
const seed = JSON.parse(readFileSync(seedFile, "utf8")) as { session: string; token: string };
mkdirSync(out, { recursive: true });
let bad = 0;
const must = (ok: boolean, s: string): void => { if (!ok) bad++; console.log(`${ok ? "ok  " : "FAIL"} ${s}`); };
const patch = async (repo: string, body: object): Promise<void> => {
  const r = await fetch(`${base}/api/v3/repos/${repo}`, { method: "PATCH", headers: { authorization: `Bearer ${seed.token}`, "content-type": "application/json" }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error(`PATCH ${repo}: ${r.status} ${await r.text()}`);
};
const repo = "geo/atlas", words = "Words nobody wants to lose.";
const browser = await chromium.launch({ channel: "chrome" });
for (const theme of ["light", "dark"] as const)
  for (const width of [390, 1440]) {
    const v = `${theme}.${width}`;
    const ctx = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: theme });
    await ctx.addCookies([{ name: "githost_session", value: seed.session, url: base }]);
    const p = await ctx.newPage();
    const look = async (name: string): Promise<string> => {
      writeFileSync(join(out, `${name}.${v}.png`), await capture(p, { full: true }));
      return ((await p.locator("main").first().innerText()) ?? "").replaceAll(/\s+/g, " ").slice(0, 420);
    };
    try {
      await patch(repo, { description: "Maps" });
      await p.goto(`${base}/${repo}/wiki/Home/_edit`);
      await p.locator("textarea#wk-body").fill(`# Home\n\n${words} ${v}\n`);
      await patch(repo, { description: "unasked" });
      const [posted] = await Promise.all([p.waitForResponse((r) => r.request().method() === "POST" && r.url().includes("/wiki/")), p.locator(".wk-acts button", { hasText: "Save" }).click()]);
      await p.waitForLoadState();
      console.log(`     ${v} saving answers ${posted.status()}: ${await look("u1-save")}`);
      const kept = p.locator("textarea#wk-body");
      must((await kept.count()) === 1 && (await kept.inputValue()).includes(words), `${v} the words are still there after a save that couldn't be made`);
      for (const [name, at] of [["u2-home", "wiki"], ["u3-page", "wiki/Architecture"], ["u4-edit", "wiki/Home/_edit"], ["u5-new", "wiki/_new"]] as const) {
        const r = await p.goto(`${base}/${repo}/${at}`);
        const said = await look(name);
        console.log(`     ${v} /${at} answers ${r?.status()}: ${said}`);
        must((r?.status() ?? 0) >= 500 && !/Create the first page|no pages yet|doesn't have a wiki|not found/i.test(said), `${v} /${at} says it couldn't be read, not that it's empty or missing`);
      }
      // Asked again once it answers, the same text saves.
      await p.goto("about:blank");
      await patch(repo, { description: "Maps" });
      const r = await p.goto(`${base}/${repo}/wiki`);
      must(r?.status() === 200, `${v} the wiki reads again once its repository answers (${r?.status()})`);
    } catch (e) { must(false, `${v} stopped: ${(e as Error).message}`); }
    await ctx.close();
  }
await browser.close();
console.log(`${bad} FAIL`);
process.exit(1); // red on purpose, so the pictures upload

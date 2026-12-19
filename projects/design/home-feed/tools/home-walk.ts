// Home used signed in, on the seeded team (scripts/demo-team.ts): serves and seeds it, makes the Project
// "Harbor launch" (harbor-launch.ts, beside this), then opens Home as mara at 390 and 1440, light and dark,
// follows its links, and takes pictures. For a GitHub machine: commit this and harbor-launch.ts as scripts/ on
// a throwaway commit, then `node $CARGO_HOME/../away.ts --keep -- 'node scripts/home-walk.ts'`. The workflow
// keeps .web-logs/ only from a job that failed, so it always ends red: read its "walk:" line, and fetch the
// pictures with `gh run download <run> -n web-logs-0`.
import { spawn, spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { createInterface } from "node:readline";
import { chromium, type Page } from "playwright-core";
import { signInAgain } from "../tests/signin/claim.ts";
import { capture } from "../tests/ui/capture.ts";

const PORT = "8797";
const BASE = `http://127.0.0.1:${PORT}`;
const OUT = ".web-logs/home";
mkdirSync(OUT, { recursive: true });
const notes: string[] = [];
let bad = 0;
const note = (s: string): void => { notes.push(s); console.log(s); };
const must = (ok: boolean, s: string): void => { if (!ok) bad++; note(`${ok ? "ok  " : "FAIL"} ${s}`); };

const demo = spawn(process.execPath, ["scripts/demo-team.ts", "/tmp/team"], { env: { ...process.env, PORT }, stdio: ["ignore", "pipe", "inherit"] });
await new Promise<void>((ready, fail) => {
  demo.on("exit", (c) => { fail(new Error(`demo-team exited ${String(c)}`)); });
  createInterface({ input: demo.stdout }).on("line", (l) => { console.log(l); if (l.includes("is seeded")) ready(); });
});
try {
  const session = await signInAgain(BASE, "mara");
  const made = spawnSync(process.execPath, ["scripts/harbor-launch.ts", BASE], { env: { ...process.env, SESSION: session }, encoding: "utf8" });
  must(made.status === 0, `Harbor launch: ${(made.stdout + made.stderr).trim().slice(0, 600)}`);
  const browser = await chromium.launch({ channel: "chrome" });
  const look = async (page: Page, name: string, full = true): Promise<void> => {
    const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    must(over <= 0, `${name}: ${over > 0 ? `${String(over)}px too wide` : "fits its width"}`);
    writeFileSync(`${OUT}/${name}.png`, await capture(page, { full }));
  };
  for (const [width, height] of [[390, 844], [1440, 900]] as const)
    for (const colorScheme of ["light", "dark"] as const) {
      const v = `${String(width)}.${colorScheme}`;
      const ctx = await browser.newContext({ viewport: { width, height }, colorScheme, timezoneId: "America/Los_Angeles" });
      await ctx.addCookies([{ name: "githost_session", value: session, url: BASE }]);
      const page = await ctx.newPage();
      page.setDefaultTimeout(60_000);
      page.on("pageerror", (e) => { must(false, `${v} script error: ${e.message}`); });
      await page.goto(`${BASE}/`);
      await look(page, `home.${v}.first`, false);
      await look(page, `home.${v}`);
      if (v === "1440.light") {
        note(`Home says:\n${await page.locator("main").innerText()}`);
        const hrefs = await page.locator("main a[href]").evaluateAll((as) => [...new Set(as.map((a) => (a as HTMLAnchorElement).href))]);
        for (const href of hrefs) {
          if (!href.startsWith(BASE)) { note(`     leaves githost: ${href}`); continue; }
          const r = await page.request.get(href);
          must(r.ok(), `${String(r.status())} ${href.slice(BASE.length)}`);
        }
      }
      await page.goto(`${BASE}/?ready=all`);
      await look(page, `ready-all.${v}`);
      await page.goto(`${BASE}/agents`);
      await look(page, `agents.${v}`, false);
      if (v === "1440.light") note(`/agents says:\n${(await page.locator("main").innerText()).slice(0, 5000)}`);
      await ctx.close();
    }
  await browser.close();
} catch (e) {
  must(false, `stopped: ${String((e as Error).stack).slice(0, 1500)}`);
} finally {
  demo.kill("SIGTERM");
}
note(bad === 0 ? "walk: passed" : `walk: ${String(bad)} failed`);
writeFileSync(`${OUT}/notes.txt`, notes.join("\n"));
// Red on purpose: only a failed job keeps its pictures.
setTimeout(() => process.exit(1), 5000);

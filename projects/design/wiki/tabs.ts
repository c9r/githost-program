// The wiki in a browser, one person with two tabs: different lines, the same line, undo, going back, then
// signed out and by git clone. GITHOST=. node scripts/wiki-tabs.ts <base> <seed.json> <out>. Made-up data only.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { createRequire } from "node:module";
const R = resolve(process.env.GITHOST!);
const { chromium } = createRequire(join(R, "package.json"))("playwright-core") as typeof import("playwright-core");
const { capture } = (await import(join(R, "tests/ui/capture.ts"))) as { capture: (p: unknown, o?: { full?: boolean }) => Promise<Buffer> };
const [base, seedFile, out] = process.argv.slice(2) as [string, string, string];
const seed = JSON.parse(readFileSync(seedFile, "utf8")) as { session: string; token: string };
mkdirSync(out, { recursive: true });
let bad = 0, good = 0;
const must = (ok: boolean, s: string): void => { if (ok) good++; else bad++; console.log(`${ok ? "ok  " : "FAIL"} ${s}`); };
const browser = await chromium.launch({ channel: "chrome" });
const T = { timeout: 30_000 };
for (const width of [1440, 390]) {
  const name = `tabs-${width}`, wiki = `${base}/geo/${name}/wiki`;
  try {
    const made = await fetch(`${base}/api/v3/orgs/geo/repos`, { method: "POST", headers: { authorization: `Bearer ${seed.token}`, "content-type": "application/json" }, body: JSON.stringify({ name, private: false }) });
    if (made.status !== 201) throw new Error(`no repository: ${made.status}`);
    const ctx = await browser.newContext({ viewport: { width, height: 900 } });
    ctx.setDefaultTimeout(30_000);
    await ctx.addCookies([{ name: "githost_session", value: seed.session, url: base }]);
    const a = await ctx.newPage(), b = await ctx.newPage();
    type P = typeof a;
    const body = (p: P) => p.locator("textarea#wk-body");
    const save = (p: P) => p.locator(".wk-acts button", { hasText: "Save" }).click();
    const shot = async (n: string, p: P) => { writeFileSync(join(out, `${n}.${width}.png`), await capture(p, { full: true })); };
    const main = async (p: P) => await p.locator("main").innerText();
    const edit = async (p: P, from: string, to: string) => { const t = await body(p).inputValue(); if (!t.includes(from)) throw new Error(`the editor has no "${from}"`); await body(p).fill(t.replace(from, to)); };
    const both = async () => { for (const p of [a, b]) { await p.goto(`${wiki}/Home/_edit`); await body(p).waitFor(); } };
    await a.goto(`${base}/geo/${name}`);
    await a.getByRole("link", { name: /^Wiki/ }).first().click();
    await a.waitForURL(/\/wiki$/, T);
    await a.getByRole("link", { name: "Start Home" }).click();
    await body(a).fill("# Home\n\nFirst line.\n\nMiddle line.\n\nLast line.\n");
    await save(a); await a.waitForURL(/\/wiki$/, T);
    must((await main(a)).includes("Middle line."), `${width}: Home is started and reads`);
    await both();
    await edit(a, "First line.", "First line, from tab one."); await save(a); await a.waitForURL(/\/wiki/, T);
    await edit(b, "Last line.", "Last line, from tab two."); await save(b); await b.waitForURL(/merged=1/, T);
    await b.reload();
    let t = await main(b); must(t.includes("from tab one") && t.includes("from tab two"), `${width}: two tabs, different lines: both edits are kept`); await shot("t1-merged", b);
    await both();
    await edit(a, "Middle line.", "Middle line, as tab one has it."); await save(a); await a.waitForURL(/\/wiki$/, T);
    await edit(b, "Middle line.", "Middle line, as tab two has it."); await save(b); await b.locator(".wk-moved").waitFor();
    const says = await b.locator(".wk-moved").innerText();
    must(says.includes("as tab one has it") && says.includes("as tab two has it") && says.includes("Nothing is saved yet"), `${width}: two tabs, the same line: the second isn't saved, and shows both`);
    must((await body(b).inputValue()).includes("as tab two has it"), `${width}: what the second tab wrote is still in the editor`); await shot("t2-conflict", b);
    await a.reload(); must((await main(a)).includes("as tab one has it"), `${width}: meanwhile the page is the first tab's`);
    await edit(b, "as tab two has it", "as they agreed"); await save(b); await b.waitForURL(/\/wiki/, T);
    must((await main(b)).includes("as they agreed"), `${width}: settled in the editor, it saves`);
    await b.goto(`${wiki}/Home/_history`);
    const n = await b.locator(".wk-edit").count(); must(n === 5, `${width}: its history lists the five edits (${n})`); await shot("t3-history", b);
    await b.locator(".wk-msg").nth(n - 2).click();
    await b.getByRole("button", { name: "Undo this edit" }).click(); await b.waitForURL(/undone=1/, T);
    t = await main(b); must(!t.includes("from tab one") && t.includes("from tab two") && t.includes("as they agreed"), `${width}: undoing the first of them takes out that edit alone`); await shot("t4-undone", b);
    await b.goto(`${wiki}/Home/_history`); await b.locator(".wk-msg").nth(1).click();
    await b.getByRole("link", { name: "See the page as it was" }).click(); await b.getByRole("link", { name: "go back to this version" }).click(); await b.waitForURL(/version=/, T);
    await save(b); await b.waitForURL(/\/wiki$/, T);
    t = await main(b); must(t.includes("from tab one") && t.includes("as they agreed"), `${width}: going back to the version before puts it back`);
    const out2 = await (await browser.newContext({ viewport: { width, height: 900 } })).newPage();
    await out2.goto(wiki); t = await main(out2);
    must(t.includes("as they agreed") && (await out2.locator('main a[href*="_edit"], main a[href*="_new"]').count()) === 0, `${width}: signed out, it reads, with nothing to edit it`); await shot("t5-signed-out", out2);
    const d = mkdtempSync(join(tmpdir(), "tabs-"));
    try { execFileSync("git", ["-c", "credential.helper=", "clone", "-q", `${wiki.replace(/\/wiki$/, "")}.wiki.git`, join(d, "c")], { env: { ...process.env, GIT_TERMINAL_PROMPT: "0" }, stdio: "pipe" }); must(readFileSync(join(d, "c/Home.md"), "utf8").includes("as they agreed"), `${width}: cloned without signing in, it's the same page`); } finally { rmSync(d, { recursive: true, force: true }); }
    await ctx.close();
  } catch (e) { must(false, `${width}: stopped: ${(e as Error).message.slice(0, 300)}`); }
}
await browser.close();
console.log(`${good} ok, ${bad} FAIL`);
process.exit(1); // red on purpose, so the pictures upload

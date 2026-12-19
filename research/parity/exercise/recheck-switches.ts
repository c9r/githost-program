// P25's workflow switches (githost main e3043e216a or later), on the agent recheck Project: each workflow,
// auto-archive and auto-add has a switch beside its name that saves as it's turned, and Save shows only once a
// setting beside it changes. In Chrome, then in WebKit by taps (PROGRAM_WEBKIT, WEBKIT_CORE as in
// recheck-add-more.ts). Every switch is left as it was found.
import { say, seed, B, OWNER } from "./lib.ts";
import { kit } from "./recheck-kit.ts";
const { browser, page, all, step, frame } = await kit("agent");
const url = `${B}/orgs/${OWNER}/projects/${all.agent.number}/workflows`;
const states = (pg: any) => pg.$$eval("[data-pjw-switch]", (s: Element[]) => s.map((x) => {
  const i = x as HTMLInputElement; const name = document.getElementById(i.getAttribute("aria-labelledby") ?? "")?.textContent?.trim() ?? i.id;
  return `${name}: ${i.checked ? "on" : "off"} (role ${i.getAttribute("role")})`;
}));
const said = async (pg: any) => (await pg.$$eval(".flash", (e: Element[]) => e.map((x) => (x as HTMLElement).innerText.replace(/\s+/g, " ").trim()).filter(Boolean))).join(" | ").slice(0, 200);
const saveShown = (pg: any, sheet: string) => pg.locator(`${sheet} .pjw-save`).first().isVisible();
// Turn one switch, by click or tap, and wait for the page it saves to.
const turn = async (pg: any, sel: string, tap: boolean) => { const s = pg.locator(sel).first(); await Promise.all([pg.waitForNavigation({ waitUntil: "load" }), tap ? s.tap() : s.click()]); return said(pg); };

const run = async (pg: any, tap: boolean, who: string) => {
  await pg.goto(url); const was = await states(pg); say(`${who} switches:`, JSON.stringify(was));
  say(`${who} a badge saying On or Off beside a name:`, await pg.locator(".pjw-badge, .badge:has-text('On'), .badge:has-text('Off')").count(), "| auto-archive's Save shown before typing:", await saveShown(pg, "#auto-archive"));
  // A workflow: turned the other way, then back.
  const first = pg.locator(".pjw-item [data-pjw-switch]").first(); const id = await first.getAttribute("id"); const on = await first.isChecked();
  say(`${who} turned ${id} ${on ? "off" : "on"}:`, await turn(pg, `#${id}`, tap)); await pg.goto(url); say(`${who} fresh load:`, (await pg.locator(`#${id}`).isChecked()) !== on);
  say(`${who} turned it back:`, await turn(pg, `#${id}`, tap)); await pg.goto(url); say(`${who} back as it was:`, (await pg.locator(`#${id}`).isChecked()) === on);
  // Auto-archive: a filter typed shows Save; the switch saves the filter with it.
  await pg.fill("#pjw-archive", "is:closed"); say(`${who} Save shown after typing a filter:`, await saveShown(pg, "#auto-archive"));
  const aa = await pg.locator("#pjw-on-archive").isChecked();
  say(`${who} auto-archive turned ${aa ? "off" : "on"}:`, await turn(pg, "#pjw-on-archive", tap)); await pg.goto(url);
  say(`${who} fresh load: auto-archive ${await pg.locator("#pjw-on-archive").isChecked() ? "on" : "off"}, filter "${await pg.inputValue("#pjw-archive")}"`);
  if ((await pg.locator("#pjw-on-archive").isChecked()) !== aa) say(`${who} put back:`, await turn(pg, "#pjw-on-archive", tap));
  await pg.goto(url); say(`${who} all as found:`, JSON.stringify(await states(pg)) === JSON.stringify(was));
};

await step("P25 in Chrome: the switches", async () => { await run(page, false, "Chrome"); await frame("switches"); });
await browser.close();

if (process.env.PROGRAM_WEBKIT) {
  const { webkit } = await import(process.env.WEBKIT_CORE!);
  // Taps, not clicks: headless WebKit on macOS sends a mouse click far from where it's aimed. The endpoint's address
  // holds a credential, so an error from it isn't passed on.
  const wk = await webkit.connect(process.env.PROGRAM_WEBKIT, { timeout: 120_000 }).catch(() => { throw new Error("the WebKit endpoint refused or didn't answer"); });
  const c = await wk.newContext({ viewport: { width: 1440, height: 900 }, hasTouch: true }); await c.addCookies([{ name: "githost_session", value: seed.session, url: B }]);
  const pg = await c.newPage(); pg.setDefaultTimeout(60_000);
  say(`\n== P25 in WebKit ${wk.version()}, by taps: the switches`);
  try { await run(pg, true, "WebKit"); await pg.screenshot({ path: `${process.env.TMPDIR}/frames/switches-webkit.png` }); } catch (e) { say("FAILED:", String(e).split("\n").slice(0, 3).join(" ").slice(0, 300)); }
  await wk.close();
}

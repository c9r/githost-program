// What the re-check scripts share: their Project, waits long enough for a loaded machine, a step that reports and goes on.
import { readFileSync } from "node:fs";
import { open, say, B, tmp, OWNER } from "./lib.ts";

export async function kit(name: string) {
  const all = JSON.parse(readFileSync(`${tmp}/recheck.json`, "utf8"));
  const p = all[name];
  const o = await open();
  o.page.setDefaultTimeout(60_000);
  const url = `${B}/orgs/${OWNER}/projects/${p.number}`;
  const text = async (sel = "main") => (await o.page.innerText(sel)).replace(/\s+/g, " ");
  const flash = async () => (await o.page.$$eval(".flash", (e: Element[]) => e.map((x) => (x as HTMLElement).innerText.replace(/\s+/g, " ").trim()).filter(Boolean))).join(" | ").slice(0, 300);
  const tabs = async () => o.page.$$eval('nav[aria-label="Views"] a', (a: Element[]) => a.map((x) => (x as HTMLElement).innerText.trim()));
  const shown = async (sel: string) => o.page.$$eval(sel, (e: Element[]) => e.map((x) => (x as HTMLElement).innerText.replace(/\s+/g, " ").trim() || x.getAttribute("aria-label") || "").filter(Boolean));
  /** Open a popover by its id, from the button that names it. */
  const pop = async (id: string) => { await o.page.locator(`button[popovertarget="${id}"]:visible`).first().click(); await o.page.locator(`#${id}`).waitFor({ state: "visible" }); };
  /** Click something that navigates, and wait for the page it lands on. */
  const go = async (loc: any) => { await Promise.all([o.page.waitForNavigation({ waitUntil: "load" }), loc.click()]); };
  const step = async (what: string, f: () => Promise<void>) => {
    say(`\n== ${what}`);
    try { await f(); } catch (e) { say("FAILED:", String(e).split("\n").slice(0, 3).join(" ").slice(0, 300)); }
  };
  return { ...o, p, all, url, text, flash, tabs, shown, pop, go, step, say };
}

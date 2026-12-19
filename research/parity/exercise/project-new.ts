// New project from a repository's Projects tab, then look at where it lands.
import { open, say, B } from "./lib.ts";

const { browser, page, frame } = await open();
await page.goto(B + "/geo/orbit/projects");
await page.click('.rp-new button:has-text("New project")');
await page.fill("#rp-new-title", "Parity launch");
await Promise.all([page.waitForNavigation(), page.press("#rp-new-title", "Enter")]);
say("landed:", page.url());
await page.waitForTimeout(500);
say((await page.innerText("main")).slice(0, 1500));
const controls = await page.$$eval("main button, main a, main input, main select, main summary", (els) =>
  els.map((e) => `${e.tagName.toLowerCase()}: ${((e as HTMLElement).innerText || e.getAttribute("aria-label") || (e as HTMLInputElement).name || "").trim().replace(/\s+/g, " ").slice(0, 50)} ${e.getAttribute("href") ?? e.getAttribute("popovertarget") ?? (e as HTMLInputElement).value ?? ""}${e.hasAttribute("disabled") ? " [disabled]" : ""}`));
say("controls:\n  " + [...new Set(controls)].join("\n  "));
await frame("project-new-landed");
await browser.close();

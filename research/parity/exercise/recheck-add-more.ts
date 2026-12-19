// P19's Add from a repository, the pieces after githost main 89092db493: items already on the Project ticked,
// disabled and "Already added"; each row's kind and state icon; the Repository field suggesting as you type. In
// Chrome, and in WebKit by taps and keys (PROGRAM_WEBKIT, with WEBKIT_CORE a playwright-core at the version
// PROGRAM_WEBKIT_PLAYWRIGHT names). `TAG` is recheck-move.ts's, whose "Pick" issues are on the items Project.
import { readFileSync } from "node:fs";
import { say, seed, tmp, B, OWNER } from "./lib.ts";
import { kit } from "./recheck-kit.ts";
const tag = process.env.TAG!;
const it = JSON.parse(readFileSync(`${tmp}/recheck.json`, "utf8")).items, add = `${B}/orgs/${OWNER}/projects/${it.number}/views/1/add`;
const rows = (page: any) => page.$$eval(".pjr-rows li", (li: Element[]) => li.map((x) => {
  const box = x.querySelector("input[type=checkbox]") as HTMLInputElement | null;
  const icon = x.querySelector(".pj-state"); const named = icon?.querySelector("[aria-label]")?.getAttribute("aria-label") ?? icon?.querySelector("title")?.textContent ?? "";
  return `${box?.checked ? "☑" : "☐"}${box?.disabled ? " disabled" : ""} [${named.trim() || "no icon name"}] ${(x.querySelector(".pjr-t") as HTMLElement)?.innerText.trim()}${x.querySelector(".pjr-already") ? " — " + (x.querySelector(".pjr-already") as HTMLElement).innerText.trim() : ""}`;
}));
const suggested = async (page: any, typed: string, keys: boolean) => {
  const f = page.locator("[data-pjr-repo]"); await f.fill(""); if (keys) { await f.focus(); await page.keyboard.type(typed, { delay: 60 }); } else await f.fill(typed);
  await page.waitForTimeout(2500); return page.$$eval("#pjr-recent option", (o: Element[]) => o.map((x) => (x as HTMLOptionElement).value));
};

{
  const { browser, page, step } = await kit("items");
  await step("P19 in Chrome: Already added, the icons, and the Repository field's suggestions", async () => {
    await page.goto(`${add}?repo=${OWNER}/atlas&q=${tag}&state=all`);
    say("rows:", JSON.stringify(await rows(page), null, 0));
    await page.goto(`${add}?repo=${OWNER}/orbit&state=all`); say("geo/orbit rows (a merged pull request among them):", JSON.stringify((await rows(page)).slice(0, 4)));
    await page.goto(add); say("typed 'atl':", JSON.stringify(await suggested(page, "atl", true)), "| typed 'geo/':", JSON.stringify((await suggested(page, "geo/", true)).slice(0, 8)), "| typed 'zz-none':", JSON.stringify(await suggested(page, "zz-none", true)));
  });
  await browser.close();
}

if (process.env.PROGRAM_WEBKIT) {
  const { webkit } = await import(process.env.WEBKIT_CORE!);
  // Taps, not clicks: headless WebKit on macOS sends a mouse click far from where it's aimed. The endpoint's address
  // holds a credential, so an error from it isn't passed on.
  const browser = await webkit.connect(process.env.PROGRAM_WEBKIT, { timeout: 120_000 }).catch(() => { throw new Error("the WebKit endpoint refused or didn't answer"); });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, hasTouch: true });
  await ctx.addCookies([{ name: "githost_session", value: seed.session, url: B }]);
  const page = await ctx.newPage(); page.setDefaultTimeout(60_000);
  say(`\n== P19 in WebKit ${browser.version()}, by taps and keys`);
  try {
    await page.goto(`${add}?repo=${OWNER}/atlas&q=${tag}&state=all`);
    say("rows:", JSON.stringify(await rows(page)));
    const done = page.locator(".pjr-rows li.pjr-is input[type=checkbox]").first(), free = page.locator(".pjr-rows li:not(.pjr-is) input[type=checkbox]").first();
    if (await done.count()) { await done.tap({ force: true }); say("tapped an Already added box: still checked", await done.isChecked(), "| disabled", await done.isDisabled()); }
    if (await free.count()) { await free.tap(); say("tapped a free box: checked", await free.isChecked()); await free.tap(); say("tapped again: checked", await free.isChecked()); }
    await page.locator(".pjr-states a", { hasText: "Open" }).first().tap(); await page.waitForLoadState("load"); say("tapped Open: url", page.url().split("?")[1]);
    await page.goto(add); say("typed 'atl' by keys:", JSON.stringify(await suggested(page, "atl", true)));
    await page.screenshot({ path: `${tmp}/frames/add-more-webkit.png` });
  } catch (e) { say("FAILED:", String(e).split("\n").slice(0, 3).join(" ").slice(0, 300)); }
  await browser.close();
}

// P23: a new roadmap's Date fields menu, picked from as a person does, the Dates form; and P24's Make public.
import { kit } from "./recheck-kit.ts";
import { gql, B } from "./lib.ts";
const { browser, page, p, url, text, flash, pop, go, step, say, frame, ctx } = await kit("admin");
await step("P23: the Date fields menu, a start and then a target, as a person picks them", async () => {
  await page.goto(`${url}/views/1`); await pop("vt-new"); await go(page.locator("#vt-new button[name=layout][value=roadmap]"));
  const button = () => page.locator("button.menu-btn", { hasText: "Date fields" }).first(); const menu = () => page.locator(".rm-menu").first();
  const state = async () => ({ address: page.url().split("?")[1] ?? "", menu: (await menu().locator("a").evaluateAll((a: Element[]) => a.map((x) => (x as HTMLElement).textContent!.replace(/\s+/g, " ").trim() + (x.getAttribute("aria-current") ?? x.getAttribute("aria-checked") ?? "" )))), bars: await page.locator(".rm-bar").count() });
  say("new roadmap:", await state());
  for (const [i, f] of [[0, "Start"], [1, "Target"]] as const) {
    await button().click(); await frame(`recheck-dates-${i}`);
    const l = menu().locator("a", { hasText: f }); const c = await l.count(); await go(l.nth(c > 1 ? i : 0)); say(`picked ${f}:`, await state());
  }
});
await step("P23: an undated item's dates, in its Dates form", async () => {
  const d = page.locator("button.rm-datesbtn").nth(2); say("form of:", await d.getAttribute("aria-label")); const id = await d.getAttribute("popovertarget"); const was = await page.locator(".rm-bar").count();
  await d.hover(); await d.click(); const i = page.locator(`#${id} input[type=date]`); await i.nth(0).fill("2026-12-21"); await i.nth(1).fill("2026-12-24"); await frame("recheck-dates-form");
  await page.locator(`#${id} button.btn-primary`).first().click(); await page.waitForTimeout(8000); await page.reload(); say("bars before and after:", was, await page.locator(".rm-bar").count(), "|", await page.locator("a.rm-bar").evaluateAll((a: Element[]) => a.map((x) => x.getAttribute("aria-label"))));
});
await step("P24: Make public, seen signed out, and private again", async () => {
  const isPublic = async () => (await gql(`query($p:ID!){node(id:$p){... on ProjectV2{public}}}`, { p: p.id })).data?.node.public;
  const out = await ctx.browser().newContext(); const there = async () => { const q = await out.newPage(); const r = await q.goto(`${url}/views/1`, { timeout: 60_000 }); const t = `${r?.status()} ${q.url().replace(B, "")}`; await q.close(); return t; };
  say("private, signed out:", await there());
  for (const want of ["public", "private"]) {
    await page.goto(`${url}/settings`); await go(page.locator("main button", { hasText: `Make ${want}` }).first()); say(`Make ${want}:`, await flash(), "| API public:", await isPublic(), "| signed out:", await there());
  }
  await out.close();
});
await browser.close();

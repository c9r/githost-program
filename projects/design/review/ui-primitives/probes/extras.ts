// Probes beyond the popup battery: the drawer's background, docs search, Confirm, stacked board menus.
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { DESK, PHONE, ctx, go, focus, axChromium, snap, closeAll, save, GITHOST, type Eng } from "./lib.ts";
const shots = join(process.env.TMPDIR!, "audit", "frames");
mkdirSync(shots, { recursive: true });
const { capture } = (await import(join(GITHOST, "tests/ui/capture.ts"))) as { capture: (p: unknown, o?: unknown) => Promise<Buffer> };
const rows: Record<string, unknown>[] = [];
const frame = async (e: Eng, p: import("playwright-core").Page, name: string) => {
  const buf = e === "chromium" ? await capture(p) : await p.screenshot();
  writeFileSync(join(shots, `${name}.${e}.png`), buf);
};
for (const e of ["chromium", "webkit"] as Eng[]) {
  // 1. Drawer: what's behind it while open.
  {
    const c = await ctx(e, PHONE);
    const p = await go(c, "/acceptance/atlas");
    const r: Record<string, unknown> = { id: "drawer-background", engine: e };
    await p.locator(".drawer > summary").tap();
    await p.waitForTimeout(200);
    r.open = await p.evaluate(() => (document.querySelector(".drawer") as HTMLDetailsElement).open);
    r.mainInAxTree = e === "chromium" ? await axChromium(p, "main") : (await snap(p, "main")).slice(0, 80);
    r.mainInert = await p.evaluate(() => (document.querySelector("main") as HTMLElement).inert || !!document.querySelector("main")!.closest("[inert]"));
    // Tab from the last link in the drawer
    await p.locator(".drawer-panel .nav-list a").last().focus();
    await p.keyboard.press("Tab");
    r.tabAfterLastDrawerLink = await focus(p, ".drawer");
    r.drawerStillOpen = await p.evaluate(() => (document.querySelector(".drawer") as HTMLDetailsElement).open);
    r.focusedBehindScrimVisible = await p.evaluate(() => { const a = document.activeElement as HTMLElement; const b = a.getBoundingClientRect(); const top = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return top === a || a.contains(top); });
    await frame(e, p, "drawer-tab-escapes-behind-scrim");
    // scroll behind
    await p.locator(".drawer-panel .nav-list a").first().focus();
    await p.evaluate(() => scrollTo(0, 0));
    await p.mouse.move(370, 600);
    await p.mouse.wheel(0, 600);
    await p.waitForTimeout(300);
    r.pageScrollsBehindDrawer = (await p.evaluate(() => scrollY)) > 0;
    // tap on the scrim (after 5284e6a7f)
    await p.touchscreen.tap(375, 700);
    await p.waitForTimeout(200);
    r.scrimTapCloses = !(await p.evaluate(() => (document.querySelector(".drawer") as HTMLDetailsElement).open));
    r.focusAfterScrimTap = await focus(p, ".drawer");
    rows.push(r); console.log(JSON.stringify(r));
    await c.close();
  }
  // 2. Docs search
  {
    const c = await ctx(e, DESK);
    const p = await go(c, "/docs");
    const r: Record<string, unknown> = { id: "docs-search", engine: e };
    const box = p.locator("form[data-docs-search] input[name=q]").first();
    if (await box.isVisible()) {
      await box.fill("review");
      await p.waitForTimeout(1500);
      r.resultsShown = await p.evaluate(() => !(document.querySelector(".docs-search-live") as HTMLElement).hidden);
      r.inputAx = e === "chromium" ? await axChromium(p, "form[data-docs-search] input[name=q]") : await snap(p, "form[data-docs-search] input[name=q]");
      r.inputAria = await box.evaluate((i) => ({ expanded: i.getAttribute("aria-expanded"), controls: i.getAttribute("aria-controls"), role: i.getAttribute("role") }));
      await box.press("ArrowDown");
      r.focusAfterArrowDown = await focus(p, "form[data-docs-search]");
      await p.keyboard.press("Escape");
      r.escapeCloses = await p.evaluate(() => (document.querySelector(".docs-search-live") as HTMLElement).hidden);
      r.focusAfterEscape = await focus(p, "form[data-docs-search]");
      await box.fill("reviews");
      await p.waitForTimeout(1500);
      await p.keyboard.press("Tab");
      for (let i = 0; i < 12; i++) { const f = await focus(p, "form[data-docs-search]"); if (f.startsWith("OUT")) break; await p.keyboard.press("Tab"); }
      r.openAfterTabOut = await p.evaluate(() => !(document.querySelector(".docs-search-live") as HTMLElement).hidden);
    } else r.note = "box not visible";
    rows.push(r); console.log(JSON.stringify(r));
    await c.close();
  }
  // 3. Confirm, in place
  {
    const c = await ctx(e, PHONE);
    const p = await go(c, "/settings/agents?confirm=revoke&login=scout");
    const r: Record<string, unknown> = { id: "confirm", engine: e };
    r.focusOnLoad = await focus(p, ".confirm");
    r.ax = e === "chromium" ? await axChromium(p, ".confirm") : (await snap(p, ".confirm")).slice(0, 160);
    r.inViewport = await p.evaluate(() => { const b = document.querySelector(".confirm")!.getBoundingClientRect(); return b.top >= 0 && b.top < innerHeight; });
    rows.push(r); console.log(JSON.stringify(r));
    await c.close();
  }
  // 4. Board: two card menus at once; Escape
  {
    const c = await ctx(e, DESK);
    const p = await go(c, "/acceptance/orbit/projects/board");
    const r: Record<string, unknown> = { id: "board-stacking", engine: e };
    const sums = p.locator(".board-move > summary");
    r.cardMenus = await sums.count();
    if ((await sums.count()) >= 2) {
      // summary.click() in the page: the first open panel covers the next card's button, so a pointer can't reach it.
      r.nextButtonCoveredByOpenMenu = await p.evaluate(() => { const s = document.querySelectorAll<HTMLElement>(".board-move > summary"); s[0]!.click(); const b = s[1]!.getBoundingClientRect(); const t = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return !s[1]!.contains(t); });
      await p.evaluate(() => { const s = document.querySelectorAll<HTMLElement>(".board-move > summary"); s[1]!.click(); document.querySelector<HTMLElement>(".col-edit > summary")?.click(); document.querySelector<HTMLElement>(".board-add > summary")?.click(); });
      await p.waitForTimeout(150);
      r.openAtOnce = await p.evaluate(() => document.querySelectorAll(".board-move[open], .col-edit[open], .board-add[open]").length);
      r.firstMenuCovered = await p.evaluate(() => { const m = document.querySelector(".board-move[open] .board-move-menu"); if (!m) return null; const b = m.getBoundingClientRect(); const t = document.elementFromPoint(b.left + b.width / 2, b.bottom - 8); return !m.contains(t); });
      await frame(e, p, "board-menus-stack");
      await p.keyboard.press("Escape");
      r.openAfterEscape = await p.evaluate(() => document.querySelectorAll(".board-move[open], .col-edit[open], .board-add[open]").length);
    }
    rows.push(r); console.log(JSON.stringify(r));
    await c.close();
  }
}
save("extras", rows);
await closeAll();

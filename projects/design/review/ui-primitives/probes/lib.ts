// Shared probe helpers for the ui-primitives audit: connect to Chromium (CDP) or WebKit, sign in, and
// measure a popup-like component (open, Escape, outside click and tap, Tab, arrows, scroll, AX).
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createRequire } from "node:module";
import type { Browser, BrowserContext, Page } from "playwright-core";

const TMP = process.env.TMPDIR!;
const req = createRequire(join(TMP, "pw", "x.js"));
const reqW = createRequire(join(TMP, "pw-webkit", "x.js"));
const pw = req("playwright-core") as typeof import("playwright-core");
const pwW = reqW("playwright-core") as typeof import("playwright-core");
export const cfg = JSON.parse(readFileSync(join(TMP, "audit", "base.json"), "utf8")) as { base: string; session: string; human: string };
export type Eng = "chromium" | "webkit";
/** The githost checkout (for tests/ui/capture.ts). */
export const GITHOST = process.env.GITHOST_DIR ?? "../githost";

const browsers: Partial<Record<Eng, Browser>> = {};
export async function browser(e: Eng): Promise<Browser> {
  if (browsers[e]) return browsers[e]!;
  const b = e === "chromium" ? await pw.chromium.connectOverCDP(process.env.PROGRAM_BROWSER!, { timeout: 180000 }) : await pwW.webkit.connect(process.env.PROGRAM_WEBKIT!, { timeout: 180000 });
  browsers[e] = b;
  return b;
}
export async function closeAll() {
  for (const b of Object.values(browsers)) await b?.close().catch(() => {});
}
export interface View { w: number; h: number; touch?: boolean; signedOut?: boolean }
export const DESK: View = { w: 1440, h: 900 };
export const PHONE: View = { w: 390, h: 844, touch: true };
export async function ctx(e: Eng, v: View): Promise<BrowserContext> {
  const b = await browser(e);
  const c = await b.newContext({ viewport: { width: v.w, height: v.h }, hasTouch: !!v.touch, isMobile: e === "chromium" ? false : undefined, deviceScaleFactor: 1 });
  if (!v.signedOut) await c.addCookies([{ name: "githost_session", value: cfg.session, url: cfg.base }]);
  return c;
}
export async function go(c: BrowserContext, path: string): Promise<Page> {
  const p = await c.newPage();
  await p.goto(cfg.base + path, { waitUntil: "load" });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(150);
  return p;
}

/** A short description of the focused element, and whether it's inside `root`. */
export async function focus(p: Page, root?: string): Promise<string> {
  return p.evaluate((root) => {
    const a = document.activeElement as HTMLElement | null;
    if (!a || a === document.body) return "body";
    const r = root ? document.querySelector(root) : null;
    const where = r ? (r.contains(a) ? "in" : "OUT") : "";
    const label = a.getAttribute("aria-label") ?? (a.textContent ?? "").trim().replace(/\s+/g, " ").slice(0, 32);
    return `${where ? where + ":" : ""}${a.tagName.toLowerCase()}${a.className && typeof a.className === "string" ? "." + a.className.split(" ")[0] : ""}"${label}"`;
  }, root);
}
export async function isOpen(p: Page, root: string): Promise<boolean> {
  return p.evaluate((root) => {
    const d = document.querySelector(root);
    if (!d) return false;
    if (d instanceof HTMLDetailsElement) return d.open;
    if (d instanceof HTMLDialogElement) return d.open;
    return !(d as HTMLElement).hidden;
  }, root);
}
export async function setOpen(p: Page, root: string, v: boolean) {
  await p.evaluate(([root, v]) => { const d = document.querySelector(root as string) as HTMLDetailsElement; d.open = v as boolean; }, [root, v] as const);
}

/** A point outside the component's open panel and toggle, on nothing interactive. */
export async function outsidePoint(p: Page, root: string, panel: string): Promise<{ x: number; y: number; hit: string } | null> {
  return p.evaluate(([root, panel]) => {
    const d = document.querySelector(root!)!;
    const pr = (d.querySelector(panel!) ?? d).getBoundingClientRect();
    const sr = d.querySelector("summary")?.getBoundingClientRect();
    const inR = (r: DOMRect | undefined, x: number, y: number) => !!r && x >= r.left - 8 && x <= r.right + 8 && y >= r.top - 8 && y <= r.bottom + 8;
    const W = innerWidth, H = innerHeight;
    const cands: [number, number][] = [];
    for (let y = H - 40; y > 60; y -= 37) for (let x = 20; x < W - 10; x += 41) cands.push([x, y]);
    // prefer points far from the panel
    cands.sort((a, b) => Math.hypot(b[0] - (pr.left + pr.right) / 2, b[1] - (pr.top + pr.bottom) / 2) - Math.hypot(a[0] - (pr.left + pr.right) / 2, a[1] - (pr.top + pr.bottom) / 2));
    for (const [x, y] of cands) {
      if (inR(pr, x, y) || inR(sr, x, y)) continue;
      const el = document.elementFromPoint(x, y);
      if (!el) continue;
      if (el.closest("a, button, input, select, textarea, label, summary, [tabindex]:not([tabindex='-1']), [contenteditable]")) continue;
      return { x, y, hit: el === d ? "the details itself (its ::before scrim)" : `${el.tagName.toLowerCase()}.${(el.className || "").toString().split(" ")[0]}` };
    }
    return null;
  }, [root, panel] as const);
}

/** The browser's own accessibility node for a selector (Chromium, through CDP). */
export async function axChromium(p: Page, sel: string): Promise<string> {
  const s = await p.context().newCDPSession(p);
  try {
    const { root } = await s.send("DOM.getDocument", { depth: 0 });
    const { nodeId } = await s.send("DOM.querySelector", { nodeId: root.nodeId, selector: sel });
    if (!nodeId) return "(no node)";
    const { nodes } = await s.send("Accessibility.getPartialAXTree", { nodeId, fetchRelatives: false });
    const n = nodes[0] as { role?: { value: string }; name?: { value: string }; properties?: { name: string; value: { value: unknown } }[]; ignored?: boolean };
    if (!n) return "(none)";
    const props = (n.properties ?? []).filter((x) => ["expanded", "haspopup", "focusable", "modal", "hidden"].includes(x.name)).map((x) => `${x.name}=${String(x.value.value)}`).join(" ");
    return `${n.ignored ? "ignored " : ""}${n.role?.value} "${n.name?.value ?? ""}" ${props}`.trim();
  } finally {
    await s.detach().catch(() => {});
  }
}
export async function snap(p: Page, sel: string): Promise<string> {
  return p.locator(sel).first().ariaSnapshot({ timeout: 2000 }).catch((e) => `(snapshot failed: ${(e as Error).message.split("\n")[0]})`);
}

export interface PopupSpec { id: string; path: string; root: string; panel: string; views: View[]; prep?: (p: Page) => Promise<void> }
export type Row = Record<string, unknown>;

/** The standard battery for a disclosure / popup: pointer, Escape, outside click and tap, keyboard, arrows, scroll, AX. */
export async function probePopup(e: Eng, s: PopupSpec, v: View): Promise<Row> {
  const r: Row = { id: s.id, engine: e, view: `${v.w}x${v.h}${v.touch ? " touch" : ""}` };
  const c = await ctx(e, v);
  try {
    const p = await go(c, s.path);
    await s.prep?.(p);
    const sum = `${s.root} > summary`;
    const vis = await p.locator(sum).first().isVisible().catch(() => false);
    if (!vis) { r.note = "toggle not visible at this width"; return r; }
    r.axClosed = e === "chromium" ? await axChromium(p, sum) : (await snap(p, s.root)).split("\n")[0];
    // pointer
    await p.locator(sum).first().click();
    await p.waitForTimeout(150);
    r.clickOpens = await isOpen(p, s.root);
    r.focusAfterClickOpen = await focus(p, s.root);
    r.axOpen = e === "chromium" ? await axChromium(p, sum) : (await snap(p, s.root)).split("\n").slice(0, 3).join(" / ");
    r.panelRect = await p.evaluate(([root, panel]) => { const b = document.querySelector(root!)!.querySelector(panel!)?.getBoundingClientRect(); return b ? { l: Math.round(b.left), t: Math.round(b.top), r: Math.round(b.right), b: Math.round(b.bottom), inViewport: b.left >= 0 && b.right <= innerWidth && b.top >= 0 && b.bottom <= innerHeight } : null; }, [s.root, s.panel] as const);
    // Escape
    await p.keyboard.press("Escape");
    await p.waitForTimeout(100);
    r.escapeCloses = !(await isOpen(p, s.root));
    r.focusAfterEscape = await focus(p, s.root);
    // outside click
    await setOpen(p, s.root, false);
    await p.locator(sum).first().click();
    await p.waitForTimeout(100);
    const pt = await outsidePoint(p, s.root, s.panel);
    r.outsidePoint = pt;
    if (pt) {
      await p.mouse.click(pt.x, pt.y);
      await p.waitForTimeout(150);
      r.outsideClickCloses = !(await isOpen(p, s.root));
      r.focusAfterOutsideClick = await focus(p, s.root);
    }
    // outside tap (touch views)
    if (v.touch) {
      await setOpen(p, s.root, false);
      await p.locator(sum).first().tap();
      await p.waitForTimeout(150);
      r.tapOpens = await isOpen(p, s.root);
      const pt2 = await outsidePoint(p, s.root, s.panel);
      if (pt2) {
        await p.touchscreen.tap(pt2.x, pt2.y);
        await p.waitForTimeout(200);
        r.outsideTapCloses = !(await isOpen(p, s.root));
      }
    }
    // scroll behind the open panel
    await setOpen(p, s.root, false);
    await p.evaluate(() => scrollTo(0, 0));
    await p.locator(sum).first().click();
    await p.waitForTimeout(100);
    const canScroll = await p.evaluate(() => document.documentElement.scrollHeight > innerHeight + 50);
    if (canScroll && (await isOpen(p, s.root))) {
      const pt3 = (await outsidePoint(p, s.root, s.panel)) ?? { x: 10, y: v.h - 10 };
      await p.mouse.move(pt3.x, pt3.y);
      await p.mouse.wheel(0, 500);
      await p.waitForTimeout(300);
      r.pageScrollsBehind = (await p.evaluate(() => scrollY)) > 0;
      r.openAfterScroll = await isOpen(p, s.root);
    } else r.pageScrollsBehind = canScroll ? "n/a (didn't open)" : "page doesn't scroll";
    // keyboard: focus toggle, Enter, then Tab through
    await p.keyboard.press("Escape");
    await setOpen(p, s.root, false);
    await p.evaluate(() => scrollTo(0, 0));
    await p.locator(sum).first().focus();
    await p.keyboard.press("Enter");
    await p.waitForTimeout(100);
    r.enterOpens = await isOpen(p, s.root);
    r.focusAfterEnter = await focus(p, s.root);
    await p.keyboard.press("ArrowDown");
    await p.waitForTimeout(50);
    r.focusAfterArrowDown = await focus(p, s.root);
    await p.locator(sum).first().focus();
    const tabs: string[] = [];
    for (let i = 0; i < 40; i++) {
      // WebKit needs Alt+Tab to reach links unless the "Tab to links" preference is on.
      await p.keyboard.press(e === "webkit" ? "Alt+Tab" : "Tab");
      const f = await focus(p, s.root);
      tabs.push(f);
      if (f.startsWith("OUT") || f === "body") break;
    }
    r.tabStopsInside = tabs.filter((t) => t.startsWith("in:")).length;
    r.tabLeavesTo = tabs.at(-1);
    r.tabSeq = tabs.slice(0, 8).join(" > ");
    if (e === "webkit") {
      // Safari's default: plain Tab skips links. What can a keyboard user reach in the panel with it?
      await p.locator(sum).first().focus();
      const plain: string[] = [];
      for (let i = 0; i < 6; i++) { await p.keyboard.press("Tab"); const f = await focus(p, s.root); plain.push(f); if (!f.startsWith("in:")) break; }
      r.webkitPlainTabSeq = plain.join(" > ");
    }
    r.openAfterTabbingOut = await isOpen(p, s.root);
    // Escape after tabbing out: does it still close (from a focus outside)?
    await p.keyboard.press("Escape");
    r.escapeFromOutsideCloses = !(await isOpen(p, s.root));
  } catch (err) {
    r.error = (err as Error).message.split("\n")[0];
  } finally {
    await c.close().catch(() => {});
  }
  return r;
}
export function save(name: string, rows: unknown) {
  writeFileSync(join(TMP, "audit", `${name}.json`), JSON.stringify(rows, null, 2));
}

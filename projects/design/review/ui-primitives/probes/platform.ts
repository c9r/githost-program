// What the two engines support, and how the platform primitives behave there: a popover menu
// (light dismiss, Escape, focus return), a modal <dialog> drawer (closedby=any, inert behind, scroll),
// invoker commands, anchor positioning. No githost needed: setContent.
import { join } from "node:path";
import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";
import type { Page } from "playwright-core";
const TMP = process.env.TMPDIR!;
const pw = createRequire(join(TMP, "pw", "x.js"))("playwright-core") as typeof import("playwright-core");
const pwW = createRequire(join(TMP, "pw-webkit", "x.js"))("playwright-core") as typeof import("playwright-core");

const HTML = `<!doctype html><meta name=viewport content="width=device-width"><style>
body{margin:0;font:16px system-ui} main{height:3000px;padding:20px}
#m{position:fixed;position-anchor:--t;top:anchor(bottom);left:anchor(left);margin:0;border:1px solid}
#t{anchor-name:--t}
dialog#d{margin:0;height:100dvh;max-height:none;width:80vw}
dialog#d::backdrop{background:rgb(0 0 0/.4)}
html:has(dialog[open]){overflow:hidden}
</style>
<header><button id=t popovertarget=m>Menu</button><button id=o commandfor=d command=show-modal>Nav</button></header>
<div id=m popover><a href="#a" id=m1>One</a> <a href="#b">Two</a></div>
<dialog id=d closedby=any aria-label="Navigation"><a href="#x" id=d1>Home</a><a href="#y">Repos</a><button commandfor=d command=close>Close</button></dialog>
<main><p>Body text to tap on.</p><a href="#z" id=behind>link behind</a></main>`;

async function detect(p: Page) {
  return p.evaluate(() => {
    const d = document.createElement("div");
    let hint = false;
    try { d.setAttribute("popover", "hint"); hint = d.popover === "hint"; } catch {}
    return {
      ua: navigator.userAgent,
      popover: "popover" in HTMLElement.prototype,
      popoverHint: hint,
      dialogShowModal: "showModal" in HTMLDialogElement.prototype,
      dialogClosedBy: "closedBy" in HTMLDialogElement.prototype,
      dialogRequestClose: "requestClose" in HTMLDialogElement.prototype,
      invokerCommands: "commandForElement" in HTMLButtonElement.prototype,
      interestInvokers: "interestForElement" in HTMLButtonElement.prototype,
      inert: "inert" in HTMLElement.prototype,
      anchorPositioning: CSS.supports("anchor-name: --a") && CSS.supports("top: anchor(bottom)"),
      positionTryFallbacks: CSS.supports("position-try-fallbacks: flip-block"),
      positionArea: CSS.supports("position-area: bottom"),
      detailsName: "name" in HTMLDetailsElement.prototype,
      openPseudo: CSS.supports("selector(:open)"),
      popoverOpenPseudo: CSS.supports("selector(:popover-open)"),
      closeWatcher: "CloseWatcher" in window,
      customizableSelect: CSS.supports("appearance: base-select"),
      scrollbarGutter: CSS.supports("scrollbar-gutter: stable"),
      overscrollContain: CSS.supports("overscroll-behavior: contain"),
    };
  });
}
const desc = (p: Page) => p.evaluate(() => { const a = document.activeElement; return a && a !== document.body ? `${a.tagName.toLowerCase()}#${a.id}` : "body"; });
async function behave(p: Page, touch: boolean) {
  const r: Record<string, unknown> = {};
  const popOpen = () => p.evaluate(() => document.getElementById("m")!.matches(":popover-open"));
  const dlgOpen = () => p.evaluate(() => (document.getElementById("d") as HTMLDialogElement).open);
  // popover
  await p.click("#t"); r.popoverOpens = await popOpen();
  r.popoverAnchored = await p.evaluate(() => { const t = document.getElementById("t")!.getBoundingClientRect(), m = document.getElementById("m")!.getBoundingClientRect(); return Math.abs(m.top - t.bottom) < 2 && Math.abs(m.left - t.left) < 2; });
  await p.keyboard.press("Escape"); r.popoverEscapeCloses = !(await popOpen()); r.popoverFocusAfterEscape = await desc(p);
  await p.click("#t");
  if (touch) await p.touchscreen.tap(200, 400); else await p.mouse.click(200, 400);
  await p.waitForTimeout(100);
  r[touch ? "popoverOutsideTapCloses" : "popoverOutsideClickCloses"] = !(await popOpen());
  // keyboard: Tab from the invoker goes into the popover next (focus navigation order)
  await p.focus("#t"); await p.keyboard.press("Enter"); await p.keyboard.press(p.context().browser()?.browserType().name() === "webkit" ? "Alt+Tab" : "Tab");
  r.popoverTabFromInvokerGoesTo = await desc(p);
  await p.keyboard.press("Escape");
  r.popoverAx = await p.locator("#t").ariaSnapshot();
  // dialog drawer via invoker command
  await p.click("#o"); r.dialogOpensByCommand = await dlgOpen();
  r.dialogFocusOnOpen = await desc(p);
  r.dialogBehindInert = await p.evaluate(() => { try { return !document.getElementById("behind")!.matches(":focus") && document.elementFromPoint(300, 600) !== document.getElementById("behind"); } catch { return null; } });
  // Tab cycles inside the modal
  const seen: string[] = [];
  for (let i = 0; i < 5; i++) { await p.keyboard.press(p.context().browser()?.browserType().name() === "webkit" ? "Alt+Tab" : "Tab"); seen.push(await desc(p)); }
  r.dialogTabSequence = seen.join(" → ");
  await p.mouse.move(380, 500); await p.mouse.wheel(0, 600); await p.waitForTimeout(200);
  r.dialogPageScrollsBehind = (await p.evaluate(() => scrollY)) > 0;
  await p.keyboard.press("Escape"); r.dialogEscapeCloses = !(await dlgOpen()); r.dialogFocusReturnsToAfterClickOpen = await desc(p);
  await p.focus("#o"); await p.keyboard.press("Enter"); await p.waitForTimeout(50); await p.keyboard.press("Escape"); r.dialogKbdOpenEscapeFocus = await desc(p);
  await p.click("#o");
  if (touch) await p.touchscreen.tap(385, 500); else await p.mouse.click(1250, 500);
  await p.waitForTimeout(150);
  r[touch ? "dialogClosedbyAnyTapOnBackdropCloses" : "dialogClosedbyAnyClickOnBackdropCloses"] = !(await dlgOpen());
  r.dialogFocusAfterBackdrop = await desc(p);
  return r;
}
const out: Record<string, unknown> = {};
for (const [name, connect] of [["chromium", () => pw.chromium.connectOverCDP(process.env.PROGRAM_BROWSER!, { timeout: 180000 })], ["webkit", () => pwW.webkit.connect(process.env.PROGRAM_WEBKIT!, { timeout: 180000 })]] as const) {
  const b = await connect();
  try {
    for (const touch of [false, true]) {
      const c = await b.newContext({ viewport: touch ? { width: 390, height: 844 } : { width: 1280, height: 800 }, hasTouch: touch });
      const p = await c.newPage(); p.setDefaultTimeout(4000);
      await p.setContent(HTML, { timeout: 60000 });
      if (!touch) out[`${name}.support`] = await detect(p);
      { console.error(name, touch); out[`${name}.${touch ? "touch390" : "desk"}`] = await behave(p, touch).catch((e) => ({ error: String(e).split("\n")[0] })); console.error("done"); }
      await c.close();
    }
  } finally { await b.close(); }
}
writeFileSync(join(TMP, "audit", "platform.json"), JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 1));

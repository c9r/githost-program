// Anchor positioning for a popover whose invoker sits in a horizontally scrolled board, in both engines:
// explicit anchor-name vs the implicit anchor (popovertarget invoker), after scrolling the board, while
// scrolling it with the popover open, flipping at the viewport edge, and position-visibility.
import { join } from "node:path";
import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";
const TMP = process.env.TMPDIR!;
const pw = createRequire(join(TMP, "pw", "x.js"))("playwright-core") as typeof import("playwright-core");
const pwW = createRequire(join(TMP, "pw-webkit", "x.js"))("playwright-core") as typeof import("playwright-core");
const cols = Array.from({ length: 8 }, (_, i) => `<section class=col><h3>Col ${i}</h3>
  <div class=card>Card ${i}<button id=e${i} popovertarget=pe${i} style="anchor-name:--e${i}">⋯</button></div>
  <div class=card>Card ${i}b<button id=i${i} popovertarget=pi${i}>⋯</button></div>
  <div popover id=pe${i} class=pop style="position-anchor:--e${i}">Move… explicit ${i}<button>Top</button></div>
  <div popover id=pi${i} class="pop imp">Move… implicit ${i}<button>Top</button></div></section>`).join("");
const HTML = `<!doctype html><meta name=viewport content="width=device-width"><style>
body{margin:0;font:14px system-ui}
.board{display:flex;gap:12px;overflow-x:auto;padding:12px;width:100vw;box-sizing:border-box}
.col{flex:0 0 260px;border:1px solid #ccc;padding:8px;overflow:hidden}
.card{display:flex;justify-content:space-between;border:1px solid #ddd;margin:6px 0;padding:6px}
.pop{margin:0;position-area:block-end span-inline-start;position-try-fallbacks:flip-block,flip-inline;width:200px;border:1px solid}
.imp{position-anchor:auto}
.vis{position-visibility:anchors-visible}
</style><div class=board id=b>${cols}</div>`;
type R = Record<string, unknown>;
const out: R = {};
for (const [name, connect] of [["chromium", () => pw.chromium.connectOverCDP(process.env.PROGRAM_BROWSER!, { timeout: 180000 })], ["webkit", () => pwW.webkit.connect(process.env.PROGRAM_WEBKIT!, { timeout: 180000 })]] as const) {
  const b = await connect();
  try {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
    const p = await c.newPage();
    await p.setContent(HTML, { timeout: 60000 });
    const fit = (btn: string, pop: string) => p.evaluate(([btn, pop]) => {
      const a = document.getElementById(btn!)!.getBoundingClientRect(), m = document.getElementById(pop!)!.getBoundingClientRect();
      return { gapY: Math.round(m.top - a.bottom), rightVsAnchorRight: Math.round(m.right - a.right), popLeft: Math.round(m.left), popRight: Math.round(m.right), inViewport: m.left >= 0 && m.right <= innerWidth, anchorX: Math.round(a.left) };
    }, [btn, pop] as const);
    const r: R = {};
    // column 3 is off-screen at 390: scroll it into view, then open
    for (const k of ["e", "i"]) {
      await p.evaluate(() => { document.getElementById("b")!.scrollLeft = 0; });
      await p.evaluate((k) => document.getElementById(`${k}3`)!.scrollIntoView({ inline: "center" }), k);
      await p.locator(`#${k}3`).tap();
      await p.waitForTimeout(100);
      r[`${k === "e" ? "explicit" : "implicit"}.afterBoardScroll`] = await fit(`${k}3`, `p${k}3`);
      // scroll the board while the popover is open (programmatic: a touch scroll would light-dismiss? check open)
      await p.evaluate(() => { document.getElementById("b")!.scrollLeft += 120; });
      await p.waitForTimeout(150);
      r[`${k === "e" ? "explicit" : "implicit"}.followsWhileOpen`] = { open: await p.evaluate((k) => document.getElementById(`p${k}3`)!.matches(":popover-open"), k), ...(await fit(`${k}3`, `p${k}3`)) };
      await p.keyboard.press("Escape");
    }
    // flip at the left edge: column 0's button is near the left; position-area spans start; should flip inline
    await p.evaluate(() => { document.getElementById("b")!.scrollLeft = 0; });
    await p.locator("#e0").tap();
    await p.waitForTimeout(100);
    r["explicit.col0.edge"] = await fit("e0", "pe0");
    await p.keyboard.press("Escape");
    // position-visibility: scroll the anchor out of the board's view while open
    await p.evaluate(() => { const s = document.getElementById("pe3")!; s.classList.add("vis"); document.getElementById("b")!.scrollLeft = 0; document.getElementById("e3")!.scrollIntoView({ inline: "center" }); });
    await p.locator("#e3").tap();
    await p.evaluate(() => { document.getElementById("b")!.scrollLeft = 0; });
    await p.waitForTimeout(150);
    r["anchorsVisible.hiddenWhenAnchorScrolledAway"] = await p.evaluate(() => { const s = document.getElementById("pe3")!; return { open: s.matches(":popover-open"), visibility: getComputedStyle(s).visibility, rectW: Math.round(s.getBoundingClientRect().width) }; });
    // a touch swipe on the board, outside the popover: does light dismiss close it?
    await p.keyboard.press("Escape");
    await p.evaluate(() => { document.getElementById("b")!.scrollLeft = 0; });
    await p.locator("#e0").tap();
    await p.touchscreen.tap(300, 700);
    r["tapOutsideCloses"] = !(await p.evaluate(() => document.getElementById("pe0")!.matches(":popover-open")));
    out[name] = r;
    await c.close();
  } catch (e) { out[name] = { error: String(e).split("\n")[0] }; } finally { await b.close(); }
}
writeFileSync(join(TMP, "audit", "anchor.json"), JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 1));

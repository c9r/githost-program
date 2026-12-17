// Save a key, give it, take it away and remove it with the keyboard alone, naming what Tab reaches.
import { BASE, open, session } from "./lib.ts";
const engine = (process.argv[2] ?? "webkit") as "webkit" | "chromium";
const L = `${process.argv[3] ?? "/geo/orbit"}/settings/keys`;
const b = await open(engine);
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
await ctx.addCookies([{ name: "githost_session", value: await session(), url: BASE, httpOnly: true }]);
const p = await ctx.newPage();
const TAB = engine === "webkit" ? "Alt+Tab" : "Tab"; // Safari's Tab skips links unless Option is held
const at = () => p.evaluate(() => {
  const a = document.activeElement as HTMLElement;
  const s = getComputedStyle(a);
  return { text: `${a.tagName.toLowerCase()}${a.id ? "#" + a.id : ""} "${((a as HTMLInputElement).labels?.[0]?.textContent ?? a.getAttribute("aria-label") ?? a.textContent ?? "").trim().replace(/\\s+/g, " ").slice(0, 60)}"`, ring: s.outlineStyle !== "none" || s.boxShadow !== "none" };
});
const to = async (want: RegExp) => {
  for (let i = 0; i < 90; i++) {
    const a = await at();
    if (want.test(a.text)) { console.log("  reached", a.text, a.ring ? "" : "NO VISIBLE FOCUS"); return; }
    await p.keyboard.press(TAB);
  }
  throw new Error(`Tab never reached ${want} on ${p.url()}`);
};
const enter = async () => { await Promise.all([p.waitForNavigation(), p.keyboard.press("Enter")]); console.log(new URL(p.url()).pathname + new URL(p.url()).search, "| focus", (await at()).text); };
await p.goto(BASE + L);
await to(/^a.*(Save|Add|New).*key/i); await enter();
await to(/#key-name/); await p.keyboard.type("BY_KEYBOARD");
await to(/#key-key/); await p.keyboard.type("made-up-key-typed");
await to(/#key-hosts/); await p.keyboard.type("api.tidewater.example");
await to(/(textarea|input).*request/i); await p.keyboard.press("Space"); console.log("  radio", await p.evaluate(() => (document.activeElement as HTMLInputElement).value));
if (!(await p.locator("[name=requests]").inputValue())) { await p.keyboard.press(TAB); console.log("  next", (await at()).text); }
await p.locator("[name=requests]").focus(); await p.keyboard.type("GET /v1/x");
await to(/^button.*Save/i); await enter();
await to(/^a.*(agent|use)/i); await enter();
await to(/#key-agent/); await to(/^button.*(Let|Give)/i); await enter();
await to(/^a.*Take away/); await enter();
await to(/^button.*Take it away/); await enter();
await to(/^a.*Remove it/); await enter();
await to(/^button.*Remove/); await enter();
await b.close();

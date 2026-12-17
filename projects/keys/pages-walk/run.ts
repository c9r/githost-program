// Walk the Keys pages as ines: every action, every refusal that can be caused, screenshots, and a search
// for the made-up keys in everything the browser was sent.
import { mkdirSync } from "node:fs";
import { BASE, SHOTS, frame, open, session } from "./lib.ts";
mkdirSync(SHOTS, { recursive: true });
const engine = (process.argv[2] ?? "webkit") as "webkit" | "chromium";
const [width, scheme] = [Number(process.argv[3] ?? 1440), (process.argv[4] ?? "light") as "light" | "dark"];
const REPO = process.argv[5] ?? "/geo/orbit";
const L = `${REPO}/settings/keys`;
const tag = `${width}-${scheme}`;
const KEYS = [`made-up-key-one-${tag}`, `made-up-key-two-${tag}`, `made-up-key-three-${tag}`];
const s = process.env.SESSION ?? (await session());
const b = await open(engine);
const ctx = await b.newContext({ viewport: { width, height: width < 600 ? 844 : 900 }, colorScheme: scheme });
await ctx.addCookies([{ name: "githost_session", value: s, url: BASE, httpOnly: true }]);
const p = await ctx.newPage();
let leaks = 0, checks = 0;
const waits: Promise<unknown>[] = [];
p.on("response", (r) => waits.push((async () => {
  const body = await r.text().catch(() => "");
  const all = r.url() + JSON.stringify(r.headers()) + body;
  checks++;
  for (const k of KEYS) if (all.includes(k)) { leaks++; console.log("LEAK", r.url()); }
})()));
p.on("pageerror", (e) => console.log("pageerror", e.message));
const shot = async (name: string) => {
  if (engine === "webkit") await p.screenshot({ path: `${SHOTS}/${name}-${tag}.png`, fullPage: true });
  else await frame(p, `${SHOTS}/chrome-${name}-${tag}.png`);
  const over = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  const f = await p.evaluate(() => { const a = document.activeElement; return a ? a.tagName + "#" + a.id + "." + a.className : ""; });
  const left = await p.evaluate(() => [...document.querySelectorAll<HTMLInputElement>("input[type=password]")].map((i) => i.value.length));
  console.log(name, "|", new URL(p.url()).pathname + new URL(p.url()).search, "| overflow", over, "| focus", f, "| key fields", JSON.stringify(left), "|", (await p.locator(".key-why").allTextContents()).join(" / "));
};
// Scroll to it, then press it with the mouse where it is: Playwright's own scroll misses Save in WebKit.
const press = async (sel: string) => {
  const l = p.locator(sel).first();
  await l.evaluate((e) => e.scrollIntoView({ block: "center" })); await p.waitForTimeout(150);
  // This WebKit endpoint delivers the mouse to the wrong place on every page, so there it's focus and Enter.
  if (engine === "webkit") { await l.focus(); await p.keyboard.press("Enter"); return; }
  const r = (await l.boundingBox())!; await p.mouse.click(r.x + r.width / 2, r.y + r.height / 2);
};
const pick = (sel: string) => p.locator(sel).first().evaluate((e) => (e as HTMLInputElement).click());
const go = (u: string) => p.goto(BASE + u);
const N = (x: string) => `${x}_${width}_${scheme}`.toUpperCase();
const fill = async (name: string, key: string, host: string, reqs: string | null, about = "") => {
  await p.fill("#key-name", name); await p.fill("#key-about", about); await p.fill("#key-key", key); await p.fill("#key-hosts", host);
  if (reqs === null) await pick("[value=any]"); else { await pick("[value=named]"); await p.fill("[name=requests]", reqs); }
};
const save = () => Promise.all([p.waitForNavigation(), press(".set-foot .btn-primary")]);
// Start and end with an empty list.
const clear = async () => { for (;;) {
  await go(L);
  const next = await p.locator(`a[href*="/settings/keys/"]`).evaluateAll((as) => as.map((a) => new URL((a as HTMLAnchorElement).href).pathname).find((x) => /\/keys\/\d+$/.test(x)));
  if (!next) break;
  await go(next); await Promise.all([p.waitForNavigation(), press("text=Remove it…")]); await Promise.all([p.waitForNavigation(), press(".confirm button[type=submit]")]);
} };
await clear();
await go(L); await shot("01-list-empty");
await go(`${L}/new`); await shot("02-new");
await fill("bad name", KEYS[0]!, "localhost", "deliveries", "Reads what was delivered, to check the pins."); await save(); await shot("03-new-refused");
await p.fill("#key-name", N("TIDEWATER_KEY")); await p.fill("#key-hosts", "api.anthropic.com"); await p.fill("#key-key", KEYS[0]!); await p.fill("[name=requests]", "GET /v1/deliveries/**"); await save(); await shot("04-claude-address");
await p.fill("#key-hosts", "api.tidewater.example"); await p.fill("#key-key", KEYS[0]!); await save(); await shot("05-saved");
const one = new URL(p.url()).pathname;
await go(`${L}/new`); await fill(N("TIDEWATER_KEY"), KEYS[0]!, "api.tidewater.example", "GET /v1/x"); await save(); await shot("06-name-taken");
await go(`${L}/new`); await fill(N("MAILING_LIST"), KEYS[1]!, "api.mail.example", null, "Sends the launch email."); await press(".key-more summary"); await pick("[value=header]"); await p.fill("#key-header", "X-Api-Key"); await shot("07-any-and-header"); await save(); await shot("08-any-key");
await go(`${L}/new`); await fill(N("CLOUDFLARE_API_TOKEN"), KEYS[2]!, "api.cloudflare.example", "PUT /accounts/*/workers/scripts/*\nGET /accounts/*/workers/**", "Puts the maps site live."); await save();
await go(`${one}?give=1`); await shot("09-give");
const agents = await p.locator("#key-agent option").allTextContents();
console.log("agents offered", agents);
await save(); await shot("10-given");
await go(`${one}?give=1`); await p.fill("#key-until", "2027-03-31"); await save(); await shot("11-given-until");
await go(L); await shot("12-list-three");
await go(`${one}?edit=where`); await shot("13-change");
await p.fill("#key-hosts", "api.tidewater.example\nupload.tidewater.example"); await save(); await shot("14-key-needed");
await p.fill("#key-key", KEYS[0]!); await save(); await shot("15-moved");
// Two people with the form open: the second save is refused.
await go(`${one}?edit=where`);
const p2 = await ctx.newPage(); await p2.goto(`${BASE}${one}?edit=about`); await p2.fill("#key-about", "Reads deliveries."); await Promise.all([p2.waitForNavigation(), (async () => { await p2.focus(".set-foot .btn-primary"); await p2.keyboard.press("Enter"); })()]); await p2.close();
await p.fill("[name=requests]", "GET /v1/deliveries/*"); await save(); await shot("16-changed-meanwhile");
await go(`${one}?edit=key`); await shot("17-replace"); await p.fill("#key-key", "made up with spaces"); await save(); await shot("18-replace-refused"); await p.fill("#key-key", KEYS[0]!); await save(); await shot("19-replaced");
await Promise.all([p.waitForNavigation(), press("text=Take away…")]); await shot("20-take"); await Promise.all([p.waitForNavigation(), press(".confirm button[type=submit]")]); await shot("21-taken");
await Promise.all([p.waitForNavigation(), press("text=Remove it…")]); await shot("22-remove"); await Promise.all([p.waitForNavigation(), press(".confirm button[type=submit]")]); await shot("23-removed");
await go(one); await shot("24-gone");
await clear();
await Promise.all(waits);
console.log(`responses searched ${checks}, leaks ${leaks}`);
await b.close();

// compare.ts: render each route on main and on the port, in Chrome and WebKit, light 1440 and dark 390,
// diff them, and write per-view images plus a contact sheet per route and engine.
//
//   node compare.ts --githost <main tree> --routes <routes.json> --out <dir> [--only id,id]
//
// A route's steps (fill, click, wait) run after it loads, on each side alike: a form's save and what follows.
// Env (serve-pair.ts sets it): MAIN_BASE, PORT_BASE, MAIN_SEED, PORT_SEED, PROGRAM_BROWSER, PROGRAM_WEBKIT.
// routes.json: [{ "id", "path", "as"?: "human" | "anon" | <seeded agent name> | "<name>:<token>", "status"?: 200 }]. A path's {a.b}
// is read from each side's seed.json (so the same story gives the same URL on both).
// Both engines go through tests/ui/capture.ts: Chrome as screencast frames (never screenshots), WebKit
// as its offscreen screenshot (no display wake lock there). Times are masked on both sides: the port's dev clock differs.
// Out: <out>/<id>/<engine>-<view>-{main,port,diff}.png, <out>/<id>/<engine>-sheet.png, <out>/report.json.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const args = process.argv.slice(2);
const opt = (k: string) => {
  const i = args.indexOf(k);
  return i >= 0 ? args[i + 1] : undefined;
};
const GH = resolve(opt("--githost") ?? "");
const OUT = resolve(opt("--out") ?? "");
const only = opt("--only")?.split(",");
const req = createRequire(join(GH, "package.json"));
const { chromium, webkit } = req("playwright-core") as typeof import("playwright-core");
const { PNG } = req("pngjs") as typeof import("pngjs");
const pixelmatch = (await import(pathToFileURL(req.resolve("pixelmatch")).href)).default as (
  a: Uint8Array, b: Uint8Array, o: Uint8Array | null, w: number, h: number, opt?: object) => number;
const { capture } = (await import(pathToFileURL(join(GH, "tests/ui/capture.ts")).href)) as {
  capture: (p: import("playwright-core").Page, o: { full?: boolean }) => Promise<Buffer>;
};
type Png = InstanceType<typeof PNG>;
type Page = import("playwright-core").Page;
type Browser = import("playwright-core").Browser;

/** Click; when something covers the target (WebKit's hit test after a full-page capture has said
 *  <html> intercepts pointer events), activate it from the page instead, as a keyboard user would. */
async function clickOrPress(page: { locator(s: string): { first(): { click(o: { timeout: number }): Promise<void>; evaluate(f: (el: HTMLElement) => void): Promise<void> } } }, sel: string): Promise<void> {
  const el = page.locator(sel).first();
  await el.click({ timeout: 5_000 }).catch(() => el.evaluate((e) => e.click()));
}

/** A step after the page loads: fill a field, click (and wait for the navigation it starts), go to a path, or wait. */
type Step = { fill: [string, string] } | { click: string } | { wait: number } | { goto: string } | { text: [string, string] } | { type: [string, string] } | { press: [string, ...string[]] } | { hover: string };
// stepsOn: "port" runs the steps on the port only; main just loads the path (a form main can't submit alike).
// portPath/portAs: where the two sides' fixtures differ (old main's acceptance/orbit against a fixture's ines/orbit).
// views: shoot only these viewports (a phone-only menu has nothing to open at 1440).
interface Route { id: string; path: string; portPath?: string; views?: string[]; as?: string; portAs?: string; status?: number; steps?: Step[]; stepsOn?: "port" }
const routes = (JSON.parse(readFileSync(opt("--routes")!, "utf8")) as Route[]).filter(
  (r) => only === undefined || only.includes(r.id));
const side = {
  main: { base: process.env.MAIN_BASE!, seed: JSON.parse(readFileSync(process.env.MAIN_SEED!, "utf8")) },
  port: { base: process.env.PORT_BASE!, seed: process.env.PORT_SEED && existsSync(process.env.PORT_SEED) ? JSON.parse(readFileSync(process.env.PORT_SEED, "utf8")) : {} },
} as const;
type Side = keyof typeof side;
const VIEWS = [
  { name: "light-1440", width: 1440, height: 900, scheme: "light" as const },
  { name: "dark-390", width: 390, height: 844, scheme: "dark" as const },
];

/** A seed's repos' web paths, as {path.<repo>}: the clone URL's path less ".git" (both /acceptance/<name>:
 *  main's flat clone URL is the acceptance org's). */
function paths(seed: { repos?: Record<string, string> }) {
  // A bare name (main's flat clone URL) is the built-in acceptance org's: its pages are /acceptance/<name>.
  const web = (u: string) => {
    const p = new URL(u).pathname.replace(/\.git$/, "");
    return p.split("/").length === 2 ? `/acceptance${p}` : p;
  };
  return Object.fromEntries(Object.entries(seed.repos ?? {}).map(([k, u]) => [k, web(u)]));
}
const fill = (p: string, seed0: Record<string, unknown>) => {
  const seed = { ...seed0, path: paths(seed0) };
  return p.replace(/\{([\w.]+)\}/g, (_, k: string) => {
    const v = k.split(".").reduce<unknown>((o, s) => (o as Record<string, unknown> | undefined)?.[s], seed);
    if (v === undefined) throw new Error(`seed has no ${k}`);
    return String(v);
  });
};

const sessions = new Map<string, string | undefined>();
async function session(s: Side, as: string): Promise<string | undefined> {
  const key = `${s}:${as}`;
  if (sessions.has(key)) return sessions.get(key);
  let v: string | undefined;
  // "cookie:<value>" sets that session cookie as is: a stand-in's fixed session (e.g. its AGENT_SESSION) that no sign-in mints.
  if (as.startsWith("cookie:")) v = as.slice("cookie:".length);
  // "oidc:<user>" signs in through the system's mock IdP (tests/signin): /signin/oidc, the IdP as that user, its callback.
  else if (as.startsWith("oidc:")) v = await oidc(side[s].base, as.slice("oidc:".length));
  else if (as !== "anon") {
    const seed = side[s].seed as { human?: string; token?: string; agents?: { name: string; token: string }[]; sessions?: Record<string, string> };
    if (seed.sessions?.[as === "human" ? seed.human ?? "" : as] !== undefined) {
      sessions.set(key, seed.sessions[as === "human" ? seed.human! : as]);
      return sessions.get(key);
    }
    const agent = (seed.agents as { name: string; token: string; login?: string }[] | undefined)?.find((a) => a.name === as);
    const [name, token] = as === "human" || as === seed.human ? [seed.human, seed.token] : agent ? [agent.login ?? agent.name, agent.token] : as.split(":");
    const base = side[s].base;
    const r = await fetch(base + "/api/session", {
      method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name, token }),
    });
    if (r.ok) v = ((await r.json()) as { session: string }).session;
    else {
      // The target has no JSON session API: /signin's token form answers 303 with the cookie.
      const f = await fetch(base + "/signin", {
        method: "POST", redirect: "manual",
        headers: { origin: base, "content-type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ name: name ?? "", token: token ?? "" }),
      });
      v = /githost_session=([^;]+)/.exec(f.headers.getSetCookie().join("\n"))?.[1];
      if (v === undefined) throw new Error(`${s}: neither /api/session (${r.status}) nor /signin (${f.status}) signs ${name} in`);
    }
  }
  sessions.set(key, v);
  return v;
}

async function oidc(base: string, user: string): Promise<string> {
  const jar: string[] = [];
  const keep = (r: Response) => { for (const c of r.headers.getSetCookie()) jar.push(c.split(";")[0]!); };
  const start = await fetch(base + "/signin/oidc", {
    method: "POST", redirect: "manual",
    headers: { origin: base, "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ intent: "signin" }),
  });
  keep(start);
  const idp = await fetch(new URL(start.headers.get("location")! + "&mock_user=" + encodeURIComponent(user), base), { redirect: "manual" });
  const cb = await fetch(new URL(idp.headers.get("location")!, base), { redirect: "manual", headers: { cookie: jar.join("; ") } });
  const v = /githost_session=([^;]+)/.exec(cb.headers.getSetCookie().join("\n"))?.[1];
  if (v === undefined) throw new Error(`oidc ${user}: /signin/oidc ${start.status}, IdP ${idp.status}, callback ${cb.status} set no session`);
  return v;
}

async function settle(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(() => document.querySelectorAll('[aria-busy="true"]').length === 0, undefined, { timeout: 20_000 }).catch(() => {});
  await page.addStyleTag({ content: "html{scrollbar-width:none}html::-webkit-scrollbar{display:none}*{caret-color:transparent!important}" });
  // Past times differ by clock, not by design: one fixed label, same width on both sides. Future and
  // absolute dates (a token's "Expires Mar 14", "Expires in 6 days") are left as they are: they're the design.
  // TIMES=real keeps every time as the page wrote it: for reviewing dates themselves (a mask once read as a bug).
  if (process.env.TIMES !== "real") await page.evaluate(() => {
    for (const t of document.querySelectorAll("time"))
      if (/\bago\b|just now|yesterday/i.test(t.textContent ?? "")) t.textContent = "3 hours ago";
  });
  await page.waitForTimeout(150);
}

async function shoot(b: Browser, engine: string, s: Side, r: Route, v: (typeof VIEWS)[number]) {
  const ctx = await b.newContext({ viewport: { width: v.width, height: v.height }, colorScheme: v.scheme, reducedMotion: "reduce" });
  try {
    const sess = await session(s, (s === "port" ? r.portAs : undefined) ?? r.as ?? "human");
    if (sess) await ctx.addCookies([{ name: "githost_session", value: sess, url: side[s].base }]);
    const page = await ctx.newPage();
    const url = side[s].base + fill((s === "port" ? r.portPath : undefined) ?? r.path, side[s].seed);
    let res = await page.goto(url, { waitUntil: "load" });
    for (const st of r.stepsOn === "port" && s === "main" ? [] : r.steps ?? []) {
      if ("fill" in st) await page.fill(st.fill[0], st.fill[1]);
      else if ("click" in st) {
        const [nav] = await Promise.all([page.waitForNavigation({ waitUntil: "load", timeout: 30_000 }).catch(() => null), clickOrPress(page, st.click)]);
        if (nav) res = nav;
      } else if ("goto" in st) res = await page.goto(side[s].base + fill(st.goto, side[s].seed), { waitUntil: "load" });
      // text: replace an element's text, for checking how a long value wraps where the stand-in has a short one.
      // type: key by key, as a person types, for what answers each keystroke (suggestions).
      else if ("type" in st) { await page.locator(st.type[0]).first().click(); await page.keyboard.press("ControlOrMeta+A"); await page.keyboard.press("Backspace"); await page.locator(st.type[0]).first().pressSequentially(st.type[1], { delay: 60 }); }
      // press: focus an element, then press keys in turn (a keyboard path: Space, ArrowRight).
      else if ("press" in st) { await page.locator(st.press[0]).first().focus(); for (const k of st.press.slice(1)) { await page.keyboard.press(k); await page.waitForTimeout(120); } }
      // hover: rest the pointer on an element (a time's title, a tooltip), then the frame holds what it shows.
      else if ("hover" in st) await page.locator(st.hover).first().hover();
      else if ("text" in st) await page.locator(st.text[0]).first().evaluate((e, t) => { e.textContent = t; }, st.text[1]);
      else await page.waitForTimeout(st.wait);
    }
    // TITLES=1: log the page's first times as shown and as hovered (a native title never reaches a frame).
    if (process.env.TITLES === "1") {
      const ts = await page.evaluate(() => [...document.querySelectorAll("time")].slice(0, 6).map((t) => `${(t.textContent ?? "").trim()} ⟶ ${t.getAttribute("title") ?? "(no title)"}`));
      console.log(`${r.id} ${s} ${v.name} times:\n  ${ts.join("\n  ")}`);
    }
    await settle(page);
    const sw = await page.evaluate(() => document.documentElement.scrollWidth);
    let png: Buffer;
    try { png = await capture(page, { full: true }); }
    catch { await page.waitForTimeout(2000); png = await capture(page, { full: true }); }
    return { png, status: res?.status() ?? 0, url, finalUrl: page.url(), overflow: sw > v.width ? sw : 0 };
  } finally {
    await ctx.close();
  }
}

const read = (b: Buffer) => PNG.sync.read(b);
function pad(p: Png, w: number, h: number): Png {
  const o = new PNG({ width: w, height: h });
  o.data.fill(0);
  for (let i = 0; i < o.data.length; i += 4) { o.data[i] = 255; o.data[i + 2] = 255; o.data[i + 3] = 255; }
  PNG.bitblt(p, o, 0, 0, p.width, p.height, 0, 0);
  return o;
}
/** Row bands (y0, y1) holding diff pixels, gaps under 48px merged. */
function bands(d: Png): [number, number][] {
  const out: [number, number][] = [];
  for (let y = 0; y < d.height; y++) {
    let hit = false;
    for (let x = 0; x < d.width && !hit; x++) {
      const i = (y * d.width + x) * 4;
      if (d.data[i] === 255 && d.data[i + 1] === 0 && d.data[i + 2] === 0) hit = true;
    }
    if (!hit) continue;
    const last = out.at(-1);
    if (last && y - last[1] < 48) last[1] = y; else out.push([y, y]);
  }
  return out;
}
function crop(p: Png, y0: number, y1: number): Png {
  const h = Math.min(p.height, y1) - y0;
  const o = new PNG({ width: p.width, height: Math.max(1, h) });
  if (h > 0) PNG.bitblt(p, o, 0, y0, p.width, h, 0, 0);
  return o;
}
function half(p: Png): Png {
  const w = Math.floor(p.width / 2), h = Math.floor(p.height / 2);
  const o = new PNG({ width: w, height: h });
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let c = 0; c < 4; c++) {
    const a = (yy: number, xx: number) => p.data[((2 * y + yy) * p.width + 2 * x + xx) * 4 + c]!;
    o.data[(y * w + x) * 4 + c] = (a(0, 0) + a(0, 1) + a(1, 0) + a(1, 1)) >> 2;
  }
  return o;
}
/** Images side by side, 16px gutters, gray ground. */
function row(ps: Png[]): Png {
  const w = ps.reduce((n, p) => n + p.width, 0) + 16 * (ps.length + 1);
  const h = Math.max(...ps.map((p) => p.height)) + 32;
  const o = new PNG({ width: w, height: h });
  for (let i = 0; i < o.data.length; i += 4) o.data.set([128, 128, 128, 255], i);
  let x = 16;
  for (const p of ps) { PNG.bitblt(p, o, 0, 0, p.width, p.height, x, 16); x += p.width + 16; }
  return o;
}
function stack(ps: Png[]): Png {
  const w = Math.max(...ps.map((p) => p.width));
  const h = ps.reduce((n, p) => n + p.height, 0);
  const o = new PNG({ width: w, height: h });
  for (let i = 0; i < o.data.length; i += 4) o.data.set([128, 128, 128, 255], i);
  let y = 0;
  for (const p of ps) { PNG.bitblt(p, o, 0, 0, p.width, p.height, 0, y); y += p.height; }
  return o;
}
const MAX_SHEET_H = 6000;

const report: unknown[] = [];
const engines: [string, () => Promise<Browser>][] = [
  ["chromium", () => chromium.connectOverCDP(process.env.PROGRAM_BROWSER!, { timeout: 180_000 })],
  ["webkit", () => webkit.connect(process.env.PROGRAM_WEBKIT!)],
];
for (const [engine, connect] of engines) {
  const b = await connect();
  try {
    // The platform browser's first screencast frame can take ~10 s: take one before the pages.
    { const c = await b.newContext({ viewport: { width: 1440, height: 900 } }); const p = await c.newPage();
      await p.setContent("<p>warm</p>"); await capture(p, { full: true }).catch(() => undefined); await c.close(); }
    for (const r of routes) {
      const dir = join(OUT, r.id);
      mkdirSync(dir, { recursive: true });
      const sheetRows: Png[] = [];
      for (const v of VIEWS.filter((v) => r.views === undefined || r.views.includes(v.name))) {
        const got = { main: await shoot(b, engine, "main", r, v), port: await shoot(b, engine, "port", r, v) };
        const a = read(got.main.png), p = read(got.port.png);
        const w = Math.max(a.width, p.width), h = Math.max(a.height, p.height);
        const A = pad(a, w, h), P = pad(p, w, h), D = new PNG({ width: w, height: h });
        const n = pixelmatch(A.data, P.data, D.data, w, h, { threshold: 0.1, includeAA: false, diffColor: [255, 0, 0], alpha: 0.2 });
        const stem = join(dir, `${engine}-${v.name}`);
        writeFileSync(`${stem}-main.png`, PNG.sync.write(A));
        writeFileSync(`${stem}-port.png`, PNG.sync.write(P));
        writeFileSync(`${stem}-diff.png`, PNG.sync.write(D));
        const bs = bands(D);
        bs.slice(0, 8).forEach(([y0, y1], i) => {
          const pad0 = Math.max(0, y0 - 24), pad1 = Math.min(h, y1 + 24);
          writeFileSync(`${stem}-crop${i + 1}.png`, PNG.sync.write(row([crop(A, pad0, pad1), crop(P, pad0, pad1)])));
        });
        const line = { id: r.id, engine, view: v.name, pixels: n, size: { main: [a.width, a.height], port: [p.width, p.height] },
          status: { main: got.main.status, port: got.port.status }, url: { main: got.main.finalUrl, port: got.port.finalUrl },
          overflow: { main: got.main.overflow, port: got.port.overflow }, bands: bs };
        report.push(line);
        console.log(`${r.id} ${engine} ${v.name}: ${n} px differ, ${bs.length} bands; status ${got.main.status}/${got.port.status}; ${a.width}x${a.height} vs ${p.width}x${p.height}${got.port.overflow ? ` PORT OVERFLOW ${got.port.overflow}` : ""}`);
        let three = row([A, P, D]);
        if (v.width > 1000) three = half(three);
        sheetRows.push(three.height > MAX_SHEET_H ? crop(three, 0, MAX_SHEET_H) : three);
      }
      writeFileSync(join(dir, `${engine}-sheet.png`), PNG.sync.write(stack(sheetRows)));
    }
  } finally {
    await b.close();
  }
}
writeFileSync(join(OUT, "report.json"), JSON.stringify(report, null, 2));

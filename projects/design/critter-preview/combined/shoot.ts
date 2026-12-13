// Serve the githost checkout beside this folder, seed it as ui-shots does, and shoot the combined
// critter + palette frames: People, the Overview and PR (pull-branch) at 1440, 1x (real size), day
// and night; the Overview's Lately rows at 2x; and per-context tile samples (header, cards, page,
// PR rail, sidebar, feed, drawer at 390, 404, front page). All captures by screencast (capture()).
// node combined.ts OUTDIR LABEL
import { spawn, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { createInterface } from "node:readline";
import { pathToFileURL } from "node:url";

const gh = resolve(import.meta.dirname, "../githost");
const OUT = resolve(process.argv[2]);
const LABEL = process.argv[3] ?? "after";
mkdirSync(OUT, { recursive: true });
const imp = (p: string) => import(pathToFileURL(join(gh, p)).href);
const { chromium } = await imp("node_modules/playwright-core/index.mjs");
const { capture, fullShot } = await imp("tests/ui/shoot.mjs");
const { startFakeRunner } = await imp("tests/api/fake-runner.mjs");
const { seedCi } = await imp("scripts/seed-ci.ts");
const sharp = (await imp("node_modules/.pnpm/sharp@0.35.5/node_modules/sharp/dist/index.mjs")).default;

const port: number = await new Promise((ok) => { const s = createServer().listen(0, "127.0.0.1", () => { const p = (s.address() as { port: number }).port; s.close(() => ok(p)); }); });
const BASE = `http://127.0.0.1:${port}`;
const TOKEN = `shots-${process.pid}`;
const runner = await startFakeRunner();
const server = spawn(process.execPath, [join(gh, "scripts/serve.ts")], { cwd: gh, env: { ...process.env, PORT: String(port), ACCEPTANCE_TOKEN: TOKEN, GITHOST_DEV_CLOCK: "1", RUNNER_URL: runner.url, INTERNAL_SECRET: runner.secret }, stdio: ["ignore", "pipe", "pipe"] });
const work = mkdtempSync(join(tmpdir(), "combined-"));
let browser: any;
const done = () => { server.kill("SIGTERM"); runner.close(); rmSync(work, { recursive: true, force: true }); };
process.on("exit", done);
try {
  await new Promise<void>((ok, bad) => { createInterface({ input: server.stdout }).on("line", (l) => l.includes("ready") && ok()); server.on("exit", (c) => bad(new Error(`serve exited ${c}`))); });
  for (let i = 0; i < 30; i++) { if (await fetch(`${BASE}/signin`).then((r) => r.ok, () => false)) break; await new Promise((r) => setTimeout(r, 500)); }
  await new Promise((r) => setTimeout(r, 2000));
  const sd = spawnSync(process.execPath, [join(gh, "scripts/seed-demo.ts"), work], { env: { ...process.env, BASE, ACCEPTANCE_TOKEN: TOKEN }, encoding: "utf8" });
  if (sd.status !== 0) throw new Error("seed failed " + sd.stderr.slice(-800));
  const seed = JSON.parse(readFileSync(join(work, "seed.json"), "utf8"));
  await seedCi({ base: BASE, admin: TOKEN, human: { name: seed.human, token: seed.token }, runner });
  const sess = await (await fetch(`${BASE}/api/session`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name: seed.human, token: seed.token }) })).json();
  const cookie = { name: "githost_session", value: sess.session, domain: "127.0.0.1", path: "/" };
  const pr = `/acceptance/atlas/pull/${seed.pulls.diacritics}`;
  console.error("serving", BASE, "PR", pr);

  browser = await chromium.connectOverCDP(process.env.PROGRAM_BROWSER!);
  const samples: Record<string, unknown>[] = [];
  if (process.env.AXE) {
    const axe = readFileSync(join(gh, "node_modules/.pnpm/axe-core@4.14.1/node_modules/axe-core/axe.min.js"), "utf8");
    const res: Record<string, unknown>[] = [];
    const seven: [string, string, boolean][] = [["overview", "/", true], ["repos", "/repos", true], ["people", "/acceptance/atlas/people", true], ["pr", pr, true], ["agents", "/agents", true], ["agent", "/agents/builder-7", true], ["front", "/", false]];
    for (const mood of ["light", "dark"] as const) for (const [id, path, auth] of seven) {
      const c = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: mood, reducedMotion: "reduce" });
      if (auth) await c.addCookies([cookie]);
      const p = await c.newPage();
      try {
      await p.goto(BASE + path, { waitUntil: "load" });
      await p.addScriptTag({ content: axe });
      const r = await p.evaluate(async () => { const r = await (window as any).axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] }); return r.violations.map((v: any) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, targets: v.nodes.slice(0, 3).map((n: any) => n.target.join(" ")) })); });
      res.push({ page: id, mood, violations: r });
      console.log(id, mood, r.length ? JSON.stringify(r) : "0 violations");
      } catch (e) { console.log(id, mood, "ERROR", String(e).slice(0, 300)); }
      await c.close();
    }
    writeFileSync(join(OUT, "axe.json"), JSON.stringify(res, null, 1));
    throw "axe done";
  }
  const settle = (page: any) => page.evaluate(async () => { await document.fonts.ready; await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); });

  // Each critter on the page (document coordinates), its context, and the shape.
  const marks = (page: any) => page.evaluate(() => [...document.querySelectorAll(".mark.critter")].map((el) => {
    const r = el.getBoundingClientRect();
    const ctx = el.closest(".app-header") ? "header" : el.closest(".drawer-panel") ? "drawer" : el.closest("aside, .sidebar, .side, [class*=rail]") ? "rail/sidebar" : el.closest("li.event, .feed, [class*=lately]") ? "feed" : el.closest(".card, .box, .comment, [class*=card]") ? "card" : "page";
    const vis = r.width > 0 && getComputedStyle(el).visibility !== "hidden" && el.closest("details:not([open]) > :not(summary)") === null;
    return { x: r.x + scrollX, y: r.y + scrollY, w: r.width, h: r.height, round: el.classList.contains("round"), ctx, vis, name: el.closest("[title]")?.getAttribute("title") ?? "" };
  }).filter((m) => m.vis));

  const lum = (p: number[]) => { const c = p.map((v) => v / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const median = (px: number[][]) => { if (!px.length) return [0, 0, 0]; const s = [...px].sort((a, b) => lum(a) - lum(b)); return s[s.length >> 1]; };
  async function sample(png: Buffer, ms: any[], scale: number, page: string, mood: string) {
    const { data, info } = await sharp(png).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    const at = (x: number, y: number) => { const i = (Math.round(y) * info.width + Math.round(x)) * 3; return [data[i], data[i + 1], data[i + 2]]; };
    for (const m of ms) {
      const [X, Y, W, H] = [m.x * scale, m.y * scale, m.w * scale, m.h * scale];
      if (X < 4 || Y < 4 || X + W + 4 >= info.width || Y + H + 4 >= info.height) continue;
      const tile: number[][] = [], surf: number[][] = [];
      const cx = X + W / 2, cy = Y + H / 2, R = W / 2;
      for (let y = Y; y < Y + H; y++) for (let x = X; x < X + W; x++) {
        const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
        if (m.round) { const d = Math.hypot(dx, dy) / R; if (d > 0.78 && d < 0.94) tile.push(at(x, y)); }
        else { const e = Math.min(x - X, X + W - x, y - Y, Y + H - y) / W; const corner = Math.abs(dx) > 0.3 * W && Math.abs(dy) > 0.3 * H; if (e > 0.04 && e < 0.14 && !corner) tile.push(at(x, y)); }
      }
      const o = 2 * scale, o2 = 4 * scale;
      for (let y = Y - o2; y < Y + H + o2; y++) for (let x = X - o2; x < X + W + o2; x++) {
        const out = x < X - o || x >= X + W + o || y < Y - o || y >= Y + H + o;
        if (out) surf.push(at(x, y));
      }
      const t = median(tile), s = median(surf);
      samples.push({ build: LABEL, page, mood, ctx: m.ctx, size: Math.round(m.w), kind: m.round ? "person" : "agent", tile: `rgb(${t.join(",")})`, surface: `rgb(${s.join(",")})`, tileVsSurface: +(lum(t) - lum(s)).toFixed(4) });
    }
  }

  if (process.env.GLOWPAIR) {
    // Night, 2x: Lately rows and PR #11's rail, as served (glow on), then with the night glow's def
    // and rect removed in place (exactly what the kit's glow:false skips). Then PR #11 at 1440, day
    // and night, and its rail at 2x, with the glow off, as it will land.
    const off = (p: any) => p.evaluate(() => { for (const svg of document.querySelectorAll("svg.cr-night")) { svg.querySelector("radialGradient")?.remove(); svg.querySelector('rect[fill^="url(#"]')?.remove(); } });
    const crop = (p: any, sel: string, n: number, w: number) => p.evaluate(([sel, n, w]: [string, number, number]) => {
      const rows = [...document.querySelectorAll(sel)].slice(0, n) as HTMLElement[];
      rows[0].scrollIntoView({ block: "start" });
      scrollBy(0, -16);
      const a = rows[0].getBoundingClientRect(), b = rows[rows.length - 1].getBoundingClientRect();
      const x = Math.min(...rows.map((r) => r.getBoundingClientRect().x));
      return { x: Math.max(0, x - 12), y: Math.max(0, a.y - 8), width: w, height: Math.min(b.bottom - a.y + 16, 880) };
    }, [sel, n, w]);
    const targets = [["feed-rows-2x", "/", 'section[aria-labelledby="since-h"] li.event', 4, 900], ["pr-rail-2x", pr, ".conv-col .comment-item, .conv-col .ev-icon", 6, 700]] as const;
    for (const mood of ["dark", "light"] as const) {
      const c = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, colorScheme: mood, reducedMotion: "reduce" });
      await c.addCookies([cookie]);
      const p = await c.newPage();
      for (const [id, path, sel, n, w] of targets) {
        if (mood === "light" && id === "feed-rows-2x") continue;
        await p.goto(BASE + path, { waitUntil: "load" });
        await settle(p);
        if (mood === "dark") writeFileSync(join(OUT, `${id}-dark-glow-on.png`), await capture(p, { clip: await crop(p, sel, n, w) }));
        await off(p); await settle(p);
        writeFileSync(join(OUT, `${id}-${mood}${mood === "dark" ? "-glow-off" : ""}.png`), await capture(p, { clip: await crop(p, sel, n, w) }));
      }
      await c.close();
      const c1 = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, colorScheme: mood, reducedMotion: "reduce" });
      await c1.addCookies([cookie]);
      const p1 = await c1.newPage();
      await p1.goto(BASE + pr, { waitUntil: "load" });
      await off(p1); await settle(p1);
      const png = await fullShot(p1);
      writeFileSync(join(OUT, `pr-1440-${mood}.png`), png);
      await sample(png, await marks(p1), 1, "pr", mood);
      await c1.close();
    }
    writeFileSync(join(OUT, "samples-pr.json"), JSON.stringify(samples, null, 1));
    throw "axe done";
  }
  const pages: [string, string, boolean][] = [["overview", "/", true], ["people", "/acceptance/atlas/people", true], ["pr", pr, true], ["agents", "/agents", true], ["404", "/acceptance/no-such-repository-here", true], ["front", "/", false]];
  for (const mood of ["light", "dark"] as const) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, colorScheme: mood, reducedMotion: "reduce" });
    const anon = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, colorScheme: mood, reducedMotion: "reduce" });
    await ctx.addCookies([cookie]);
    for (const [id, path, auth] of pages) {
      const page = await (auth ? ctx : anon).newPage();
      await page.goto(BASE + path, { waitUntil: "networkidle" });
      await settle(page);
      const png = await fullShot(page);
      if (["overview", "people", "pr", "404", "front"].includes(id)) writeFileSync(join(OUT, `${id}-1440-${mood}.png`), png);
      await sample(png, await marks(page), 1, id, mood);
      await page.close();
    }
    await ctx.close(); await anon.close();
    // 390: the drawer open (where the brand leads), and the header's avatar.
    const phone = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, colorScheme: mood, reducedMotion: "reduce" });
    await phone.addCookies([cookie]);
    const pp = await phone.newPage();
    await pp.goto(BASE + "/", { waitUntil: "networkidle" });
    await pp.evaluate(() => document.querySelector("details.drawer")?.setAttribute("open", ""));
    await settle(pp);
    const dpng = await capture(pp);
    writeFileSync(join(OUT, `overview-390-drawer-${mood}.png`), dpng);
    await sample(dpng, (await marks(pp)).filter((m: any) => m.y + m.h < 844), 2, "overview-390-drawer", mood);
    await phone.close();
    // 2x: the Overview's first Lately rows.
    const big = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, colorScheme: mood, reducedMotion: "reduce" });
    await big.addCookies([cookie]);
    const bp = await big.newPage();
    await bp.goto(BASE + "/", { waitUntil: "networkidle" });
    const clip = await bp.evaluate(() => {
      const rows = [...document.querySelectorAll('section[aria-labelledby="since-h"] li.event')].slice(0, 4);
      rows[0]?.scrollIntoView({ block: "center" });
      const a = rows[0].getBoundingClientRect(), b = rows[rows.length - 1].getBoundingClientRect();
      return { x: Math.max(0, a.x - 12), y: Math.max(0, a.y - 8), width: Math.min(a.width + 24, 900), height: b.bottom - a.y + 16 };
    });
    await settle(bp);
    writeFileSync(join(OUT, `feed-rows-2x-${mood}.png`), await capture(bp, { clip }));
    await big.close();
  }
  writeFileSync(join(OUT, `samples-${LABEL}.json`), JSON.stringify(samples, null, 1));
  const bad = samples.filter((s: any) => s.mood === "light" && s.tileVsSurface > 0.002);
  console.log(`${samples.length} tiles sampled; day tiles brighter than their surface: ${bad.length}`);
  for (const b of bad) console.log(JSON.stringify(b));
} catch (e) { if (e !== "axe done") console.log("FAILED", e); } finally {
  await browser?.close().catch(() => {});
  done();
  process.exit(0);
}

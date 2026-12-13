// Look at /docs pages: viewport frames (screencast, never screenshots) at 1440 and 390, light and dark.
// Each review shot carries a label strip saying what it is (page, githost commit, theme, width and
// scale), so it reads on its own, on a phone. Docs illustrations (pnpm docs:shots) carry none.
//   node look.ts <base> <out dir> <path>... [--full] [--signed-in]
// --signed-in: makes a person (POST /api/principals, as the host's ACCEPTANCE_TOKEN, default "t"),
// signs in, and shoots with the session. Every frame logs the header's boxes (x and width).
import { chromium } from "playwright-core";
import { execFileSync } from "node:child_process";
import { writeFileSync, mkdirSync } from "node:fs";
import { pathToFileURL } from "node:url";
// Run from a githost checkout's root: shoot.ts is the UI suite's screencast capture.
const shoot = await import(pathToFileURL(`${process.cwd()}/tests/ui/shoot.ts`).href);
const [base, out, ...rest] = process.argv.slice(2);
const full = rest.includes("--full");
const signedIn = rest.includes("--signed-in");
const paths = rest.filter((p) => !p.startsWith("--"));
mkdirSync(out!, { recursive: true });
const git = (...a: string[]) => execFileSync("git", a, { encoding: "utf8" }).trim();
const commit = git("rev-parse", "--short=8", "HEAD") + (git("status", "--porcelain", "--untracked-files=no") ? " + uncommitted" : "");
let cookie: string | undefined;
if (signedIn) {
  const name = `look${Date.now() % 100000}`;
  const made = await fetch(`${base}/api/principals`, { method: "POST", headers: { authorization: `Bearer ${process.env.ACCEPTANCE_TOKEN ?? "t"}`, "content-type": "application/json" }, body: JSON.stringify({ name, kind: "human" }) });
  const { token } = (await made.json()) as { token: string };
  const r = await fetch(`${base}/signin`, { method: "POST", redirect: "manual", headers: { origin: base!, "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ name, token }) });
  cookie = /githost_session=([^;]+)/.exec(r.headers.get("set-cookie") ?? "")?.[1];
  if (cookie === undefined) throw new Error(`sign-in: ${r.status}`);
}
const browser = await chromium.connectOverCDP(process.env.PROGRAM_BROWSER!);
// A page of its own that draws a frame with its label strip below it.
const easel = await (await browser.newContext({ deviceScaleFactor: 1 })).newPage();
const label = async (png: Buffer, text: string): Promise<Buffer> => {
  const url = (await easel.evaluate(`(async () => {
    const img = new Image();
    img.src = "data:image/png;base64,${png.toString("base64")}";
    await img.decode();
    const strip = 34;
    const c = document.createElement("canvas");
    c.width = img.width; c.height = img.height + strip;
    const g = c.getContext("2d");
    g.drawImage(img, 0, 0);
    g.fillStyle = "#1d1b16"; g.fillRect(0, img.height, c.width, strip);
    g.fillStyle = "#fff8e8"; g.font = "600 15px system-ui, sans-serif"; g.textBaseline = "middle";
    g.fillText(${JSON.stringify(text)}, 10, img.height + strip / 2, c.width - 20);
    return c.toDataURL("image/png");
  })()`)) as string;
  return Buffer.from(url.slice(url.indexOf(",") + 1), "base64");
};
for (const width of [1440, 390])
  for (const scheme of ["light", "dark"] as const) {
    const ctx = await browser.newContext({ viewport: { width, height: width === 390 ? 844 : 900 }, colorScheme: scheme, deviceScaleFactor: 1 });
    if (cookie !== undefined) await ctx.addCookies([{ name: "githost_session", value: cookie, url: base! }]);
    const page = await ctx.newPage();
    for (const p of paths) {
      await page.goto(base + p, { waitUntil: "networkidle" });
      await page.evaluate(() => document.fonts.ready);
      console.log(JSON.stringify(await page.evaluate(() => Object.fromEntries([".brand", ".sections", ".search", ".search-link", ".header-account", ".header-account > *:first-child", ".app-header"].map((q) => { const e = document.querySelector(q); const b = e?.getBoundingClientRect(); return [q, b && b.width > 0 ? `${Math.round(b.x)}+${Math.round(b.width)}${q === ".app-header" ? `x${Math.round(b.height)}` : ""}` : "-"]; })))));
      const raw: Buffer = full ? await shoot.fullShot(page) : await shoot.capture(page);
      const buf = await label(raw, `${p} · githost ${commit} · ${scheme} · ${width}px @1x${full ? " · full page" : ""}${signedIn ? " · signed in" : " · signed out"}`);
      const name = `${p.replace(/[^a-z0-9]+/gi, "_").replace(/^_|_$/g, "") || "docs"}.${signedIn ? "in" : "out"}.${scheme}.${width}.png`;
      writeFileSync(`${out}/${name}`, buf);
      console.log(name);
    }
    await ctx.close();
  }
await browser.close();

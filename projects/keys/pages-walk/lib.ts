import { webkit, chromium } from "playwright-core";
import { writeFileSync } from "node:fs";
import { PNG } from "pngjs";
import type { Page } from "playwright-core";
export const BASE = process.env.BASE ?? "http://127.0.0.1:8941";
export const SHOTS = process.env.TMPDIR + "/shots";
export async function session(login = "ines"): Promise<string> {
  const jar = new Map<string, string>();
  const go = async (method: string, to: string, form?: Record<string, string>) => {
    const url = to.startsWith("http") ? to : BASE + to;
    const h: Record<string, string> = { cookie: [...jar].map(([k, v]) => `${k}=${v}`).join("; ") };
    if (form) { h["content-type"] = "application/x-www-form-urlencoded"; h.origin = BASE; }
    const r = await fetch(url, { method, redirect: "manual", headers: h, body: form ? new URLSearchParams(form).toString() : null });
    for (const c of r.headers.getSetCookie()) { const p = c.split(";")[0]!; jar.set(p.slice(0, p.indexOf("=")), p.slice(p.indexOf("=") + 1)); }
    return r.headers.get("location") ?? "";
  };
  const idp = await go("POST", "/signin/oidc", { intent: "signin" });
  const cb = await go("GET", `${idp}&mock_user=${login}`);
  await go("GET", cb);
  const s = jar.get("githost_session");
  if (!s) throw new Error("no session: " + cb);
  return s;
}
export const open = (engine: "webkit" | "chromium") =>
  engine === "webkit" ? webkit.connect(process.env.PROGRAM_WEBKIT!) : chromium.connectOverCDP(process.env.PROGRAM_BROWSER!);
/** One screencast frame: unlike a screenshot, it doesn't hold the display awake. */
export async function frame(p: Page, path: string): Promise<void> {
  const c = await p.context().newCDPSession(p);
  const got = new Promise<string>((ok) => c.once("Page.screencastFrame", (e) => ok(e.data)));
  await c.send("Page.startScreencast", { format: "png" });
  // Headless Chrome's window is at least 500 wide, and the frame is the window: crop it to the page's viewport.
  const png = PNG.sync.read(Buffer.from(await got, "base64"));
  const w = Math.min(png.width, p.viewportSize()?.width ?? png.width);
  const out = new PNG({ width: w, height: png.height });
  PNG.bitblt(png, out, 0, 0, w, png.height, 0, 0);
  writeFileSync(path, PNG.sync.write(out));
  await c.send("Page.stopScreencast");
  await c.detach();
}

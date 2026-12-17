// Shoots the codespace page against mocked /-/machine/* calls: node shoot-codespace.ts <base> <session cookie> <out> <engine> [filter]
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { createRequire } from "node:module";
const req = createRequire(resolve(process.env.TOOLS ?? ".", "package.json"));
const { chromium, webkit } = req("playwright-core") as typeof import("playwright-core");
type Page = import("playwright-core").Page;
const [base = "", cookie = "", out = "out", engine = "chromium", only = ""] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const agent = "ines/scout";
const now = Date.now();
const min = 60_000;
const root = {
  entries: [
    { name: "atlas", type: "dir", size: 0, mtime: now - 2 * min, branch: "proposal/scout/3" },
    { name: "program", type: "dir", size: 0, mtime: now - 40 * min, branch: "project/geocode" },
    { name: "notes", type: "dir", size: 0, mtime: now - 9 * min },
    { name: "logs", type: "dir", size: 0, mtime: now - 5_000 },
    { name: "README.md", type: "file", size: 1843, mtime: now - 3 * 3600_000 },
    { name: "plan.md", type: "file", size: 912, mtime: now - 25 * min },
  ],
  truncated: false,
};
const sub: Record<string, unknown> = {
  logs: { entries: [{ name: "build.log", type: "file", size: 48213, mtime: now - 5_000 }, { name: "tests.log", type: "file", size: 9211, mtime: now - 50 * min }], truncated: false },
  notes: { entries: [{ name: "geocoder-benchmarks.md", type: "file", size: 4210, mtime: now - 9 * min }, { name: "tile-cache.png", type: "file", size: 20431, mtime: now - 70 * min }], truncated: false },
};
const lately = {
  entries: [
    { path: "logs/build.log", type: "file", size: 48213, mtime: now - 5_000 },
    { path: "atlas/src/reverse.rs", type: "file", size: 12093, mtime: now - 2 * min },
    { path: "notes/geocoder-benchmarks.md", type: "file", size: 4210, mtime: now - 9 * min },
    { path: "plan.md", type: "file", size: 912, mtime: now - 25 * min },
  ],
  truncated: false,
};
const readme = `# scout\n\nScout looks ahead for **orbit**: it reads the geocoder's benchmarks and says where reverse lookups slow down.\n\n## What's here\n\n- \`atlas/\`: its clone of atlas, on \`proposal/scout/3\`\n- \`program/\`: the program's record\n- \`notes/\`: what it measured\n\n## Lately\n\nTile cache misses dominate past zoom 14. See notes/geocoder-benchmarks.md.\n`;
const log = Array.from({ length: 60 }, (_, i) => `[12:${String(10 + (i % 50)).padStart(2, "0")}:0${i % 10}] compiling geo-index v0.${i % 9}.0 … ok`).join("\n") + "\n";

const json = (status: number, body: unknown) => ({ status, contentType: "application/json", body: JSON.stringify(body) });
type Mode = "open" | "secrets" | "nomachine" | "asleep" | "login" | "notyours" | "person" | "down" | "waking";
async function mock(p: Page, mode: Mode) {
  await p.route("**/-/machine/**", async (r) => {
    const u = new URL(r.request().url());
    const op = u.pathname.split("/").pop();
    const path = u.searchParams.get("path") ?? "";
    if (mode === "asleep" || mode === "waking") {
      if (op === "wake") return r.fulfill({ status: 202, body: "" });
      return r.fulfill(json(409, { message: "scout is asleep", type: "not-running" }));
    }
    if (mode === "secrets") return r.fulfill(json(403, { message: "Not this one", type: "machine-secrets-person-only" }));
    if (mode === "nomachine") return r.fulfill(json(409, { message: "scout has no live session", type: "no-machine" }));
    if (mode === "login") return r.fulfill(json(403, { message: "Runs on rhea's Claude login, so only rhea can open its codespace", type: "machine-login-person-only" }));
    if (mode === "notyours") return r.fulfill(json(404, { message: "Not found" }));
    if (mode === "person") return r.fulfill(json(403, { message: "Only a person opens a machine", type: "machine-person-only" }));
    if (mode === "down") return r.fulfill(json(503, { message: "unavailable" }));
    if (op === "ls") return r.fulfill(json(200, path === "" ? root : (sub[path] ?? { entries: [], truncated: false })));
    if (op === "lately") return r.fulfill(json(200, lately));
    if (op === "file") {
      const body = path.endsWith(".log") ? log : readme;
      return r.fulfill({ status: 200, headers: { "x-size": String(body.length), "x-mtime": String(now - 5_000), "content-type": "application/octet-stream" }, body });
    }
    return r.fulfill(json(404, { message: "Not found" }));
  });
  await p.routeWebSocket("**/-/machine/shell**", (ws) => {
    const enc = new TextEncoder();
    ws.send(Buffer.from(enc.encode("\x1b[32mscout@orbit\x1b[0m:\x1b[34m~/scout\x1b[0m$ git -C atlas log --oneline -3\r\n4f1c2aa reverse: cache tiles past zoom 14\r\n9e0b7d1 bench: reverse lookups by zoom\r\n1a2b3c4 reverse: first pass\r\n\x1b[32mscout@orbit\x1b[0m:\x1b[34m~/scout\x1b[0m$ ")));
    ws.onMessage(() => undefined);
  });
}

const shots: { name: string; mode: Mode; act?: (p: Page) => Promise<void>; url?: string }[] = [
  { name: "asleep", mode: "asleep" },
  { name: "waking", mode: "waking", url: "?wake", act: async (p) => { await p.waitForSelector("#mc-wake-h"); await p.waitForTimeout(11_000); } },
  { name: "login", mode: "login" },
  { name: "nomachine", mode: "nomachine" },
  { name: "secrets", mode: "secrets" },
  { name: "notyours", mode: "notyours" },
  { name: "person", mode: "person" },
  { name: "down", mode: "down" },
  { name: "open", mode: "open" },
  { name: "readme", mode: "open", act: async (p) => { await p.locator(".mc-tree").getByText("README.md", { exact: true }).click(); await p.waitForTimeout(600); } },
  { name: "log", mode: "open", act: async (p) => { await p.locator(".mc-tree").getByText("logs", { exact: true }).click(); await p.waitForTimeout(500); await p.locator(".mc-tree").getByText("build.log", { exact: true }).click(); await p.waitForTimeout(800); } },
  { name: "shell", mode: "open", act: async (p) => { await p.getByRole("tab", { name: "Shell" }).click(); await p.waitForTimeout(1500); } },
];

const b = await (engine === "webkit" ? webkit : chromium).connect(process.env.GITHOST_PLAYWRIGHT ?? "", { headers: { "x-playwright-browser": engine } });
const host = new URL(base).hostname;
for (const s of shots.filter((s) => s.name.includes(only))) {
  for (const [w, scheme] of [[1440, "light"], [1440, "dark"], [390, "light"], [390, "dark"]] as const) {
    const ctx = await b.newContext({ viewport: { width: w, height: w === 390 ? 844 : 900 }, colorScheme: scheme, deviceScaleFactor: 1 });
    await ctx.addCookies([{ name: "githost_session", value: cookie, domain: host, path: "/" }]);
    const p = await ctx.newPage();
    const errs: string[] = [];
    p.on("pageerror", (e) => errs.push(e.message));
    p.on("console", (m) => { if (m.type() === "error") errs.push(m.text()); });
    await mock(p, s.mode);
    await p.goto(`${base}/agents/${agent}/codespace${s.url ?? ""}`, { waitUntil: "networkidle" });
    await p.waitForTimeout(500);
    if (s.act !== undefined) await s.act(p);
    const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    await p.screenshot({ path: join(out, `${s.name}.${String(w)}.${scheme}.${engine}.png`) });
    console.log(s.name, w, scheme, engine, "overflow", over, errs.length > 0 ? "ERR " + errs.join(" | ").slice(0, 300) : "");
    await ctx.close();
  }
}
await b.close();

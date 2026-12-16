// An agent asks for a key it lacks at a lookalike host; the list shows the ask, and its page fills in the
// service's host first and says so. Pictures at the given width and scheme; no key is ever pasted here.
import { mkdirSync, readFileSync } from "node:fs";
import { BASE, SHOTS, frame, open, session } from "./lib.ts";
mkdirSync(SHOTS, { recursive: true });
const engine = (process.argv[2] ?? "chromium") as "webkit" | "chromium";
const [width, scheme] = [Number(process.argv[3] ?? 1440), (process.argv[4] ?? "light") as "light" | "dark"];
const REPO = process.argv[5] ?? "geo/orbit";
const tag = `${width}-${scheme}`;
const seed = JSON.parse(readFileSync(process.env.TMPDIR + "/demo/seed.json", "utf8")) as { token: string };
const api = async <T>(method: string, path: string, token: string, body?: unknown): Promise<T> => {
  const r = await fetch(BASE + path, { method, headers: { authorization: `Bearer ${token}`, "content-type": "application/json" }, body: body === undefined ? null : JSON.stringify(body) });
  const t = await r.text();
  if (!r.ok) throw new Error(`${method} ${path}: ${r.status} ${t.slice(0, 200)}`);
  return (t === "" ? {} : JSON.parse(t)) as T;
};
const name = `asker-${Date.now().toString(36).slice(-4)}`;
const bot = await api<{ login: string; token: string }>("POST", "/api/v3/user/agents", seed.token, { name });
await api("PUT", `/api/v3/repos/${REPO}/collaborators/${encodeURIComponent(bot.login)}`, seed.token, { permission: "push" });
const ask = await api<{ id: number }>("POST", `/api/repos/${REPO}/keys/asks`, bot.token, {
  name: "CLOUDFLARE_API_TOKEN",
  where: { hosts: ["api.cloudflare.com.example.net"], headers: [{ header: "authorization", how: "bearer" }], calls: null },
  why: "To purge the cache after tonight’s deploy, so the new pages show at once.",
});
console.log("asked", ask.id, "as", bot.login);
const b = await open(engine);
const ctx = await b.newContext({ viewport: { width, height: width < 600 ? 844 : 900 }, colorScheme: scheme });
await ctx.addCookies([{ name: "githost_session", value: await session(), url: BASE, httpOnly: true }]);
const p = await ctx.newPage();
p.on("pageerror", (e) => console.log("pageerror", e.message));
const shot = async (n: string) => {
  if (engine === "webkit") await p.screenshot({ path: `${SHOTS}/asks-${n}-${tag}.png`, fullPage: true }); else await frame(p, `${SHOTS}/chrome-asks-${n}-${tag}.png`);
  const over = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  const hosts = await p.evaluate(() => (document.querySelector<HTMLInputElement | HTMLTextAreaElement>("#key-hosts")?.value ?? ""));
  console.log(n, new URL(p.url()).pathname, "| status", "| overflow", over, "| hosts", JSON.stringify(hosts));
};
const list = `/${REPO}/settings/keys`;
await p.goto(BASE + list); await shot("01-list");
await p.goto(BASE + `${list}/asks/${String(ask.id)}`); await shot("02-answer");
await b.close();

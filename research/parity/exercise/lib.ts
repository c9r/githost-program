// Shared: a signed-in page as ines, a frame grabber, and REST/GraphQL as ines.

import { readFileSync, writeFileSync } from "node:fs";
// Where playwright-core is installed: PLAYWRIGHT_CORE, its index.mjs.
const { chromium } = (globalThis as any).RECHECK_WALK ? { chromium: null } : await import(process.env.PLAYWRIGHT_CORE ?? "playwright-core");

export const tmp = process.env.TMPDIR!;
export const seed = JSON.parse(readFileSync(process.env.SEED!, "utf8"));
export const B = process.env.BASE ?? "http://127.0.0.1:8811";
/** Where the scripts work: a seeded organization, a repository of its, and the person signed in. */
export const OWNER = process.env.OWNER ?? "geo";
export const REPO = `${OWNER}/${process.env.REPO ?? "atlas"}`;
export const PERSON = process.env.PERSON ?? "ines";
/** Set by recheck-walk.ts, when githost's scripts/look.ts opened the browser. */
const walk = (globalThis as any).RECHECK_WALK;
export const TOKEN: string = process.env.AS_TOKEN ?? seed.token;

export async function open() {
  if (walk) return { browser: { close: async () => undefined } as any, ctx: walk.context, page: walk.page as any, frame: (name: string) => walk.shot(name) as Promise<void> };
  // A busy machine takes a while to start one. The error isn't passed on: it holds the address, with a credential in it.
  const browser = await chromium.connectOverCDP(process.env.PROGRAM_BROWSER!, { timeout: 120_000 }).catch(() => {
    throw new Error("the browser didn't start");
  });
  const ctx = await browser.newContext({ viewport: { width: 1400, height: 1000 } });
  await ctx.addCookies([{ name: "githost_session", value: seed.session, url: B }]);
  const page = await ctx.newPage(); page.setDefaultTimeout(60_000);
  page.on("pageerror", (e: Error) => console.log("PAGEERROR", e.message));
  page.on("console", (m: { type(): string; text(): string }) => {
    if (m.type() === "error") console.log("CONSOLE", m.text().slice(0, 200));
  });
  const frame = async (name: string) => {
    const cdp = await ctx.newCDPSession(page);
    const data = await new Promise<string>((ok) => {
      cdp.on("Page.screencastFrame", async (f: { data: string; sessionId: number }) => {
        await cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId });
        ok(f.data);
      });
      void cdp.send("Page.startScreencast", { format: "png", maxWidth: 1400, maxHeight: 1000 });
    });
    await cdp.send("Page.stopScreencast");
    const file = `${tmp}/frames/${name}.png`;
    writeFileSync(file, Buffer.from(data, "base64"));
    console.log("frame:", file);
  };
  return { browser, ctx, page, frame };
}

export async function api(method: string, path: string, body?: unknown) {
  const r = await fetch(B + path, {
    method,
    headers: { authorization: `Bearer ${TOKEN}`, "content-type": "application/json", accept: "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await r.text();
  let json: unknown = text;
  try { json = JSON.parse(text); } catch {}
  return { status: r.status, json };
}

export async function gql(query: string, variables: Record<string, unknown> = {}) {
  if (query.trimStart().startsWith("mutation")) await new Promise((r) => setTimeout(r, Number(process.env.PACE ?? 1500)));
  const r = await api("POST", "/api/graphql", { query, variables });
  return r.json as { data?: any; errors?: any[] };
}

export const say = (...a: unknown[]) => console.log(...a.map((x) => (typeof x === "string" ? x : JSON.stringify(x))));

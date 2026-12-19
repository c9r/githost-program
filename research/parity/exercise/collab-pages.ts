// Shared by the three collab-*-pages.ts scripts: a throwaway repository of ines's, and what a person
// does on a page: open it, send a form, read what it says back.
import { api, open, say, B, seed } from "./lib.ts";

export const { browser, page, frame } = await open();
// A shared, busy machine can take 10 seconds a page: wait longer before calling something broken.
page.setDefaultTimeout(Number(process.env.WAIT ?? 90_000));
/** The throwaway repository; CHECK_REPO names another. */
export const R = process.env.CHECK_REPO ?? "ines/pages-check";
export const V = `/api/v3/repos/${R}`;

/** A REST call that has to work for the steps after it: anything else stops the script. */
export async function must(method: string, path: string, body?: unknown): Promise<any> {
  // Bursts of changes on one token are refused for a while, so they are spaced out.
  if (method !== "GET") await new Promise((r) => setTimeout(r, Number(process.env.PACE ?? 1500)));
  const r = await api(method, path, body);
  if (r.status >= 300) throw new Error(`${method} ${path}: ${r.status} ${JSON.stringify(r.json).slice(0, 300)}`);
  return r.json;
}

/** The repository, made with a README on main when it isn't there. */
export async function repo(): Promise<void> {
  if ((await api("GET", V)).status === 200) return;
  await must("POST", "/api/v3/user/repos", { name: R.split("/")[1], auto_init: true, private: false });
}

/** A branch off main with one file written on it. */
export async function branch(name: string, path: string, text: string): Promise<void> {
  const main = await must("GET", `${V}/git/ref/heads/main`);
  await must("POST", `${V}/git/refs`, { ref: `refs/heads/${name}`, sha: main.object.sha });
  const was = await api("GET", `${V}/contents/${path}?ref=${name}`);
  await must("PUT", `${V}/contents/${path}`, {
    message: `${name}: ${path}`,
    content: Buffer.from(text).toString("base64"),
    branch: name,
    ...(was.status === 200 ? { sha: (was.json as any).sha } : {}),
  });
}

export async function go(path: string): Promise<number> {
  const r = await page.goto(B + path);
  return r?.status() ?? 0;
}

/** What the page said after a write. */
export const flash = async (): Promise<string> =>
  (await page.$$eval(".flash", (e: Element[]) => e.map((x) => (x as HTMLElement).innerText.trim()).filter(Boolean))).join(" | ").slice(0, 300);

/** Press a button that sends a form, and wait for the page it leads to. */
export async function press(selector: string): Promise<string> {
  await Promise.all([page.waitForNavigation({ waitUntil: "load" }), page.locator(selector).first().click()]);
  return flash();
}

/** The visible controls whose words match, so a missing one shows as an empty list. */
export const controls = (re: RegExp): Promise<string[]> =>
  page
    .locator("main a:visible, main button:visible, main summary:visible, main input:visible, main select:visible")
    .evaluateAll((els: Element[]) => els.map((e) => `${e.tagName.toLowerCase()}: ${(e.getAttribute("aria-label") ?? (e as HTMLElement).innerText ?? "").trim().replace(/\s+/g, " ")}${e.getAttribute("name") ? ` [${e.getAttribute("name")}]` : ""}`))
    .then((all: string[]) => all.filter((t) => re.test(t)));

/** One step, named by its row in collab.md. A step that throws says so, and the next still runs. */
export async function row(name: string, run: () => Promise<unknown>): Promise<void> {
  // ONLY, a pattern, runs the rows it matches: for a row whose script was wrong the first time.
  if (process.env.ONLY !== undefined && !new RegExp(process.env.ONLY).test(name)) return;
  try {
    say(`## ${name}\n  `, (await run()) ?? "");
  } catch (e) {
    say(`## ${name}\n   THREW at ${page.url()}:`, e instanceof Error ? e.message.slice(0, 400) : String(e));
  }
}
export { api, say, seed, B };

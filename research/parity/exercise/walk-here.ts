// Runs a walk written for githost's scripts/look.ts against a running githost, such as the shared server, with
// no seed of its own: `node walk-here.ts <walk.ts>`. The walks act as mara; here they act as AS (default ines),
// whose session is in $TMPDIR/use/<AS>.txt, so each "mara/" and "mara" in the walk becomes AS, and repository
// and agent names (and names passed to a helper called `agent`) get SUFFIX (default: the time) so a second run doesn't meet the first one's.
// The walk also gets `tokenOf`, for other people's sessions in $TMPDIR/use.
// A browser comes from $PROGRAM_BROWSER and playwright-core from PLAYWRIGHT_CORE (its index.mjs).
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { pathToFileURL } from "node:url";
import { tokenOf } from "./agent-kit.ts";

const file = process.argv[2];
if (file === undefined) throw new Error("usage: node walk-here.ts <walk.ts>");
const as = process.env.AS ?? "ines";
const base = process.env.BASE ?? "http://127.0.0.1:8811";
const suffix = process.env.SUFFIX ?? String(Math.floor(Date.now() / 1000) % 100000);
const token = tokenOf(as);

// The walk's names: "mara/<name>" becomes "<as>/<name>-<suffix>", a bare "<name>" that went with it the same,
// and "mara" alone becomes the person.
let src = readFileSync(file, "utf8");
const names = new Set([...src.matchAll(/mara\/([A-Za-z0-9._-]+)|agent\("([A-Za-z0-9._-]+)"/g)].map((m) => m[1] ?? m[2]));
for (const n of [...names].sort((a, b) => b.length - a.length))
  src = src.replace(new RegExp(`(?<![A-Za-z0-9._-])${n.replace(/[.]/g, "\\.")}(?![A-Za-z0-9_-])`, "g"), `${n}-${suffix}`);
src = src.replace(/\bmara\b/g, as);
const out = join(process.env.TMPDIR!, "walks");
mkdirSync(out, { recursive: true });
const copy = join(dirname(file), `.here-${basename(file, ".ts")}-${suffix}.ts`);
writeFileSync(copy, src);
process.on("exit", () => (process.getBuiltinModule("node:fs") as typeof import("node:fs")).rmSync(copy, { force: true }));

let failed = 0;
const check = (what: string, ok: boolean, saw?: unknown): void => {
  if (!ok) failed++;
  console.log(`${ok ? "ok  " : "FAIL"} ${what}${saw === undefined ? "" : ` | ${JSON.stringify(saw)?.slice(0, 400)}`}`);
};

let browser: any, context: any, page: any;
if (/w\.(page|context|shot)\b|\{[^}]*\b(page|context|shot)\b[^}]*\}\s*=\s*w\b/.test(src)) {
  const { chromium } = await import(process.env.PLAYWRIGHT_CORE ?? "playwright-core");
  // The endpoint sometimes doesn't start a browser at the first try.
  for (let i = 0; i < 4 && browser === undefined; i++)
    browser = await chromium.connectOverCDP(process.env.PROGRAM_BROWSER!).catch(() => new Promise((r) => setTimeout(() => r(undefined), 5000)));
  if (browser === undefined) throw new Error("the browser at $PROGRAM_BROWSER didn't start");
  context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await context.addCookies([{ name: "githost_session", value: token, url: base }]);
  page = await context.newPage();
}
const shot = async (name: string, full = false) => {
  if (page === undefined) return;
  const s = await page.context().newCDPSession(page);
  const { data } = await s.send("Page.captureScreenshot", { format: "png", captureBeyondViewport: full });
  writeFileSync(join(out, `${suffix}-${name}.png`), Buffer.from(data, "base64"));
  console.log(`  shot ${name}`);
};

try {
  const walk = (await import(pathToFileURL(copy).href)).default;
  await walk({ base, check, seed: { token, session: token }, page, context, shot, tokenOf });
} catch (e) {
  check("no script error", false, e instanceof Error ? e.message : String(e));
} finally {
  await browser?.close();
}
console.log(failed === 0 ? "\nnothing failed" : `\n${failed} failed`);
process.exitCode = failed === 0 ? 0 : 1;

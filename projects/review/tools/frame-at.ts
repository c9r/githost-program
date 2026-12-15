// GITHOST=<dir> node frame-at.ts <base> <path> <theme.width> <css selector> <out.png>: one screencast frame (Chrome) of the viewport with the element scrolled to its middle; signed out.
import { join, resolve } from "node:path";
import { writeFileSync } from "node:fs";
const [base, path, view, sel, out] = process.argv.slice(2);
const root = resolve(process.env.GITHOST ?? "githost");
const { chromium } = await import(join(root, "node_modules/playwright-core/index.mjs"));
const { capture } = await import(join(root, "tests/ui/capture.ts"));
const [theme, w] = view.split(".");
const br = await chromium.connectOverCDP(process.env.PROGRAM_BROWSER!);
const ctx = await br.newContext({ viewport: { width: Number(w), height: 844 }, colorScheme: theme, reducedMotion: process.env.MOTION ? "no-preference" : "reduce" });
const p = await ctx.newPage();
await p.goto(base + path, { waitUntil: "networkidle" });
await p.locator(sel).first().evaluate((e: Element) => e.scrollIntoView({ block: "center" }));
await p.waitForTimeout(800);
writeFileSync(out, await capture(p));
await br.close();

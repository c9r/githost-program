// Writes githost's brand assets from the G critter into a githost checkout: node assets.ts <githost>/apps/web
// (then `node scripts/favicons.ts` at githost's root rasterizes favicon.ico from the new favicon.svg).
//   src/assets/brand/lockup.svg, lockup-on-dark.svg   the header and front page's lockup (no stem)
//   public/brand/lockup.svg, lockup-on-dark.svg       the same, served
//   public/favicon.svg                                the free G, day and night inside, by prefers-color-scheme
//   public/app-icon-{day,night}.svg                   the critter on its tile, hanging from its stem
//   public/icon-{day,night}-{180,192,512}.png, icon-maskable-512.png, badge-96.png   rasterized in Chrome
import fs from "node:fs";
import path from "node:path";
import { gCritter, gSilhouette } from "./g-critter.ts";
import { lockup, wordOf } from "./lockup.ts";
import { CREATURE } from "../../longroom/room/kit/colony.ts";

const web = process.argv[2];
if (web === undefined) throw new Error("usage: node assets.ts <githost>/apps/web");
const at = (p: string) => path.join(web, p);
const shipped = fs.readFileSync(at("src/assets/brand/lockup.svg"), "utf8");
const word = wordOf(shipped);
for (const [file, mode] of [["lockup.svg", "day"], ["lockup-on-dark.svg", "night"]] as const) {
  const svg = lockup(word, mode);
  fs.writeFileSync(at(`src/assets/brand/${file}`), svg);
  if (fs.existsSync(at(`public/brand/${file}`))) fs.writeFileSync(at(`public/brand/${file}`), svg);
}

// the favicon: square, the free G centered by its box, day and night inside
function favicon(px: number) {
  const day = gCritter("day", px, { free: true, tab: true, id: "fd" }),
    night = gCritter("night", px, { free: true, tab: true, id: "fn" });
  const vb = /viewBox="([^"]+)"/.exec(day)![1]!.split(" ").map(Number) as number[];
  const side = Math.max(vb[2]!, vb[3]!),
    x = vb[0]! - (side - vb[2]!) / 2,
    y = vb[1]! - (side - vb[3]!) / 2;
  const body = (s: string) => s.replace(/^<svg [^>]*>/, "").replace(/<\/svg>$/, "");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x.toFixed(2)} ${y.toFixed(2)} ${side.toFixed(2)} ${side.toFixed(2)}" width="32" height="32"><style>.n{display:none}@media (prefers-color-scheme:dark){.d{display:none}.n{display:inline}}</style><g class="d">${body(day)}</g><g class="n">${body(night)}</g></svg>`;
}
fs.writeFileSync(at("public/favicon.svg"), favicon(16));
fs.writeFileSync(at("public/app-icon-day.svg"), gCritter("day", 512, { label: "githost" }));
fs.writeFileSync(at("public/app-icon-night.svg"), gCritter("night", 512, { label: "githost" }));

// the maskable icon: full bleed on the night ground, the critter inside the 80% safe zone
const maskable = gCritter("night", 410, { ground: "none" });
const mask = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512"><rect width="512" height="512" fill="${CREATURE.night.tile}"/><svg x="51" y="51" width="410" height="410" viewBox="0 0 100 100">${maskable.replace(/^<svg [^>]*>/, "").replace(/<\/svg>$/, "")}</svg></svg>`;

const raster: [string, string, number][] = [
  ...[180, 192, 512].flatMap((n) => [
    [`public/icon-day-${n}.png`, gCritter("day", n, { ground: "round" }).replace(/<clipPath id="([^"]+)"><circle[^>]*\/><\/clipPath>/, '<clipPath id="$1"><rect width="100" height="100"/></clipPath>'), n] as [string, string, number],
    [`public/icon-night-${n}.png`, gCritter("night", n, { ground: "round" }).replace(/<clipPath id="([^"]+)"><circle[^>]*\/><\/clipPath>/, '<clipPath id="$1"><rect width="100" height="100"/></clipPath>'), n] as [string, string, number],
  ]),
  ["public/icon-maskable-512.png", mask, 512],
  ["public/badge-96.png", gSilhouette(96), 96],
];
// playwright-core from wherever it is installed (outside this repository): PLAYWRIGHT=<dir>/node_modules/playwright-core/index.mjs
const { chromium } = (await import(process.env.PLAYWRIGHT ?? "playwright-core")) as typeof import("playwright-core");
const b = await chromium.connectOverCDP(process.env.PROGRAM_BROWSER!);
const ctx = b.contexts()[0] ?? (await b.newContext());
const page = await ctx.newPage();
for (const [file, svg, n] of raster) {
  await page.setViewportSize({ width: n, height: n });
  await page.setContent(`<!doctype html><style>html,body{margin:0;background:transparent}svg{display:block}</style>${svg.replace(/width="[\d.]+" height="[\d.]+"/, `width="${n}" height="${n}"`)}`);
  await page.waitForTimeout(100);
  await page.screenshot({ path: at(file), omitBackground: true, clip: { x: 0, y: 0, width: n, height: n } });
}
await b.close();

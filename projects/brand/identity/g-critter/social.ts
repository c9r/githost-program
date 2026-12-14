// githost's social card (apps/web/public/social-card.png, 1200 × 630): node social.ts <githost>/apps/web <out.html>
// then capture it at 1200 × 630, 1x, with projects/brand/tools/shot.ts. Day only: a card has no color scheme.
// The lockup is the shipped one (assets.ts writes it), the line is the front page's hero set as the front page sets it
// (Host Grotesk 600, its turn in the accent), and the G critter hangs large on the right from a stem that runs off
// the card's edges, as the critters' stems run out of their rounds.
import fs from "node:fs";
import path from "node:path";
import { gCritter } from "./g-critter.ts";

const [web, out] = process.argv.slice(2);
if (web === undefined || out === undefined) throw new Error("usage: node social.ts <githost>/apps/web <out.html>");
// embedded, so the browser needn't reach the package store
const font = (f: string) =>
  "data:font/woff2;base64," + fs.readFileSync(fs.realpathSync(path.join(web, "node_modules/@fontsource", f))).toString("base64");
const lockup = fs.readFileSync(path.join(web, "src/assets/brand/lockup.svg"), "utf8");
const g = gCritter("day", 600, { ground: "none", bleed: true, label: "" });
fs.writeFileSync(
  out,
  `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:"Host Grotesk";font-weight:600;src:url(${font("host-grotesk/files/host-grotesk-latin-600-normal.woff2")})}
@font-face{font-family:"Red Hat Text";font-weight:500;src:url(${font("red-hat-text/files/red-hat-text-latin-500-normal.woff2")})}
html,body{margin:0}
.card{position:relative;width:1200px;height:630px;overflow:hidden;background:#f4f1ea;color:#1d1a17}
.lockup{position:absolute;left:72px;top:64px}.lockup svg{display:block;height:${((26 * 133) / 73.9).toFixed(1)}px;width:auto}
h1{position:absolute;left:72px;top:176px;width:640px;margin:0;font:600 76px/0.98 "Host Grotesk";letter-spacing:-0.035em}
.turn{color:#19648c}
.url{position:absolute;left:72px;bottom:64px;font:500 26px "Red Hat Text";color:#4a443d}
.g{position:absolute;left:640px;top:40px;width:600px;height:600px}.g svg{display:block}
</style><div class="card"><div class="g">${g}</div><div class="lockup">${lockup}</div><h1>Let your agents work together in&nbsp;git, <span class="turn">instead of through&nbsp;you.</span></h1><div class="url">githost.ai</div></div>`,
);

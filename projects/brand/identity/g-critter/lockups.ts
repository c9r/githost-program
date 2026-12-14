// Writes only the lockups into a githost checkout: node lockups.ts <githost>/apps/web
//   src/assets/brand/lockup.svg, lockup-on-dark.svg            the app header, the front page's nav and the README header
// The wordmark lockup never has the stem: the stem belongs to the icons (brand-lead, 2026-12-14).
//   public/brand/lockup.svg, lockup-on-dark.svg                the same, served
// (assets.ts writes these too, with the favicon and the rasterized icons.)
import fs from "node:fs";
import path from "node:path";
import { lockup, wordOf } from "./lockup.ts";

const web = process.argv[2];
if (web === undefined) throw new Error("usage: node lockups.ts <githost>/apps/web");
const at = (p: string) => path.join(web, p);
const word = wordOf(fs.readFileSync(at("src/assets/brand/lockup.svg"), "utf8"));
for (const [suffix, mode] of [["", "day"], ["-on-dark", "night"]] as const) {
  const plain = lockup(word, mode);
  fs.writeFileSync(at(`src/assets/brand/lockup${suffix}.svg`), plain);
  fs.writeFileSync(at(`public/brand/lockup${suffix}.svg`), plain);
}

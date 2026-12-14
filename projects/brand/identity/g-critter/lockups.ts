// Writes only the lockups into a githost checkout: node lockups.ts <githost>/apps/web
//   src/assets/brand/lockup.svg, lockup-on-dark.svg            the app header and the front page's nav: no stem
//   public/brand/lockup.svg, lockup-on-dark.svg                the same, served
//   public/brand/lockup-stem.svg, lockup-stem-on-dark.svg      the README header: the G hanging from its stem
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
  fs.writeFileSync(at(`public/brand/lockup-stem${suffix}.svg`), lockup(word, mode, { stem: true }));
}

// Writes the mark's SVG set. Usage: node export.ts <out-dir>
//   mark-{day,night}-{1024,512,180,64}.svg   on its tile (app icon, touch icon, large uses)
//   favicon-{16,32}.svg                      free, transparent; day and night inside by prefers-color-scheme
//   mark-small-{day,night}.svg               free, for the header at 24–28 (drawn at 28)
import fs from "node:fs";
import path from "node:path";
import { brandMark, brandSmall } from "./colony.ts";
const out = process.argv[2]!;
fs.mkdirSync(out, { recursive: true });
const w = (name: string, svg: string) => fs.writeFileSync(path.join(out, name), svg + "\n");
for (const m of ["day", "night"] as const) {
  for (const s of [1024, 512, 180, 64]) w(`mark-${m}-${s}.svg`, brandMark(m, s, { label: "githost" }));
  w(`mark-small-${m}.svg`, brandSmall(m, 28, { label: "githost" }));
}
for (const s of [16, 32]) {
  const inner = (m: "day" | "night") => brandSmall(m, s).replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "");
  const open = brandSmall("day", s, { label: "githost" }).match(/^<svg[^>]*>/)![0];
  w(`favicon-${s}.svg`, `${open}<style>.n{display:none}@media (prefers-color-scheme:dark){.d{display:none}.n{display:inline}}</style><g class="d">${inner("day")}</g><g class="n">${inner("night")}</g></svg>`);
}
console.log("wrote", out);

import fs from "node:fs";
import { brandMark, type Mode } from "./colony.ts";
// The old curl-G's outline (githost's favicon.svg, day ribbon and head), for laying faintly under the new drawing.
const fav = fs.readFileSync(new URL("./old-curl-g.svg", import.meta.url), "utf8");
const d = fav.match(/<path d="([^"]+)"/)![1]!;
const old = `<g transform="translate(100,0) scale(-1,1)" fill="none" stroke="#e0337a" stroke-width=".35" stroke-dasharray="1 .8" opacity=".8"><path d="${d}"/><circle cx="24" cy="30" r="16"/></g>`;
export const mark = (mode: Mode, size: number) => brandMark(mode, size, { label: "githost" });
export const overOld = (mode: Mode, size: number) => {
  const svg = brandMark(mode, size, { label: "githost, over the old curl-G" });
  const tr = svg.match(/<g transform="(translate\(50,50\)[^"]+)"/)![1]!;
  return svg.replace(/<\/svg>$/, `<g transform="${tr}">${old}</g></svg>`);
};

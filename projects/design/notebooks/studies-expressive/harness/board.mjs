// Study board: crop a region from each variant shot and stack them in a grid with captions baked in.
// node board.mjs <sharp dir> <out.webp> <cols> <left,top,width,height|full> <cellWidth> files...
import { createRequire } from "node:module";
const require = createRequire(process.argv[2] + "/");
const sharp = require("sharp");
const [, , , out, cols, region, cw, ...files] = process.argv;
const C = +cols, W = +cw;
const cells = [];
for (const f of files) {
  let img = sharp(f);
  if (region !== "full") { const [l, t, w, h] = region.split(",").map(Number); const m = await sharp(f).metadata(); img = img.extract({ left: l, top: t, width: Math.min(w, m.width - l), height: Math.min(h, m.height - t) }); }
  const b = await img.resize({ width: W }).png().toBuffer();
  cells.push({ b, h: (await sharp(b).metadata()).height });
}
const rowsH = [];
for (let i = 0; i < cells.length; i += C) rowsH.push(Math.max(...cells.slice(i, i + C).map((x) => x.h)));
const gap = 10;
const H = rowsH.reduce((a, b) => a + b + gap, gap);
const comp = cells.map((x, i) => ({ input: x.b, left: gap + (i % C) * (W + gap), top: gap + rowsH.slice(0, Math.floor(i / C)).reduce((a, b) => a + b + gap, 0) }));
await sharp({ create: { width: C * (W + gap) + gap, height: H, channels: 3, background: "#6b6b6b" } }).composite(comp).webp({ quality: 82 }).toFile(out);
console.log(out);

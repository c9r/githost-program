// GITHOST=<githost dir> node crop.ts <in.png> <out.png> <y0> <height> [x0] [width]
// (GITHOST defaults to ../githost beside the program repository, for its pngjs.)
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
const githost = resolve(process.env.GITHOST ?? join(dirname(fileURLToPath(import.meta.url)), "../../../../githost"));
const { PNG } = await import(join(githost, "node_modules/pngjs/lib/png.js"));
const [i, o, y0s, hs, x0s = "0", ws] = process.argv.slice(2);
const p = PNG.sync.read(readFileSync(i));
const y0 = Number(y0s), x0 = Number(x0s), h = Math.min(Number(hs), p.height - y0), w = Math.min(Number(ws ?? p.width), p.width - x0);
const q = new PNG({ width: w, height: h });
for (let y = 0; y < h; y++) p.data.copy(q.data, y * w * 4, ((y0 + y) * p.width + x0) * 4, ((y0 + y) * p.width + x0 + w) * 4);
writeFileSync(o, PNG.sync.write(q));
console.log(`${i} ${p.width}x${p.height}`);

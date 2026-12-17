// node crop.ts <png> <top> <height> [out]  -> crops full-width band
import sharp from 'sharp';
const [f, top, h, out] = process.argv.slice(2);
const m = await sharp(f).metadata();
const t = Math.min(+top, m.height! - 1), hh = Math.min(+h, m.height! - t);
await sharp(f).extract({ left: 0, top: t, width: m.width!, height: hh }).toFile(out ?? f.replace(/\.png$/, `.y${top}.png`));
console.log(out ?? f.replace(/\.png$/, `.y${top}.png`), m.width, m.height);

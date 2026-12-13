// The drawn mark for small sizes, lr-quill. Below 48px the traced light can't
// hold, so it's drawn from the same geometry: sunlight reflected once inside a
// circle folds along a nephroid, from the rim, in to a cusp at half the radius,
// and back out. The lit region between that curve and the far wall is the figure.
// usage: node small.ts <out.svg> [palette] [sun] [inset]
import fs from 'node:fs';

export function smallMark(opts: { well: string; sun: string; ground?: string; angle?: number; inset?: number; size?: number; width?: number; taper?: number }) {
  const { well, sun, ground, angle = 0.35, inset = 0, size = 64, width = 0.3, taper = 0.9 } = opts;
  const R = 1 - inset, inner: string[] = [], outer: string[] = [];
  // nephroid half from the top of the rim (t = pi/2) through the cusp (t = 0) to the bottom;
  // the band runs from it toward the wall, widest at the rim and closing to nothing at the cusp
  for (let i = 0; i <= 120; i++) {
    const t = Math.PI / 2 - (Math.PI * i) / 120;
    const x = (R / 4) * (3 * Math.cos(t) - Math.cos(3 * t)), y = (R / 4) * (3 * Math.sin(t) - Math.sin(3 * t));
    const rr = Math.hypot(x, y), w = Math.min(R - rr, width * R * Math.pow(Math.abs(Math.sin(t)), taper));
    inner.push(`${x.toFixed(4)} ${y.toFixed(4)}`);
    outer.push(`${(x + (x / rr) * w).toFixed(4)} ${(y + (y / rr) * w).toFixed(4)}`);
  }
  const d = `M ${inner.join(' L ')} L ${outer.reverse().join(' L ')} Z`;
  const deg = (angle * 180) / Math.PI;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1.06 -1.06 2.12 2.12" width="${size}" height="${size}">${ground ? `<rect x="-1.06" y="-1.06" width="2.12" height="2.12" fill="${ground}"/>` : ''}<circle r="1" fill="${well}"/><path d="${d}" fill="${sun}" transform="rotate(${deg})"/></svg>`;
}

if (import.meta.main) {
  const [out, well = '#1b2a4a', sun = '#ffe9bd', angle = '0.35', inset = '0.09'] = process.argv.slice(2);
  fs.writeFileSync(out, smallMark({ well, sun, angle: +angle, inset: +inset }));
}

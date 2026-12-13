// Hand-placed 16px drawings. '.' ground, 'W' window, 'L' light, 'l' light at half coverage, 'w' window at half.
export const FAV16_RAKE = [
  '................',
  '................',
  '...wWWw.........',
  '...WWWW.........',
  '...WWWW.........',
  '...WWWW.........',
  '...WWWW.........',
  '...WWWW.........',
  '...WWWW.........',
  '................',
  '...LLLLl........',
  '....lLLLLLl.....',
  '......lLLLLLLl..',
  '.........lLLLLL.',
  '............lll.',
  '................',
];

/** Pixel grid to SVG rects (crispEdges); colors for W and L, half-coverage letters at 50% opacity. */
export function pixelSvg(rows: string[], c: { ground?: string; W: string; L: string; radius?: number }, size = 16) {
  const n = rows.length;
  let r = '';
  rows.forEach((row, y) => [...row].forEach((ch, x) => {
    const col = ch.toUpperCase() === 'W' ? c.W : ch.toUpperCase() === 'L' ? c.L : null;
    if (!col) return;
    r += `<rect x="${x}" y="${y}" width="1" height="1" fill="${col}"${ch === ch.toLowerCase() ? ' fill-opacity=".5"' : ''}/>`;
  }));
  const bg = c.ground ? `<rect width="${n}" height="${n}" rx="${c.radius ?? 0}" fill="${c.ground}"/>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n} ${n}" width="${size}" height="${size}" >${bg}<g shape-rendering="crispEdges">${r}</g></svg>`;
}

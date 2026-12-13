// tiny drawing DSL for exploration marks (viewBox 0 0 100 100)
export const INK = '#1c1a17', SAND = '#f3efe6', CLAY = '#c4462b';
let W = 9, COL = INK, CAP = 'butt';
export const set = (w, col = INK, cap = 'butt') => { W = w; COL = col; CAP = cap; return ''; };
export const S = (d, w = W, cap = CAP, col = COL) =>
  `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="${cap}" stroke-linejoin="round"/>`;
export const C = (cx, cy, r, w = W, col = COL) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${col}" stroke-width="${w}"/>`;
export const D = (cx, cy, r, col = COL) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${col}"/>`;
export const F = (d, col = COL, rule = 'nonzero') => `<path d="${d}" fill="${col}" fill-rule="${rule}"/>`;
export const E = (cx, cy, rx, ry, w = W, col = COL) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="${col}" stroke-width="${w}"/>`;
export const R = (x, y, w, h, rx, sw = W, col = COL) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="none" stroke="${col}" stroke-width="${sw}"/>`;
export const RF = (x, y, w, h, rx, col = COL) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${col}"/>`;
const rad = (a) => (a * Math.PI) / 180;
export const pt = (cx, cy, r, a) => [+(cx + r * Math.cos(rad(a))).toFixed(2), +(cy + r * Math.sin(rad(a))).toFixed(2)];
// arc from angle a0 to a1 (degrees, screen coords, clockwise positive)
export const arc = (cx, cy, r, a0, a1, move = true) => {
  const [x0, y0] = pt(cx, cy, r, a0), [x1, y1] = pt(cx, cy, r, a1);
  const sweep = a1 > a0 ? 1 : 0, large = Math.abs(a1 - a0) > 180 ? 1 : 0;
  return `${move ? `M${x0} ${y0}` : ''} A${r} ${r} 0 ${large} ${sweep} ${x1} ${y1}`;
};
export const g = (inner, t = '') => `<g ${t}>${inner}</g>`;
export const svg = (inner, vb = '0 0 100 100', bg = 'none') =>
  `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg">${bg !== 'none' ? `<rect x="-999" y="-999" width="9999" height="9999" fill="${bg}"/>` : ''}${inner}</svg>`;

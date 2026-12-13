// The world of light: palettes and the mark. Marks are drawn on a 100-unit square.

/** Neutrals: near-white and near-black with almost no chroma. Warmth comes from the light, not the surfaces. */
export const N = {
  day: '#fafaf7', day2: '#f2f1ed', line: '#e4e3de', ink: '#141311', ink2: '#5a5853',
  night: '#0f0e0d', night2: '#1a1917', nline: '#2a2926', nink: '#f2f1ed', nink2: '#a9a7a1',
};

/** A light: glow (on night, and as a ground), mark (graphics on day, >= 3:1), text (on day, >= 4.5:1), wash (pale day tint). */
export type Light = { name: string; story: string; glow: string; mark: string; text: string; wash: string; nwash: string };
export const LIGHTS: Record<string, Light> = {
  honey: { name: 'Honey', story: 'Late-morning sun through oak shutters. The oak survives as the color of the light it lets through.',
    glow: '#f5a524', mark: '#c27400', text: '#8f5200', wash: '#fdf0d9', nwash: '#2a1f0e' },
  apricot: { name: 'Apricot', story: 'Low sun at the end of a long day. Today\'s clay, turned from earth into light.',
    glow: '#ff8a5c', mark: '#e35a2a', text: '#a93612', wash: '#ffeae0', nwash: '#2c1710' },
  lumen: { name: 'Lumen', story: 'Clear noon light on a white wall. The sharpest and most electric; used as a ground, never a line.',
    glow: '#ffd23f', mark: '#141311', text: '#141311', wash: '#fff5c7', nwash: '#2a2508' },
};

const n = (v: number) => +v.toFixed(2);

/**
 * Standing in the light: an upright, round at both ends, standing on a long floor of light.
 * figure = the upright (ink by day, white by night); light = the floor.
 * The figure carries one lit window ("every agent has a window"), in the floor's light.
 * small: the drawing for 16-24px, with a wider seam and heavier parts, and no window.
 */
export function stand(figure: string, light: string, o: { small?: boolean; window?: boolean } = {}) {
  const s = !!o.small;
  const x = s ? 14 : 18, w = s ? 26 : 20, top = s ? 8 : 8, base = s ? 92 : 92, fh = s ? 24 : 19, seam = s ? 7 : 3.5, x2 = s ? 90 : 90;
  const fy = base - fh, r = w / 2;
  const bot = fy - seam;
  const up = `M${x} ${n(bot - r)}V${top + r}a${r} ${r} 0 0 1 ${w} 0V${n(bot - r)}a${r} ${r} 0 0 1 ${-w} 0Z`;
  // The window: every agent has one, lit with the room's own light. The small drawing (<= 24px) leaves it out.
  const win = !s && o.window !== false ? `<rect fill="${light}" x="24" y="16" width="8" height="11" rx="1.2"/>` : '';
  return `<path fill="${figure}" d="${up}"/>${win}<rect fill="${light}" x="${x}" y="${fy}" width="${x2 - x}" height="${fh}"/>`;
}

export const svg = (inner: string, px?: number, vb = '0 0 100 100') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}"${px ? ` width="${px}" height="${px}"` : ''}>${inner}</svg>`;

/** App icon / favicon tile. */
export function tile(bg: string, inner: string, o: { r?: number; scale?: number; dx?: number; dy?: number } = {}) {
  const s = o.scale ?? 0.74, off = (100 - 100 * s) / 2;
  return `<rect width="100" height="100" rx="${o.r ?? 22}" fill="${bg}"/><g transform="translate(${n(off + (o.dx ?? 0))} ${n(off + (o.dy ?? 0))}) scale(${s})">${inner}</g>`;
}

const lum = (h: string) => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
export const contrast = (a: string, b: string) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };

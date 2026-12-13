// Generative studies for round 3. Each returns SVG markup. Seeded, so every drawing is repeatable.
export function rng(seed: number) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const f = (v: number) => +v.toFixed(2);

// smooth 1D noise
function noise1(r: () => number, n = 16) {
  const k = Array.from({ length: n + 1 }, r);
  return (x: number) => { const t = Math.max(0, Math.min(0.9999, x)) * n, i = Math.floor(t), u = t - i, s = u * u * (3 - 2 * u); return k[i] * (1 - s) + k[i + 1] * s; };
}

export type Pal = { bg: string; inks: string[]; weights?: number[] };
const pick = (r: () => number, p: Pal) => {
  const w = p.weights ?? p.inks.map(() => 1), tot = w.reduce((a, b) => a + b, 0);
  let x = r() * tot; for (let i = 0; i < w.length; i++) { x -= w[i]; if (x <= 0) return p.inks[i]; } return p.inks[0];
};

/** A: Assembly. Many hairlines standing side by side; their heights make one long, low form. */
export function assembly(seed: number, p: Pal, o: { n?: number; W?: number; H?: number } = {}) {
  const r = rng(seed), W = o.W ?? 1000, H = o.H ?? 600, n = o.n ?? 220, nz = noise1(r, 7), nz2 = noise1(r, 30);
  const base = H * 0.72, x0 = W * 0.1, x1 = W * 0.9;
  let out = `<rect width="${W}" height="${H}" fill="${p.bg}"/>`;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1), x = x0 + (x1 - x0) * t;
    const env = Math.pow(Math.sin(Math.PI * Math.pow(t, 0.8)), 0.7);
    const h = H * 0.5 * env * (0.55 + 0.45 * nz(t)) * (0.8 + 0.4 * nz2(t));
    const top = base - h, bot = base + h * 0.12 * nz2(1 - t);
    out += `<line x1="${f(x)}" y1="${f(top)}" x2="${f(x)}" y2="${f(bot)}" stroke="${pick(r, p)}" stroke-width="${f(1 + r() * 1.6)}" stroke-linecap="round" opacity="${f(0.55 + r() * 0.45)}"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">${out}</svg>`;
}

/** B: Threads. Long lines cross the field, gather into one bundle, and open again. */
export function threads(seed: number, p: Pal, o: { n?: number; W?: number; H?: number } = {}) {
  const r = rng(seed), W = o.W ?? 1000, H = o.H ?? 600, n = o.n ?? 90;
  const cx = W * (0.42 + r() * 0.16), cy = H * 0.5;
  let out = `<rect width="${W}" height="${H}" fill="${p.bg}"/>`;
  for (let i = 0; i < n; i++) {
    const yl = H * (0.08 + 0.84 * r()), yr = H * (0.08 + 0.84 * r()), yc = cy + (r() - 0.5) * H * 0.05;
    const d = `M${f(-20)} ${f(yl)}C${f(cx * 0.55)} ${f(yl)} ${f(cx * 0.8)} ${f(yc)} ${f(cx)} ${f(yc)}S${f(cx + (W - cx) * 0.45)} ${f(yr)} ${f(W + 20)} ${f(yr)}`;
    out += `<path d="${d}" fill="none" stroke="${pick(r, p)}" stroke-width="${f(0.6 + r() * 1.4)}" opacity="${f(0.35 + r() * 0.6)}"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">${out}</svg>`;
}

/** C: Long light. One long stroke laid down from thousands of short dabs, like a brush dragged the length of a room. */
export function longLight(seed: number, p: Pal, o: { n?: number; W?: number; H?: number } = {}) {
  const r = rng(seed), W = o.W ?? 1000, H = o.H ?? 600, n = o.n ?? 2600, ny = noise1(r, 5), nw = noise1(r, 9);
  let out = `<rect width="${W}" height="${H}" fill="${p.bg}"/>`;
  for (let i = 0; i < n; i++) {
    const t = r(), x = W * (0.08 + 0.84 * t);
    const width = H * 0.2 * (0.35 + 0.65 * Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.15)), 0.5)) * (0.6 + 0.6 * nw(t));
    const y = H * (0.5 + (ny(t) - 0.5) * 0.25) + (r() - 0.5) * width;
    const len = 6 + r() * 26, a = (r() - 0.5) * 0.18;
    out += `<line x1="${f(x)}" y1="${f(y)}" x2="${f(x + len * Math.cos(a))}" y2="${f(y + len * Math.sin(a))}" stroke="${pick(r, p)}" stroke-width="${f(0.8 + r() * 2.4)}" stroke-linecap="round" opacity="${f(0.25 + r() * 0.6)}"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">${out}</svg>`;
}

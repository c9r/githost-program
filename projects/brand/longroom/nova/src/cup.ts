// The cup: light falling into a ring reflects off its inner wall, and the
// reflected rays gather into a bright curve with a cusp (a nephroid, the
// caustic you see in a cup of coffee). No ray contains the curve; it appears
// where they agree. Pure geometry; used by the boards in the browser and in
// Node for vector output. No imports.

export type Seg = [number, number, number, number, number]; // x0,y0,x1,y1, weight

// Rays travel along direction `ang`; the ring is the unit circle.
// Each ray is followed through `bounces` reflections.
export function cupRays(n: number, ang = 0, bounces = 1, spread = 0): Seg[] {
  const out: Seg[] = [];
  const dx0 = Math.cos(ang), dy0 = Math.sin(ang);
  for (let i = 0; i < n; i++) {
    const s = -1 + (2 * (i + .5)) / n; // offset across the beam
    let dx = dx0, dy = dy0;
    if (spread) { const a = ang + (Math.sin(i * 12.9898) * .5) * spread; dx = Math.cos(a); dy = Math.sin(a); }
    // the ray: start far behind, offset perpendicular
    let px = -dy * s - dx * 2, py = dx * s - dy * 2;
    // first hit with the circle (the far wall: larger root)
    let b = px * dx + py * dy, c = px * px + py * py - 1, disc = b * b - c;
    if (disc < 0) continue;
    let t = -b + Math.sqrt(disc);
    let hx = px + dx * t, hy = py + dy * t;
    // incoming light, drawn up to the wall, weighted low (it's the plain light)
    out.push([px + dx * (-b - Math.sqrt(disc)), py + dy * (-b - Math.sqrt(disc)), hx, hy, 0]);
    for (let k = 0; k < bounces; k++) {
      const d = dx * hx + dy * hy; // n = (hx,hy)
      dx -= 2 * d * hx; dy -= 2 * d * hy;
      b = hx * dx + hy * dy; c = hx * hx + hy * hy - 1; disc = b * b - c;
      t = -b + Math.sqrt(Math.max(disc, 0));
      const nx = hx + dx * t, ny = hy + dy * t;
      out.push([hx, hy, nx, ny, 1 / (k + 1)]);
      hx = nx; hy = ny;
    }
  }
  return out;
}

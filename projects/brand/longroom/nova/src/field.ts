// The field: hands of rings pressing into each other, then breathed on.
// Each hand is a contributor; each pair of drops (ink, then clear water) is
// one change. A hand's rings are its history; where hands meet they press
// into each other and both give way. Nothing is ever painted over.
import { Surface, rng } from './marble.ts';

export type Hand = { x: number; y: number; R: number; ink: string; start?: number; drift?: [number, number] };
export type Breath = (s: Surface, r: () => number) => void;

export function field(seed: string, hands: Hand[], rounds: number, bg: string, breath: Breath, o: { seg?: number; thin?: [number, number]; skip?: number } = {}) {
  const r = rng(seed), s = new Surface(o.seg ?? 1.6);
  const [t0, t1] = o.thin ?? [.5, 1.05];
  for (let k = 0; k < rounds; k++) for (const [hi, h] of hands.entries()) {
    if (k < (h.start ?? 0) || r() < (o.skip ?? 0)) continue;
    const n = rounds - (h.start ?? 0);
    const d = h.R / Math.sqrt(n * (1 + ((t0 + t1) / 2) ** 2) * (1 - (o.skip ?? 0)));
    // a hand may wander as it writes: its rings grow eccentric, like a tree leaning
    const m = k - (h.start ?? 0), x = h.x + (h.drift?.[0] ?? 0) * m, y = h.y + (h.drift?.[1] ?? 0) * m;
    s.drop(x + (r() - .5) * d * .15, y + (r() - .5) * d * .15, d * (t0 + r() * (t1 - t0)), h.ink, 'h' + hi);
    s.drop(x, y, d, bg, 'h' + hi);
  }
  breath(s, r);
  s.prune(0.02);
  return s;
}

export const C = {
  night: '#0c0d12',
  bone: '#ece6d9',
  vermilion: '#ff5b2e',
  paper: '#f3eee4',
  ink: '#121318',
  dusk: '#8b8a93',
};

// The otter, drawn as one animal: a single silhouette with gesture, a face with expression, fur in the outline.
// Floating on its back in a shallow U: head raised at the left and turned down to the stone on its chest,
// hind feet up at the right, the flat tail resting on the water. viewBox 0 0 120 100.

export type O2Cols = { coat: string; far: string; face: string; dark: string; stone: string; shine?: string };
export const O2: O2Cols = { coat: '#5b4234', far: '#3e2c23', face: '#efe4d3', dark: '#1d1512', stone: '#ef6a3c', shine: '#fff6ea' };

export const SIL = [
  'M27,19.5',
  'C35,18.6 41.5,23 44.5,29', // brow
  'C46.5,32 49.5,34 51,37.6', // muzzle top to the nose
  'C51.6,41.5 47.5,44.8 42.6,45.6', // under the muzzle to the chin
  'C40.4,47.6 41,51.5 44,54', // throat
  'C51,58.5 62,61 73.5,60', // chest and belly, a shallow U
  'C79.5,59.6 84,58 87,55.6', // to the hip
  'C88,50.5 89.2,45.5 91.4,41', // ankle
  'C92.6,38.2 95.4,37.4 96.4,39.4 C97.4,36.4 100.4,36.2 100.9,39.2 C103.4,38.4 105.4,41 103.4,43.8', // webbed toes
  'C99.4,48.2 95.8,53 93.6,57.6', // sole
  'C98.6,57.2 102.4,56.4 105.6,56.4 C109.8,56.6 110.6,63.2 106.6,64', // tail: short, thick, flat
  'C102.6,64.8 98.6,65.4 94.4,65.6', // under the tail
  'C88.4,74.2 72.4,82.4 56,82.4', // the back, in the water
  'C38.4,82.4 23.8,74.4 18,60.4', // up to the shoulders
  'C16.2,56.4 15.6,53.4 14.4,50.2 C13.2,47.8 13.8,45.6 12.9,43.4', // nape, a notch of fur
  'C10.8,35.6 14,23.6 27,19.5 Z',
].join(' ');
export const FAR_FOOT = 'M82,56 C82.6,50.4 84.6,45.6 87.6,42 C89,40.2 91.4,40 92.2,41.8 C93.8,39.8 96.8,40.4 96.6,43.2 C98.6,43.4 99.2,46 97.2,47.8 C93.8,51 90.4,54 88.6,57.6 Z';
// the pale face: brow, muzzle and cheeks; the back edge is ragged like fur, then clipped to the head
export const FACE = 'M22,21 C30,16.5 42,19 46,28 C49,31 53,34 53,39 C53,45 46,48 41,47.5 C37,48.5 33,47.6 30.5,45.2 C28,46 26.4,44 24.6,43.4 C25.4,41.4 23.4,39.8 24,37.8 C22,36.4 23.6,34 22.4,32.2 C20.4,30.6 22.4,28 20.8,26.2 C19.8,24.4 20.4,22.4 22,21 Z';
export const EAR = 'M16.6,25.4 C16.8,22.2 20.4,21.2 21.8,23.6 C22.6,25.2 21.4,27 19.6,27.2 C17.8,27.4 16.6,26.8 16.6,25.4 Z';
export const NOSE = 'M46.8,35.8 C47.6,33.6 50.4,33.2 52,34.6 C53.4,35.8 53,38 51.2,39.2 C49.6,40.2 47.4,39.8 46.8,38.4 C46.5,37.6 46.5,36.6 46.8,35.8 Z';

export type Pose = { eye?: 'open' | 'closed'; stone?: boolean; id?: string; reach?: [number, number]; reachL?: [number, number]; paint?: string };
export function otter2(c: O2Cols = O2, p: Pose = {}) {
  const id = p.id ?? 'o' + Math.random().toString(36).slice(2, 7);
  // the eye looks down toward the stone
  const eye = p.eye === 'closed'
    ? `<path d="M33.6,29.4 C35.2,31.8 38.4,32 40,29.6" fill="none" stroke="${c.dark}" stroke-width="1.4" stroke-linecap="round"/>`
    : `<ellipse cx="37" cy="29.8" rx="2.3" ry="2.6" transform="rotate(-20 37 29.8)" fill="${c.dark}"/><circle cx="37.9" cy="28.8" r=".75" fill="${c.shine ?? '#fff'}"/>`;
  const mouth = `<path d="M44.6,42.6 C46.4,43.4 48.6,42.6 49.4,40.8" fill="none" stroke="${c.dark}" stroke-width=".9" stroke-linecap="round" opacity=".7"/>`;
  const whisk = `<g fill="${c.dark}" opacity=".32"><circle cx="44.2" cy="38.6" r=".5"/><circle cx="45.6" cy="40.4" r=".5"/><circle cx="43" cy="40.6" r=".5"/></g>`;
  // the stone rests on the chest; short forearms rise from the chest and the mittens close over its sides
  // arms carry a thin edge in the far tone, so a paw reads against the body it crosses
  const arm = (x0: number, y0: number, x1: number, y1: number) => {
    const d = `M${x0},${y0} Q${(x0 + x1) / 2 - 1},${(y0 + y1) / 2} ${x1},${y1}`;
    return `<path d="${d}" fill="none" stroke="${c.far}" stroke-width="5.6" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c.coat}" stroke-width="4.4" stroke-linecap="round"/>`;
  };
  const mitt = (x: number, y: number, r: number) => `<ellipse cx="${x}" cy="${y}" rx="2.7" ry="3.5" transform="rotate(${r} ${x} ${y})" fill="${c.coat}" stroke="${c.far}" stroke-width="0.6" paint-order="stroke"/>`;
  const stone = p.stone === false ? '' :
    `<path d="M51.6,53.4 C51.4,48.2 55.8,44.6 61.4,44.8 C67,45 70.4,48.6 69.8,53.2 C69.2,57.4 64.8,59.8 59.8,59.6 C55.2,59.4 51.8,57.2 51.6,53.4 Z" fill="${c.stone}"/>`;
  const arms = (p.reachL ? arm(48.6, 57.6, p.reachL[0], p.reachL[1]) + mitt(p.reachL[0] + 0.8, p.reachL[1] + 0.6, 70) : arm(48.6, 57.6, 52.4, 51) + mitt(53.4, 49.4, 35)) + (p.reach ? '' : arm(72.4, 59.4, 69.2, 51.4) + mitt(68.2, 49.8, -30));
  // one paw reaching out to hold another's
  const reach = p.reach ? arm(72.4, 59.4, p.reach[0], p.reach[1]) + mitt(p.reach[0] + 0.6, p.reach[1] - 0.8, -50) : '';
  return `<defs><clipPath id="${id}h"><path d="${SIL}"/></clipPath></defs>` +
    `<path d="${FAR_FOOT}" fill="${c.far}"/><path d="${EAR}" fill="${c.far}"/>` +
    `<path d="${SIL}" fill="${c.coat}"/>${p.paint ?? ''}` +
    `<path d="${FACE}" fill="${c.face}" clip-path="url(#${id}h)"/>` +
    `<path d="${NOSE}" fill="${c.dark}"/>${mouth}${whisk}${eye}${stone}${arms}${reach}`;
}

// Two otters asleep, holding paws: the far one a little behind and above, in the far tones; the near one reaches to it.
// the coat chosen after the color study: deep sea, a blue-black with green in it, bone face, the apricot stone
export const DS: O2Cols = { coat: '#1f3b44', far: '#132830', face: '#e9eee9', dark: '#0b1619', stone: '#ff7a45', shine: '#fff' };
export const DS_FAR: O2Cols = { coat: '#2d4d57', far: '#1f3b44', face: '#c9d6d1', dark: '#0b1619', stone: '#ff7a45', shine: '#fff' };
export const O2_FAR: O2Cols = { coat: '#4a362b', far: '#33251e', face: '#d9ccb9', dark: '#1d1512', stone: '#8d9aa6', shine: '#fff' };
export function pair(near: O2Cols = O2, far: O2Cols = O2_FAR, id = 'pr', fx = 34, fy = -14, fs = 0.94, paint: [string, string] = ['', '']) {
  // they meet halfway: the near otter's right paw up, the far otter's left paw down
  const m: [number, number] = [76.5, 49.5];
  const local: [number, number] = [(m[0] + 1.6 - fx) / fs, (m[1] - 1.4 - fy) / fs];
  return `<g transform="translate(${fx} ${fy}) scale(${fs})">${otter2(far, { eye: 'closed', stone: false, id: id + 'f', reachL: local, paint: paint[1] })}</g>` +
    otter2(near, { eye: 'closed', id: id + 'n', reach: m, paint: paint[0] });
}

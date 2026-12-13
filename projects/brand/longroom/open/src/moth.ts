// The luna moth, drawn by hand as paths on a 200 × 240 grid (center x = 100).
// Only the right half is drawn; the left is its mirror.
//
// A real luna's eyespots hold a clear patch with no scales: a window in the
// wing. Here each eyespot is an arched window, ringed, and either lit or open
// (cut through to whatever is behind the moth).

export interface MothOpts {
  wing: string;        // forewing fill (a color or a gradient id as url(#…))
  wing2?: string;      // hindwing fill
  body: string;        // body and head
  antenna?: string;
  rim?: string;        // the leading edge of the forewing (plum on a real luna)
  ring?: string;       // ring around each window
  window?: string;     // window fill; omit to cut the window through
  vein?: string;
  veinW?: number;
  defs?: string;
  id?: string;
}

export const HALF = {
  fore: 'M105 77C119 61 147 45 176 36C184 34 187 40 183 49C175 66 163 84 151 100C133 101 118 98 105 92Z',
  rim: 'M105 77C119 61 147 45 176 36C181 35 184 36 185 39C160 45 131 59 106 83Z',
  hind: 'M105 94C128 95 151 104 157 123C161 139 149 151 139 161C129 172 125 200 144 238C120 221 110 192 108 163C106 139 105 113 105 94Z',
  // windows: an arch, and a ring around it
  foreRing: 'M134.5 69a8 8 0 0 1 16 0v9a8 8 0 0 1-16 0Z',
  foreWin: 'M138 69a4.5 4.5 0 0 1 9 0v9a4.5 4.5 0 0 1-9 0Z',
  hindRing: 'M125.5 120a7 7 0 0 1 14 0v7a7 7 0 0 1-14 0Z',
  hindWin: 'M128.5 120a4 4 0 0 1 8 0v7a4 4 0 0 1-8 0Z',
  // a feathered frond that sweeps out and curls back at the tip
  antenna: 'M102 62C102.5 52 106 41 113 31C116 27 119 24 122 22C123 27 121 33 118 39C113 48 108 56 104 63Z',
  antennaSpine: 'M103 62C105 50 111 36 122 22',
  veins: 'M106 84C127 72 152 55 180 42M106 88C126 86 146 85 160 86M107 97C126 101 142 111 152 129M108 105C116 132 124 172 142 232',
};

export function moth(o: MothOpts): string {
  const id = o.id ?? 'm';
  const vw = o.veinW ?? 1;
  const cut = !o.window;
  // when windows are cut, a mask removes them from the wings and the ring shows
  const mask = cut
    ? `<mask id="${id}w" maskUnits="userSpaceOnUse" x="0" y="0" width="200" height="240"><rect width="200" height="240" fill="#fff"/>
        <g fill="#000"><path d="${HALF.foreWin}"/><path d="${HALF.hindWin}"/><g transform="translate(200 0) scale(-1 1)"><path d="${HALF.foreWin}"/><path d="${HALF.hindWin}"/></g></g></mask>`
    : '';
  const half = `
    <path d="${HALF.hind}" fill="${o.wing2 ?? o.wing}"/>
    <path d="${HALF.fore}" fill="${o.wing}"/>
    ${o.rim ? `<path d="${HALF.rim}" fill="${o.rim}"/>` : ''}
    ${o.vein ? `<path d="${HALF.veins}" fill="none" stroke="${o.vein}" stroke-width="${vw}" stroke-linecap="round"/>` : ''}
    ${o.ring ? `<path d="${HALF.foreRing}" fill="${o.ring}"/><path d="${HALF.hindRing}" fill="${o.ring}"/>` : ''}
    ${!cut ? `<path d="${HALF.foreWin}" fill="${o.window}"/><path d="${HALF.hindWin}" fill="${o.window}"/>` : ''}
    <path d="${HALF.antenna}" fill="${o.antenna ?? o.body}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 240"><defs>${o.defs ?? ''}${mask}</defs>
  <g ${cut ? `mask="url(#${id}w)"` : ''}>
  <g>${half}</g>
  <g transform="translate(200 0) scale(-1 1)">${half}</g>
  <path d="M100 70C106 70 108.5 80 108.5 96C108.5 118 104 133 100 135C96 133 91.5 118 91.5 96C91.5 80 94 70 100 70Z" fill="${o.body}"/>
  <circle cx="100" cy="65.5" r="5.4" fill="${o.body}"/>
  </g>
</svg>`;
}

// The hero moth: the same drawing, painted. Each wing is filled with fine
// scale-lines that follow the wing outward, the leading edge is plum, and the
// windows are lit from behind with a soft bloom.
import { rng } from './marks.ts';

export interface RichOpts {
  id: string;
  wingA: string; wingB: string;   // wing gradient, body-side to tip
  line: string;                   // scale-line color
  rim: string; ring: string;
  glass: string; glow: string;    // the lit window, and its bloom
  body: string;
  seed?: number;
}

export function mothRich(o: RichOpts): string {
  const R = rng(o.seed ?? 4);
  const id = o.id;
  // scale lines radiating from the wing root, clipped to each wing
  const lines = (cx: number, cy: number, a0: number, a1: number, len: number, n: number) => {
    let d = '';
    for (let i = 0; i < n; i++) {
      const a = a0 + (a1 - a0) * (i / (n - 1)) + (R() - 0.5) * 0.01;
      const l = len * (0.7 + 0.3 * R());
      const bend = (R() - 0.5) * 6;
      const x1 = cx + Math.cos(a) * l, y1 = cy + Math.sin(a) * l;
      const mx = cx + Math.cos(a) * l * 0.5 - Math.sin(a) * bend, my = cy + Math.sin(a) * l * 0.5 + Math.cos(a) * bend;
      d += `M${cx.toFixed(1)} ${cy.toFixed(1)}Q${mx.toFixed(1)} ${my.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`;
    }
    return d;
  };
  const foreLines = lines(103, 86, -0.62, 0.22, 95, 70);
  const hindLines = lines(104, 92, -0.05, 1.45, 160, 80);
  const half = (m: string) => `
    <g clip-path="url(#${id}ch${m})"><path d="${HALF.hind}" fill="url(#${id}g)"/><path d="${hindLines}" stroke="${o.line}" stroke-width=".35" fill="none" opacity=".55"/></g>
    <g clip-path="url(#${id}cf${m})"><path d="${HALF.fore}" fill="url(#${id}g)"/><path d="${foreLines}" stroke="${o.line}" stroke-width=".35" fill="none" opacity=".55"/></g>
    <path d="${HALF.rim}" fill="${o.rim}"/>
    <path d="${HALF.foreRing}" fill="${o.ring}"/><path d="${HALF.hindRing}" fill="${o.ring}"/>
    <g filter="url(#${id}blur)"><path d="${HALF.foreWin}" fill="${o.glow}"/><path d="${HALF.hindWin}" fill="${o.glow}"/></g>
    <path d="${HALF.foreWin}" fill="${o.glass}"/><path d="${HALF.hindWin}" fill="${o.glass}"/>
    <path d="${HALF.antennaSpine}" stroke="${o.body}" stroke-width="1.1" fill="none" stroke-linecap="round"/>
    <path d="${barbs}" stroke="${o.body}" stroke-width=".55" fill="none" stroke-linecap="round"/>`;
  // feather barbs along the antenna spine: longest in the middle
  let barbs = '';
  {
    const P = (t: number): [number, number] => { // cubic from HALF.antennaSpine
      const p0 = [103, 62], p1 = [105, 50], p2 = [111, 36], p3 = [122, 22];
      const u = 1 - t;
      return [0, 1].map((k) => u ** 3 * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t ** 3 * p3[k]) as [number, number];
    };
    for (let i = 1; i < 26; i++) {
      const t = i / 26;
      const [x, y] = P(t), [x2, y2] = P(Math.min(1, t + 0.01));
      let tx = x2 - x, ty = y2 - y; const l = Math.hypot(tx, ty); tx /= l; ty /= l;
      const len = 5.5 * Math.sin(Math.PI * Math.min(1, t * 1.05)) ** 0.8 + 0.6;
      for (const side of [1, -1]) {
        const nx = -ty * side, ny = tx * side;
        barbs += `M${x.toFixed(2)} ${y.toFixed(2)}l${((nx * 0.8 + tx * 0.6) * len).toFixed(2)} ${((ny * 0.8 + ty * 0.6) * len).toFixed(2)}`;
      }
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 240"><defs>
    <radialGradient id="${id}g" cx="100" cy="95" r="120" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${o.wingA}"/><stop offset="1" stop-color="${o.wingB}"/></radialGradient>
    <clipPath id="${id}cfR"><path d="${HALF.fore}"/></clipPath><clipPath id="${id}chR"><path d="${HALF.hind}"/></clipPath>
    <clipPath id="${id}cfL"><path d="${HALF.fore}"/></clipPath><clipPath id="${id}chL"><path d="${HALF.hind}"/></clipPath>
    <filter id="${id}blur" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="3.2"/></filter>
    <radialGradient id="${id}fur" cx=".5" cy=".35" r=".7"><stop offset="0" stop-color="${o.body}"/><stop offset="1" stop-color="${o.body}" stop-opacity=".85"/></radialGradient>
  </defs>
  <g>${half('R')}</g>
  <g transform="translate(200 0) scale(-1 1)">${half('L')}</g>
  <path d="M100 70C106 70 108.5 80 108.5 96C108.5 118 104 133 100 135C96 133 91.5 118 91.5 96C91.5 80 94 70 100 70Z" fill="url(#${id}fur)"/>
  <circle cx="100" cy="65.5" r="5.4" fill="${o.body}"/>
</svg>`;
}

// The small drawing, for 32px and under: the same moth with the tails
// shortened, the windows opened up and the antennae thickened, so the four
// windows still read as four at 16px.
export const SMALL = {
  fore: 'M52 34C62 24 80 16 96 14C99 20 93 34 84 46C72 48 60 46 52 44Z',
  hind: 'M52 46C66 47 80 52 82 62C84 72 74 76 70 82C66 88 66 94 70 100C60 96 55 86 53 76C52 66 52 54 52 46Z',
  foreWin: 'M71 31a5.5 5.5 0 0 1 11 0v5a5.5 5.5 0 0 1-11 0Z',
  hindWin: 'M63 60a4.5 4.5 0 0 1 9 0v4a4.5 4.5 0 0 1-9 0Z',
  antenna: 'M51 32C51 25 54 18 59 12C61 10 63 9 65 9C65 13 63 18 60 22C57 26 55 29 53.5 33Z',
};

export function mothSmall(o: { wing: string; body?: string; bg?: string; tileR?: number }): string {
  const half = `<path d="${SMALL.hind}"/><path d="${SMALL.fore}"/><path d="${SMALL.antenna}"/>`;
  const wins = `<path d="${SMALL.foreWin}"/><path d="${SMALL.hindWin}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 104 104">
  ${o.bg ? `<rect width="104" height="104" rx="${o.tileR ?? 24}" fill="${o.bg}"/>` : ''}
  <defs><mask id="smw"><rect width="104" height="104" fill="#fff"/><g fill="#000">${wins}<g transform="translate(104 0) scale(-1 1)">${wins}</g></g></mask></defs>
  <g fill="${o.wing}" mask="url(#smw)">${half}<g transform="translate(104 0) scale(-1 1)">${half}</g>
  <path d="M52 34C56 34 57 40 57 48C57 60 55 68 52 69C49 68 47 60 47 48C47 40 48 34 52 34Z"/></g>
</svg>`;
}

// The lettered word: skeletons for l o n g r o o m, in units (x-height 100, baseline 0, y down).
// Each letter is a skeleton the pen follows; the word is laid out by hand, not by a font's metrics.
export type Skel = { d: string; adv: number };
const T = (d: string, dx: number) => d.replace(/(-?\d*\.?\d+),(-?\d*\.?\d+)/g, (_m, a, b) => `${(+a + dx).toFixed(2)},${b}`);

export const L: Record<string, Skel> = {
  l: { d: 'M0,-176 L0,-16 C0,-5 5,1 15,1', adv: 16 },
  o: { d: 'M48,-101 C20,-101 2,-79 2,-50 C2,-21 20,1 48,1 C76,1 94,-21 94,-50 C94,-79 76,-101 48,-101', adv: 96 },
  n: { d: 'M0,-100 L0,0 M0,-68 C9,-91 25,-101 45,-101 C69,-101 83,-87 83,-61 L83,0', adv: 83 },
  r: { d: 'M0,-100 L0,0 M0,-64 C8,-89 24,-101 44,-101 C51,-101 57,-99 62,-95', adv: 56 },
  m: { d: 'M0,-100 L0,0 M0,-68 C6,-91 18,-101 34,-101 C52,-101 62,-90 62,-64 L62,0 M62,-68 C68,-91 80,-101 96,-101 C114,-101 124,-90 124,-64 L124,0', adv: 124 },
};
/** the g, three ways. reach: where its tail ends, measured from the g's origin. */
export function g(reach: number, o: { kind?: 'loop' | 'hook' | 'open'; depth?: number; lift?: number } = {}): Skel {
  const R = reach, dep = o.depth ?? 54, lift = o.lift ?? 12, kind = o.kind ?? 'loop';
  const bowl = 'M38,-101 C15,-101 2,-87 2,-66 C2,-45 15,-31 38,-31 C61,-31 74,-45 74,-66 C74,-87 61,-101 38,-101';
  const ear = 'M64,-94 C71,-104 80,-108 92,-105';
  let tail = '';
  if (kind === 'loop') // single-story stem that drops, loops left, and swings back right under the word
    tail = `M74,-100 L74,6 C74,${dep - 10} 56,${dep} 34,${dep} C10,${dep} -6,${dep - 14} 0,${dep - 26} C8,${dep - 40} 40,${dep - 40} 90,${dep - 30} C${R * 0.5},${dep - 20} ${R * 0.8},${dep - 18} ${R},${dep - 30 - lift}`;
  else if (kind === 'hook') // single-story, descender hooks left, then the hook's end turns and runs right
    tail = `M74,-100 L74,10 C74,${dep - 8} 58,${dep} 36,${dep} C${R * 0.3},${dep} ${R * 0.7},${dep - 4} ${R},${dep - 20 - lift}`;
  else // two-story: link, then an open lower bowl that runs right
    tail = `M30,-32 C12,-28 6,-16 14,-8 C22,0 40,-2 56,0 C80,2 88,14 84,26 C78,${dep - 4} 54,${dep} 30,${dep} C8,${dep} -6,${dep - 10} -4,${dep - 22} M30,${dep} C${R * 0.4},${dep + 2} ${R * 0.75},${dep - 2} ${R},${dep - 18 - lift}`;
  return { d: [bowl, kind === 'open' ? ear : '', tail].join(' '), adv: kind === 'open' ? 76 : 74 };
}
export function layout(word: string, gaps: number[], gReach: (gx: number, xs: number[]) => number, gOpts = {}) {
  let x = 0;
  const xs: number[] = [];
  const parts: string[] = [];
  const chars = [...word];
  chars.forEach((ch, i) => { xs.push(x); x += (ch === 'g' ? 76 : L[ch].adv) + (gaps[i] ?? 28); });
  chars.forEach((ch, i) => {
    const sk = ch === 'g' ? g(gReach(xs[i], xs), gOpts) : L[ch];
    parts.push(T(sk.d, xs[i]));
  });
  const last = chars.length - 1;
  return { d: parts.join(' '), width: xs[last] + (chars[last] === 'g' ? 76 : L[chars[last]].adv), xs };
}

// Wide first sheet for the Longroom letter route: many rough directions, one page.
// usage: node src/sheet1.ts   (needs $TMPDIR/tools with playwright-core, opentype.js and the fontsource packages; see tools/README.md)
// Writes boards/S1-wide.webp next to this folder. Fonts and the HTML stay in $TMPDIR; no machine path is committed.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';

const TOOLS = path.join(process.env.TMPDIR ?? '/tmp', 'tools');
const req = createRequire(path.join(TOOLS, 'x.js'));
const opentype = req('opentype.js');
const NM = path.join(TOOLS, 'node_modules');
const HERE = path.dirname(new URL(import.meta.url).pathname);
const OUT = path.join(HERE, '..', 'boards');

const font = (p: string) => opentype.parse(fs.readFileSync(path.join(NM, p)));
const HG = {
  400: font('@fontsource/host-grotesk/files/host-grotesk-latin-400-normal.woff'),
  600: font('@fontsource/host-grotesk/files/host-grotesk-latin-600-normal.woff'),
  800: font('@fontsource/host-grotesk/files/host-grotesk-latin-800-normal.woff'),
};

// ---------- set type as outlines (Host Grotesk) ----------
function setText(f: any, s: string, size: number, x = 0, y = 0, track = 0) {
  let d = '';
  let cx = x;
  const xs: number[] = [];
  for (const ch of s) {
    xs.push(cx);
    const g = f.charToGlyph(ch);
    d += g.getPath(cx, y, size).toPathData(2);
    cx += (g.advanceWidth / f.unitsPerEm) * size + track;
  }
  return { d, w: cx - x - track, xs, end: cx - track };
}

// ---------- a monoline drawing alphabet (centerline geometry; x-height 100, ascender 150) ----------
type G = { d: string; w: number };
const mono: Record<string, (x: number) => G> = {
  l: (x) => ({ d: `M${x},0V-150`, w: 0 }),
  L: (x) => ({ d: `M${x},0V-150`, w: 0 }),
  o: (x) => ({ d: `M${x},-50a50,50 0 1,0 100,0a50,50 0 1,0 -100,0`, w: 100 }),
  n: (x) => ({ d: `M${x},0V-100M${x},-50A50,50 0 0 1 ${x + 100},-50V0`, w: 100 }),
  r: (x) => ({ d: `M${x},0V-100M${x},-50A50,50 0 0 1 ${x + 50},-100H${x + 58}`, w: 50 }),
  m: (x) => ({ d: `M${x},0V-100M${x},-60A40,40 0 0 1 ${x + 80},-60V0M${x + 80},-60A40,40 0 0 1 ${x + 160},-60V0`, w: 160 }),
  g: (x) => ({ d: `M${x},-50a50,50 0 1,0 100,0a50,50 0 1,0 -100,0M${x + 100},-100V5A50,50 0 0 1 ${x + 6},30`, w: 100 }),
};
// alternates, keyed by name
const alt: Record<string, (x: number) => G> = {
  stadium: (x) => {
    const W = 100 + GAP + 100;
    return { d: `M${x + 50},-100H${x + W - 50}A50,50 0 0 1 ${x + W - 50},0H${x + 50}A50,50 0 0 1 ${x + 50},-100Z`, w: W };
  },
  arch: (x) => ({ d: `M${x},0V-50A50,50 0 0 1 ${x + 100},-50V0Z`, w: 100 }),
  m3: (x) => ({
    d: `M${x},0V-100` + [0, 1, 2, 3].map((i) => `M${x + i * 64},-68A32,32 0 0 1 ${x + (i + 1) * 64},-68V0`).join(''),
    w: 256,
  }),
  mtail: (x) => ({ d: `M${x},0V-100M${x},-60A40,40 0 0 1 ${x + 80},-60V0M${x + 80},-60A40,40 0 0 1 ${x + 160},-60V-30A30,30 0 0 0 ${x + 190},0H${x + 520}`, w: 520 }),
};
let GAP = 34;
function monoWord(spec: string[], gap = 34) {
  GAP = gap;
  let x = 0, d = '';
  const at: number[] = [];
  for (const k of spec) {
    const g = (alt[k] ?? mono[k])(x);
    at.push(x);
    d += g.d;
    x += g.w + gap;
  }
  return { d, w: x - gap, at };
}
const svg = (vb: string, body: string, h: number, extra = '') =>
  `<svg viewBox="${vb}" style="height:${h}px;width:auto;display:block;overflow:visible" ${extra} xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
const strokePath = (d: string, c: string, sw: number, cap = 'butt') =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linecap="${cap}" stroke-linejoin="round"/>`;

// ---------- palettes ----------
const P = {
  paper: '#f4f1ea', ink: '#1b1916', clay: '#c2492f', oak: '#9b6a3c', oakDeep: '#6e4a2a', green: '#2c4a3d',
  lamp: '#e9b04f', navy: '#1e2942', brass: '#b0894a', stoneG: '#8f8a80', blueInk: '#23314b', sand: '#e7dfcf',
};

type Dir = {
  id: string; name: string; idea: string; doubt: string;
  pal: [string, string][];
  ink: string; paper: string; accent: string; night: string; nightInk: string; nightAccent: string;
  word: (fg: string, ac: string, h: number) => string;
  mark: ((fg: string, ac: string, h: number, small?: boolean) => string) | null;
  fav: (h: number, dark: boolean) => string;
};

// helpers for a mark tile used at favicon sizes
const tile = (bg: string, inner: string, h: number, r = 0.22) =>
  `<div style="width:${h}px;height:${h}px;background:${bg};border-radius:${Math.round(h * r)}px;display:grid;place-items:center;overflow:hidden">${inner}</div>`;

// ---------- the directions ----------
const dirs: Dir[] = [];

// A. Long o
{
  const w = monoWord(['l', 'o', 'n', 'g', 'r', 'stadium', 'm']);
  dirs.push({
    id: 'A', name: 'The long o',
    idea: 'The double o of “room” drawn as one long o. Three o’s become an o and a long o: the name says itself. The long o alone is the mark.',
    doubt: 'Could read “longrom”. The stadium is close to a pill or a capsule.',
    pal: [['paper', P.paper], ['ink', P.ink], ['oak', P.oak]],
    ink: P.ink, paper: P.paper, accent: P.oak, night: P.ink, nightInk: '#efe9df', nightAccent: '#c58f5b',
    word: (fg, ac, h) => svg(`-20 -175 ${w.w + 40} 245`, strokePath(w.d, fg, 22), h),
    mark: (fg, ac, h) => svg('-20 -120 268 140', strokePath(alt.stadium(0).d, ac, 30), h),
    fav: (h, dark) => tile(dark ? '#2a2520' : P.oak, svg('-30 -130 288 160', strokePath(alt.stadium(0).d, dark ? '#c58f5b' : P.paper, 44), h * 0.42), h),
  });
}
// B. The floor (the L's foot runs under the word)
{
  const w = monoWord(['L', 'o', 'n', 'g', 'r', 'o', 'o', 'm'], 32);
  const shift = 40; // the rest of the word sits clear of the L
  const rest = monoWord(['o', 'n', 'g', 'r', 'o', 'o', 'm'], 32);
  const end = shift + rest.w + 30;
  const d = `M0,-150V80H${end}` + `<g/>`;
  dirs.push({
    id: 'B', name: 'The floor',
    idea: 'The L’s foot runs the length of the word: one long floor under the whole name, everything else standing on it. The mark is that L, its arm three times its height.',
    doubt: 'Underlines look like links. The L alone is close to a corner bracket.',
    pal: [['paper', P.paper], ['ink', P.ink], ['library green', P.green]],
    ink: P.ink, paper: P.paper, accent: P.green, night: '#13201b', nightInk: '#e8efe9', nightAccent: '#7fb39a',
    word: (fg, ac, h) => svg(`-20 -175 ${end + 40} 280`, strokePath(`M0,-150V80H${end}`, ac, 22) + `<g transform="translate(${shift},0)">${strokePath(rest.d, fg, 22)}</g>`, h),
    mark: (fg, ac, h) => svg('-20 -170 330 280', strokePath('M0,-150V80H300', ac, 44), h),
    fav: (h, dark) => tile(dark ? '#13201b' : P.green, svg('-30 -175 340 290', strokePath('M0,-150V80H300', dark ? '#7fb39a' : P.paper, 64), h * 0.62), h),
  });
  void d; void w;
}
// C. Extended
dirs.push({
  id: 'C', name: 'The hall (extended)',
  idea: 'No mark: the word is set very wide and open, so the name itself is long and roomy. Archivo at its widest, tracked out. The identity is width and air.',
  doubt: 'Width is a type choice, not a form anyone owns. Weak at 16px.',
  pal: [['sand', P.sand], ['oak deep', P.oakDeep], ['ink', P.ink]],
  ink: P.oakDeep, paper: P.sand, accent: P.oakDeep, night: '#211a14', nightInk: '#efe3d0', nightAccent: '#d0a878',
  word: (fg, _ac, h) => `<div style="font-family:Archivo;font-variation-settings:'wdth' 125;font-weight:500;font-size:${h * 1.05}px;letter-spacing:.14em;color:${fg};line-height:1">longroom</div>`,
  mark: null,
  fav: (h, dark) => tile(dark ? '#211a14' : P.oakDeep, `<div style="font-family:Archivo;font-variation-settings:'wdth' 125;font-weight:700;font-size:${h * 0.62}px;color:${dark ? '#efe3d0' : P.sand};line-height:1;letter-spacing:.04em">lr</div>`, h),
});
// D. Arcade m
{
  const w = monoWord(['l', 'o', 'n', 'g', 'r', 'o', 'o', 'm3']);
  dirs.push({
    id: 'D', name: 'The arcade',
    idea: 'The m keeps going: its arches repeat into a run of bays, as a long room’s vaults do. The mark is the many-arched m, a letter that is also a hall.',
    doubt: 'Reads “longroommm”. Closest of all to a picture of a building.',
    pal: [['paper', P.paper], ['stone', P.stoneG], ['clay', P.clay]],
    ink: P.ink, paper: P.paper, accent: P.clay, night: P.ink, nightInk: '#ece8e1', nightAccent: '#d0573c',
    word: (fg, ac, h) => svg(`-20 -175 ${w.w + 40} 245`, strokePath(w.d.split('M' + w.at[7] + ',0V-100')[0], fg, 20) + strokePath(alt.m3(w.at[7]).d, ac, 20), h),
    mark: (fg, ac, h) => svg('-20 -120 296 140', strokePath(alt.m3(0).d, ac, 26), h),
    fav: (h, dark) => tile(dark ? '#2a2724' : P.clay, svg('-25 -125 306 150', strokePath(alt.m3(0).d, dark ? '#d0573c' : P.paper, 40), h * 0.5), h),
  });
}
// E. Lit window
{
  const w = monoWord(['l', 'arch', 'n', 'g', 'r', 'arch', 'arch', 'm']);
  const lit = alt.arch(w.at[6]).d;
  dirs.push({
    id: 'E', name: 'The lit window',
    idea: 'Every o is drawn as a round-topped window. One is lit. The owner’s idea, that each agent has a window into the room, said by the letters themselves.',
    doubt: 'Round 1’s doorway was rejected; this is its cousin. Arch-o’s slow the read.',
    pal: [['paper', P.paper], ['ink', P.ink], ['lamplight', P.lamp]],
    ink: P.ink, paper: P.paper, accent: P.lamp, night: '#15130f', nightInk: '#ece6da', nightAccent: P.lamp,
    word: (fg, ac, h) => svg(`-20 -175 ${w.w + 40} 245`, `<path d="${lit}" fill="${ac}"/>` + strokePath(w.d, fg, 20), h),
    mark: (fg, ac, h) => svg('-20 -125 140 145', `<path d="${alt.arch(0).d}" fill="${ac}"/>` + strokePath(alt.arch(0).d, fg, 24), h),
    fav: (h, dark) => tile(dark ? '#15130f' : P.ink, svg('-25 -130 150 155', `<path d="${alt.arch(0).d}" fill="${P.lamp}"/>` + strokePath(alt.arch(0).d, dark ? '#ece6da' : P.paper, 30), h * 0.66), h),
  });
}
// F. LR ligature
{
  const lr = 'M0,-150V0H170M0,-150H52A38,38 0 0 1 52,-74H0M52,-74L104,0';
  const word = setText(HG[600], 'LongRoom', 100);
  dirs.push({
    id: 'F', name: 'LR, one stem',
    idea: 'Written LongRoom. The L and the R share one stem: the R’s leg lands on the L’s foot. A monogram with a structure of its own, for the tile and the seal.',
    doubt: 'Monograms are common and quiet. Inner capitals read corporate.',
    pal: [['paper', P.paper], ['navy', P.navy], ['brass', P.brass]],
    ink: P.navy, paper: P.paper, accent: P.brass, night: '#141b2c', nightInk: '#e9ecf3', nightAccent: '#cfa868',
    word: (fg, _ac, h) => svg(`-4 -78 ${word.w + 8} 104`, `<path d="${word.d}" fill="${fg}"/>`, h),
    mark: (fg, ac, h) => svg('-20 -170 210 190', strokePath(lr, fg, 22, 'square'), h),
    fav: (h, dark) => tile(dark ? '#141b2c' : P.navy, svg('-20 -170 210 190', strokePath(lr, dark ? '#cfa868' : P.paper, 30, 'square'), h * 0.6), h),
  });
}
// G. The oo ligature (scribal ꝏ)
dirs.push({
  id: 'G', name: 'The scribe’s ꝏ',
  idea: 'Latin has a letter for two o’s sharing a wall: ꝏ, from medieval manuscripts. Longroom set in a warm serif with that ligature: two rooms, one wall. The ꝏ is the mark.',
  doubt: 'Serif plus history may read heritage or publishing, not software.',
  pal: [['paper', P.paper], ['ink', P.ink], ['oak', P.oak]],
  ink: P.ink, paper: P.paper, accent: P.oak, night: '#17130f', nightInk: '#efe7da', nightAccent: '#c99460',
  word: (fg, ac, h) => `<div style="font-family:Fraunces;font-variation-settings:'opsz' 144,'SOFT' 40;font-weight:560;font-size:${h * 1.15}px;color:${fg};line-height:1;letter-spacing:-.01em">Longr<span style="color:${ac}">o</span><span style="color:${ac};margin-left:-.155em">o</span>m</div>`,
  mark: (fg, ac, h) => `<div style="font-family:Fraunces;font-variation-settings:'opsz' 144,'SOFT' 40;font-weight:600;font-size:${h * 1.5}px;color:${ac};line-height:.7">o<span style="margin-left:-.155em">o</span></div>`,
  fav: (h, dark) => tile(dark ? '#17130f' : P.oak, `<div style="font-family:Fraunces;font-variation-settings:'opsz' 144;font-weight:700;font-size:${h * 0.78}px;color:${dark ? '#c99460' : P.paper};line-height:.6;margin-top:-${h * 0.08}px">o<span style="margin-left:-.17em">o</span></div>`, h),
});
// H. The dot directory
dirs.push({
  id: 'H', name: '.longroom',
  idea: 'The marker directory is the name: .longroom, set in a mono, with the leading dot in clay. The dot is the mark: small, round, everywhere a longroom is.',
  doubt: 'Dev-tool flavor; says “config folder”. A dot alone isn’t ownable.',
  pal: [['paper', P.paper], ['ink', P.ink], ['clay', P.clay]],
  ink: P.ink, paper: P.paper, accent: P.clay, night: P.ink, nightInk: '#ece8e1', nightAccent: '#d0573c',
  word: (fg, ac, h) => `<div style="font-family:'IBM Plex Mono';font-weight:500;font-size:${h * 1.05}px;color:${fg};line-height:1;letter-spacing:-.02em"><span style="color:${ac}">.</span>longroom</div>`,
  mark: (_fg, ac, h) => `<div style="width:${h * 0.5}px;height:${h * 0.5}px;border-radius:50%;background:${ac}"></div>`,
  fav: (h, dark) => tile(dark ? P.ink : P.paper, `<div style="font-family:'IBM Plex Mono';font-weight:600;font-size:${h * 0.7}px;color:${dark ? '#ece8e1' : P.ink};line-height:1"><span style="color:${P.clay}">.</span>l</div>`, h),
});
// I. Two weights
dirs.push({
  id: 'I', name: 'Long, Room',
  idea: 'Written LongRoom, in two weights of one face: “Long” dense and dark, “Room” open and light. The word divides where its meaning does: what lasts, and the air to work in.',
  doubt: 'A typesetting trick. Light weights vanish small and on dark.',
  pal: [['paper', '#f6f4ef'], ['ink', '#141414'], ['slate', '#4d5a66']],
  ink: '#141414', paper: '#f6f4ef', accent: '#4d5a66', night: '#141414', nightInk: '#f0eee9', nightAccent: '#aab6c1',
  word: (fg, ac, h) => `<div style="font-family:'Hanken Grotesk';font-size:${h * 1.05}px;line-height:1;letter-spacing:-.035em;color:${fg}"><span style="font-weight:850">Long</span><span style="font-weight:250;color:${ac}">Room</span></div>`,
  mark: null,
  fav: (h, dark) => tile(dark ? '#141414' : '#141414', `<div style="font-family:'Hanken Grotesk';font-size:${h * 0.64}px;line-height:1;color:#f0eee9;letter-spacing:-.06em"><span style="font-weight:850">L</span><span style="font-weight:300">R</span></div>`, h),
});
// J. The stones carried
{
  const f = HG[600];
  const a = setText(f, 'longr', 100);
  const ow = (f.charToGlyph('o').advanceWidth / 1000) * 100;
  const x0 = a.end + 2, x1 = a.end + 94; void ow;
  const m = setText(f, 'm', 100, x1);
  // two stones in the place of the oo, standing on the baseline
  const stones = (fg: string, ac: string) =>
    `<ellipse cx="${x0 + 22}" cy="-27" rx="18" ry="28" fill="${fg}"/>` +
    `<ellipse cx="${x0 + 66}" cy="-22" rx="19" ry="25" fill="${ac}" transform="rotate(-32 ${x0 + 66} -22)"/>`;
  dirs.push({
    id: 'J', name: 'The stones, carried',
    idea: 'The current identity carried into the name: the two stones stand in for “oo”. The ink stone stands, the clay stone leans. Nothing learned is lost in the rename.',
    doubt: 'Leans on githost’s idea, not Longroom’s. Reads “longr••m”.',
    pal: [['paper', P.paper], ['ink', '#1d1a17'], ['clay', P.clay]],
    ink: '#1d1a17', paper: P.paper, accent: P.clay, night: '#151311', nightInk: '#ece8e1', nightAccent: '#d0573c',
    word: (fg, ac, h) => svg(`-4 -78 ${m.end + 8} 104`, `<path d="${a.d}${m.d}" fill="${fg}"/>` + stones(fg, ac), h),
    mark: (fg, ac, h) => svg(`${x0 - 2} -60 96 64`, stones(fg, ac), h),
    fav: (h, dark) => tile(dark ? '#151311' : P.clay, svg(`${x0 - 6} -62 104 68`, stones(dark ? '#ece8e1' : '#1d1a17', dark ? '#d0573c' : '#f1ece2'), h * 0.62), h),
  });
}
// K. The plaque (stacked)
dirs.push({
  id: 'K', name: 'The plaque',
  idea: 'LONG over ROOM, wide capitals locked into a block, like the lettering over a custom house’s door. The O’s stack into a column. The block shrinks to a two-letter seal.',
  doubt: 'Caps feel institutional; stacked names are awkward in a header.',
  pal: [['paper', P.paper], ['green', '#22423a'], ['brass', P.brass]],
  ink: '#22423a', paper: P.paper, accent: P.brass, night: '#102520', nightInk: '#e6efe9', nightAccent: '#cfa868',
  word: (fg, ac, h) => `<div style="font-family:Archivo;font-variation-settings:'wdth' 125;font-weight:800;font-size:${h * 0.62}px;color:${fg};line-height:.86;letter-spacing:.02em;border-top:${h * 0.05}px solid ${ac};border-bottom:${h * 0.05}px solid ${ac};padding:${h * 0.09}px 0">LONG<br>ROOM</div>`,
  mark: (fg, ac, h) => `<div style="font-family:Archivo;font-variation-settings:'wdth' 125;font-weight:800;font-size:${h * 0.52}px;color:${fg};line-height:.86;text-align:center;border-top:${h * 0.06}px solid ${ac};border-bottom:${h * 0.06}px solid ${ac};padding:${h * 0.07}px ${h * 0.05}px">L<br>R</div>`,
  fav: (h, dark) => tile(dark ? '#102520' : '#22423a', `<div style="font-family:Archivo;font-variation-settings:'wdth' 125;font-weight:800;font-size:${h * 0.42}px;color:${dark ? '#e6efe9' : P.paper};line-height:.86;text-align:center">L<br>R</div>`, h),
});
// L. Night (heavy letters, lit counters)
{
  const w = monoWord(['l', 'o', 'n', 'g', 'r', 'o', 'o', 'm'], 40);
  const counters = (c: string) => [1, 5, 6].map((i) => `<circle cx="${w.at[i] + 50}" cy="-50" r="33" fill="${c}"/>`).join('');
  dirs.push({
    id: 'L', name: 'Lights on',
    idea: 'A heavy word whose three o’s are lit from inside. Dark-first: the room at night, people and agents still at work. The lit o is the mark.',
    doubt: 'A lit ring is close to an eye or an egg. Paper version loses the glow.',
    pal: [['night', '#121110'], ['paper', '#efe9dd'], ['lamp', '#f0b44c']],
    ink: '#121110', paper: '#efe9dd', accent: '#d08a1f', night: '#121110', nightInk: '#efe9dd', nightAccent: '#f0b44c',
    word: (fg, ac, h) => svg(`-30 -180 ${w.w + 60} 255`, counters(ac) + strokePath(w.d, fg, 34), h),
    mark: (fg, ac, h) => svg('-25 -125 150 150', `<circle cx="50" cy="-50" r="33" fill="${ac}"/>` + strokePath(mono.o(0).d, fg, 34), h),
    fav: (h, dark) => tile(dark ? '#121110' : '#121110', svg('-30 -130 160 160', `<circle cx="50" cy="-50" r="30" fill="#f0b44c"/>` + strokePath(mono.o(0).d, '#efe9dd', 40), h * 0.72), h),
  });
}
// M. The run-on
{
  const w = monoWord(['l', 'o', 'n', 'g', 'r', 'o', 'o', 'mtail'], 34);
  dirs.push({
    id: 'M', name: 'The run-on',
    idea: 'The m doesn’t stop: its last leg turns along the baseline and keeps going, a long line the record writes on. The tail carries into rules, timelines and page edges.',
    doubt: 'A swash-tail is a familiar move (FedEx-era logos). Mark at 16px is weak.',
    pal: [['paper', P.paper], ['blue-black', P.blueInk], ['clay', P.clay]],
    ink: P.blueInk, paper: P.paper, accent: P.clay, night: '#121826', nightInk: '#e6eaf2', nightAccent: '#d0573c',
    word: (fg, ac, h) => svg(`-20 -175 ${w.w + 40} 245`, strokePath(w.d, fg, 20), h),
    mark: (fg, ac, h) => svg('-20 -120 380 140', strokePath(`M0,0V-100M0,-60A40,40 0 0 1 80,-60V0M80,-60A40,40 0 0 1 160,-60V-30A30,30 0 0 0 190,0H340`, fg, 26) + `<circle cx="340" cy="0" r="14" fill="${ac}"/>`, h),
    fav: (h, dark) => tile(dark ? '#121826' : P.blueInk, svg('-25 -125 230 150', strokePath(`M0,0V-100M0,-60A40,40 0 0 1 80,-60V0M80,-60A40,40 0 0 1 160,-60V-30A30,30 0 0 0 190,0H200`, dark ? '#e6eaf2' : P.paper, 40), h * 0.56), h),
  });
}

// N. The g's long loop
{
  const w = monoWord(['l', 'o', 'n', 'g', 'r', 'o', 'o', 'm'], 34);
  const gx = w.at[3];
  const end = w.w;
  const gd = (x: number, e: number) => `M${x},-50a50,50 0 1,0 100,0a50,50 0 1,0 -100,0M${x + 100},-100H${x + 122}M${x + 30},-6Q${x + 10},10 ${x + 40},26H${e - 30}A32,32 0 0 1 ${e - 30},90H${x + 10}A32,32 0 0 1 ${x + 10},26`;
  const rest = w.d.replace(mono.g(gx).d, '');
  dirs.push({
    id: 'N', name: 'The long loop',
    idea: 'A two-story g whose lower loop stretches under the rest of the word: a long room beneath “room”. The g, ear and loop, is the most characterful letter in the name; alone, at normal width, it is the mark.',
    doubt: 'Loop-under-word is busy in a header; the mark g is a letter, not yet a symbol.',
    pal: [['paper', P.paper], ['ink', P.ink], ['oak', P.oak]],
    ink: P.ink, paper: P.paper, accent: P.oak, night: '#17130f', nightInk: '#efe7da', nightAccent: '#c99460',
    word: (fg, ac, h) => svg(`-20 -175 ${end + 40} 290`, strokePath(rest, fg, 20) + strokePath(gd(gx, end), ac, 20), h),
    mark: (fg, ac, h) => svg('-24 -125 200 245', strokePath(gd(0, 140), ac, 24), h),
    fav: (h, dark) => tile(dark ? '#17130f' : P.oak, svg('-30 -130 210 255', strokePath(gd(0, 140), dark ? '#c99460' : P.paper, 34), h * 0.8), h),
  });
}

// ---------- the sheet ----------
function cell(d: Dir) {
  const chips = d.pal.map(([n, c]) => `<span class="chip"><i style="background:${c}"></i>${n}</span>`).join('');
  const markTile = d.mark
    ? `<div class="mk" style="background:${d.paper}">${d.mark(d.ink, d.accent, 70)}</div><div class="mk" style="background:${d.night}">${d.mark(d.nightInk, d.nightAccent, 70)}</div>`
    : `<div class="mk none" style="background:${d.paper}"><span>no mark:<br>the word is the identity</span></div>`;
  return `<section class="cell">
    <header><b>${d.id}</b><h2>${d.name}</h2><div class="chips">${chips}</div></header>
    <div class="hero" style="background:${d.paper}">${d.word(d.ink, d.accent, 62)}</div>
    <div class="row">
      <div class="night" style="background:${d.night}">${d.word(d.nightInk, d.nightAccent, 34)}</div>
      ${markTile}
    </div>
    <div class="row small">
      <div class="tab"><span class="fv">${d.fav(16, false)}</span><span>Status · ${d.id === 'K' ? 'LONGROOM' : 'longroom'}</span></div>
      <div class="tab dk"><span class="fv">${d.fav(16, true)}</span><span>Status · longroom</span></div>
      <div class="fav32">${d.fav(32, false)}${d.fav(32, true)}</div>
      <div class="hdr"><div style="height:22px;display:flex;align-items:center">${d.word(d.nightInk, d.nightAccent, 20)}</div><span>program / plans</span></div>
    </div>
    <p>${d.idea}</p><p class="dbt"><em>Doubt.</em> ${d.doubt}</p>
  </section>`;
}

const fp = (p: string) => 'file://' + path.join(NM, p);
const css = `
@font-face{font-family:'Host Grotesk';font-weight:400;src:url(${fp('@fontsource/host-grotesk/files/host-grotesk-latin-400-normal.woff2')})}
@font-face{font-family:'Host Grotesk';font-weight:600;src:url(${fp('@fontsource/host-grotesk/files/host-grotesk-latin-600-normal.woff2')})}
@font-face{font-family:'Red Hat Text';font-weight:400;src:url(${fp('@fontsource/red-hat-text/files/red-hat-text-latin-400-normal.woff2')})}
@font-face{font-family:'Red Hat Text';font-weight:600;src:url(${fp('@fontsource/red-hat-text/files/red-hat-text-latin-600-normal.woff2')})}
@font-face{font-family:Archivo;font-weight:100 900;font-stretch:62% 125%;src:url(${fp('@fontsource-variable/archivo/files/archivo-latin-standard-normal.woff2')})}
@font-face{font-family:Fraunces;font-weight:100 900;src:url(${fp('@fontsource-variable/fraunces/files/fraunces-latin-full-normal.woff2')})}
@font-face{font-family:'IBM Plex Mono';font-weight:500;src:url(${fp('@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2')})}
@font-face{font-family:'IBM Plex Mono';font-weight:600;src:url(${fp('@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-600-normal.woff2')})}
@font-face{font-family:'Hanken Grotesk';font-weight:100 900;src:url(${fp('@fontsource-variable/hanken-grotesk/files/hanken-grotesk-latin-wght-normal.woff2')})}
*{box-sizing:border-box;margin:0}
body{background:#ebe7df;font-family:'Red Hat Text';color:#2a2622;padding:64px 64px 72px;width:2520px}
.top{display:grid;grid-template-columns:1.3fr 1fr;gap:64px;margin-bottom:44px;align-items:end}
.top h1{font-family:'Host Grotesk';font-weight:600;font-size:54px;letter-spacing:-.02em;color:#1b1916}
.top .sub{font-size:21px;line-height:1.5;color:#4a443d;margin-top:14px;max-width:1150px}
.top .letters{font-family:'Host Grotesk';font-weight:400;font-size:21px;color:#4a443d;line-height:1.5}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:36px}
.cell{background:#fbfaf7;border-radius:6px;padding:22px 24px 22px;display:flex;flex-direction:column;gap:12px}
header{display:flex;align-items:baseline;gap:12px}
header b{font-family:'Host Grotesk';font-weight:600;font-size:20px;color:#8f877c}
header h2{font-family:'Host Grotesk';font-weight:600;font-size:25px;letter-spacing:-.01em;color:#1b1916;flex:1}
.chips{display:flex;gap:10px;font-size:13px;color:#6a6258}
.chip{display:flex;align-items:center;gap:5px}.chip i{width:14px;height:14px;border-radius:3px;display:inline-block;box-shadow:inset 0 0 0 1px #0002}
.hero{height:210px;display:grid;place-items:center;border-radius:4px}
.row{display:flex;gap:10px;height:120px}
.night{flex:1;display:grid;place-items:center;border-radius:4px}
.mk svg{max-width:128px;height:auto}.mk{width:150px;display:grid;place-items:center;border-radius:4px}
.mk.none{width:310px;box-shadow:inset 0 0 0 1px #0001}.mk.none span{font-size:14px;color:#8f877c;text-align:center;line-height:1.4}
.row.small{height:auto;align-items:center;gap:12px}
.tab{display:flex;gap:7px;align-items:center;font-size:12.5px;background:#fff;border:1px solid #ddd6cb;border-radius:6px 6px 0 0;padding:6px 10px;color:#3a352f}
.tab.dk{background:#2b2926;border-color:#2b2926;color:#e6e1d8}
.fv{display:block;width:16px;height:16px}
.fav32{display:flex;gap:6px}
.hdr{flex:1;display:flex;align-items:center;gap:12px;background:#1d1b18;border-radius:4px;padding:8px 12px;color:#bdb5aa;font-size:13px;overflow:hidden}
.cell p{font-size:16.5px;line-height:1.5;color:#3a352f}
.cell p.dbt{font-size:15px;color:#7a7167;margin-top:-6px}
.foot{margin-top:40px;font-size:17px;color:#6a6258;line-height:1.5;max-width:1700px}
`;
const html = `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>
<div class="top"><div><h1>Longroom · from the letters · wide first sheet</h1>
<div class="sub">Fourteen rough directions, all started from the word: l at the start, m at the end, three o’s, two of them doubled. Each row shows the word on paper and on night, a mark if one comes out of the letters, real 16 and 32px favicons, and a 20px app header. Nothing here is drawn carefully yet; this is for choosing.</div></div>
<div class="letters">l · o · n · g · r · o · o · m<br>eight letters, one ascender (l), one descender (g), no capitals unless we choose them.<br>Written here as longroom, Longroom and LongRoom, to test each.</div></div>
<div class="grid">${dirs.map(cell).join('')}
<section class="cell" style="background:transparent;box-shadow:inset 0 0 0 1px #0002">
<header><b>→</b><h2>What I’d take forward</h2></header>
<p><b>A, the long o</b>: the strongest idea that is only Longroom’s. The double o is the name’s most distinctive feature and the long o is a form, not a picture.</p>
<p><b>G, the scribe’s ꝏ</b>: a real letter with a story for the brand book (two o’s sharing one wall), and the warmest world.</p>
<p><b>B, the floor</b>, as the wildcard: the most architectural and the best hero, if its mark can be made less of a bracket.</p>
<p class="dbt">A and G are the same insight drawn two ways (the oo); if you want them apart, take one and add B or L.</p>
</section></div>
<div class="foot">Open fonts only: Host Grotesk, Archivo, Fraunces, IBM Plex Mono, Hanken Grotesk, Red Hat Text. Monoline letters in A, B, D, E, L, M and N are drawn from circles and lines as stand-ins; the crafted versions get drawn properly, with real contrast, overshoot and spacing.</div>
</body></html>`;

const tmpHtml = path.join(process.env.TMPDIR ?? '/tmp', 'lr-letter-sheet1.html');
fs.writeFileSync(tmpHtml, html);
const png = path.join(process.env.TMPDIR ?? '/tmp', 'lr-letter-sheet1.png');
execFileSync('node', [path.join(TOOLS, 'shot.ts'), tmpHtml, png, '2520', process.argv[2] ?? '3300', '1'], { stdio: 'inherit' });
fs.mkdirSync(OUT, { recursive: true });
execFileSync('magick', [png, '-trim', '+repage', '-bordercolor', '#ebe7df', '-border', '64', '-quality', '86', path.join(OUT, 'S1-wide.webp')]);
console.log('wrote boards/S1-wide.webp');

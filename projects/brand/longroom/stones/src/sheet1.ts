// Wide first sheet: what of the stones belongs in Longroom, from keeping them to a clean break.
// Rough on purpose. node src/sheet1.ts → $TMPDIR/build/sheet1.html
import { d, lean, svg, path_, fontCSS, write } from './lib.ts';

// palettes
const PAPER = '#f4f1ea', INK = '#1d1a17', CLAY = '#c2492f', CLAYN = '#d0573c', NIGHT = '#151311', BONE = '#ece8e1';
const OAK = '#9a6838', OAKN = '#c18a52', BRASS = '#b08a4a', GREEN = '#1f3a2f', LAMP = '#e7b04f';

type Pal = { paper: string; ink: string; a: string; night: string; bone: string; an: string };
const P_CLAY: Pal = { paper: PAPER, ink: INK, a: CLAY, night: NIGHT, bone: BONE, an: CLAYN };
const P_OAK: Pal = { paper: '#f3efe7', ink: '#1c1a16', a: OAK, night: '#14120f', bone: '#ede6da', an: OAKN };
const P_LIB: Pal = { paper: '#f2efe6', ink: '#17231d', a: BRASS, night: '#101814', bone: '#e9e4d6', an: '#c9a55f' };

type Dir = {
  n: string; name: string; band: 'Keep' | 'Change' | 'Leave behind';
  mark: (ink: string, a: string, ground: string) => string; // 100×100 svg body
  word: (ink: string, a: string, ground: string) => string;   // html of the wordmark (font-size set by container)
  fav: (p: Pal, dark: boolean) => string;                      // full svg
  pal: Pal; story: string; helps: string; holds: string; type: string;
};

const L = lean();
const leanBody = (ink: string, a: string) => path_(L[0], ink) + path_(L[1], a);
const tile = (fill: string, body: string, r = 22) => svg(`<rect width="100" height="100" rx="${r}" fill="${fill}"/>` + body);
const grot = (t: string, ink: string, w = 600, ls = '-0.03em') => `<span style="font-family:'Host Grotesk';font-weight:${w};letter-spacing:${ls};color:${ink}">${t}</span>`;
const inl = (body: string, w: number, h: number, vb = '0 0 100 100', va = '-0.02em') =>
  `<svg viewBox="${vb}" style="width:${w}em;height:${h}em;vertical-align:${va};display:inline-block">${body}</svg>`;

// lockup: mark + word
const lock = (dir: Dir, ink: string, a: string, g: string) =>
  `<span style="display:inline-flex;align-items:center;gap:.28em">${dir.n === '12' || dir.n === '03' ? '' : inl(dir.mark(ink, a, g), 1.05, 1.05, '0 0 100 100', '0')}<span style="white-space:nowrap">${dir.word(ink, a, g)}</span></span>`;

// stone sets
const row = (ink: string, a: string, tone: string) => {
  const s = [
    { x: 14, y: 72, t: 10, b: 9, l: 10, r: 9, rot: 0 },
    { x: 33, y: 63, t: 22, b: 18, l: 9, r: 8, rot: 3 },
    { x: 52, y: 70, t: 12, b: 11, l: 10, r: 10, rot: -20 },
    { x: 70, y: 60, t: 26, b: 21, l: 9, r: 9, rot: -2 },
    { x: 88, y: 74, t: 7, b: 7, l: 9, r: 9, rot: 0 },
  ];
  const c = [tone, ink, a, ink, tone];
  return s.map((p, i) => path_(d(p), c[i])).join('');
};

const dirs: Dir[] = [
  {
    n: '01', name: 'The Lean, as it is', band: 'Keep', pal: P_CLAY, type: 'Host Grotesk 600 · Red Hat Text',
    mark: (i, a) => leanBody(i, a),
    word: (i) => grot('Longroom', i),
    fav: (p, dk) => tile(p.a, leanBody(INK, '#f1ece2')),
    story: 'Change only the word. The stones already say “two unlike, side by side, room between”, which is what a longroom holds.',
    helps: 'Zero cost to the product; the owner already chose it; the story still fits.',
    holds: 'Nothing in it says long, room, or record. It was drawn for githost and reads as a fallback.',
  },
  {
    n: '02', name: 'The Lean in oak', band: 'Keep', pal: P_OAK, type: 'Host Grotesk 600 · Red Hat Text',
    mark: (i, a) => leanBody(i, a),
    word: (i) => grot('Longroom', i),
    fav: (p) => tile(p.a, leanBody('#1c1a16', '#efe7d8')),
    story: 'Same stones; clay becomes oak, the color of a long room’s shelves and tables. Warmer, older, quieter.',
    helps: 'A real change people will see, with no new form to learn.',
    holds: 'Oak is brown, and brown at 16px is muddy beside clay’s clear signal. Less energy.',
  },
  {
    n: '03', name: 'The stones in the word', band: 'Change', pal: P_CLAY, type: 'Host Grotesk 600, drawn',
    mark: (i, a) => leanBody(i, a),
    word: (i, a) => `${grot('Longr', i)}<span style="margin:0 .03em 0 .05em">${inl(leanBody(i, a), 0.92, 0.71, '6 16 88 68', '-0.08em')}</span>${grot('m', i)}`,
    fav: (p) => tile(p.a, leanBody(INK, '#f1ece2')),
    story: 'The double o of “room” is the Lean. The mark was always two o’s; Longroom has a place for it. The room is literally where the stones stand.',
    helps: 'Name and mark become one thing. Keeps the owner’s stones and earns them a reason.',
    holds: 'The o’s must be drawn as letters too; “Longr••m” can read as a gimmick if overdone.',
  },
  {
    n: '04', name: 'The L', band: 'Change', pal: P_CLAY, type: 'Host Grotesk 600',
    mark: (i, a) => path_(d({ x: 22, y: 50, t: 38, b: 34, l: 12, r: 11, rot: 2, skew: 2 }), i) +
      path_(d({ x: 63, y: 77, t: 9, b: 10, l: 29, r: 31, rot: -1 }), a),
    word: (i) => grot('Longroom', i),
    fav: (p) => tile(p.a, path_(d({ x: 30, y: 47, t: 30, b: 27, l: 11, r: 10, rot: 2 }), INK) + path_(d({ x: 64, y: 71, t: 9, b: 10, l: 20, r: 22 }), '#f1ece2')),
    story: 'One stone stands, one lies long beside it: an L, and a long stone you could sit at. The leaning stone has lain down and made room.',
    helps: 'An initial built of stones; “long” is visible. Same family, new pose.',
    holds: 'Letter-marks are common; the lying stone can read as a bar or a pill.',
  },
  {
    n: '05', name: 'Light between', band: 'Change', pal: { ...P_CLAY, a: LAMP, an: LAMP }, type: 'Host Grotesk 600 · Red Hat Text',
    mark: (i, a) => `<ellipse cx="46" cy="52" rx="8" ry="30" transform="rotate(-8 46 52)" fill="${a}"/>` +
      path_(L[0], i) + path_(L[1], i),
    word: (i) => grot('Longroom', i),
    fav: (p) => tile(INK, `<ellipse cx="46" cy="52" rx="9" ry="30" transform="rotate(-8 46 52)" fill="${LAMP}"/>` + path_(L[0], '#3a342e') + path_(L[1], '#3a342e')),
    story: 'Both stones go dark; the gap between them is lit. The brand’s measure, the room between, becomes the figure: a window into the room.',
    helps: 'Turns the stones’ best idea (the gap) into the mark. The owner’s idea: each agent has a window into the room.',
    holds: 'Lamp yellow edges toward cozy; the lit sliver is tiny at 16px unless drawn wider.',
  },
  {
    n: '06', name: 'Room for many', band: 'Change', pal: P_CLAY, type: 'Host Grotesk 600 · Red Hat Text',
    mark: (i, a) => row(i, a, '#b9afa2') + `<rect x="3" y="81.5" width="94" height="1.6" fill="${i}"/>`,
    word: (i) => grot('Longroom', i),
    fav: (p) => tile(PAPER, path_(d({ x: 26, y: 60, t: 26, b: 22, l: 11, r: 10, rot: 3 }), INK) + path_(d({ x: 54, y: 67, t: 14, b: 13, l: 12, r: 12, rot: -20 }), CLAY) + path_(d({ x: 79, y: 70, t: 10, b: 10, l: 10, r: 10 }), '#9d9285')),
    story: 'The stone field becomes the mark: unlike stones on one long ground line, one of them clay. A long room is a row of people.',
    helps: 'Long and many in one image; already the brand’s pattern, so the world comes free.',
    holds: 'A row is a pattern, not a symbol; it shrinks badly and is hard to own.',
  },
  {
    n: '07', name: 'The standing stone', band: 'Change', pal: P_OAK, type: 'Newsreader · Red Hat Text',
    mark: (i, a) => path_(d({ x: 44, y: 47, t: 44, b: 40, l: 15, r: 13, rot: 3, skew: 3 }), i) +
      path_(d({ x: 72, y: 80, t: 8, b: 7, l: 8, r: 8, rot: -25 }), a),
    word: (i) => `<span style="font-family:Newsreader;font-weight:500;color:${i};letter-spacing:-.01em">Longroom</span>`,
    fav: (p) => tile(p.a, path_(d({ x: 44, y: 50, t: 38, b: 34, l: 14, r: 12, rot: 3, skew: 3 }), '#1c1a16') + path_(d({ x: 72, y: 80, t: 8, b: 7, l: 8, r: 8, rot: -25 }), '#efe7d8')),
    story: 'One long stone, the ink one grown tall, and a small one at its foot. Long horizons: a record meant to stand for years, and someone beside it.',
    helps: 'Strongest single silhouette; “long” as time, not length. Serif adds age.',
    holds: 'Monument and gravestone are close; the small stone must keep it alive.',
  },
  {
    n: '08', name: 'The cairn', band: 'Change', pal: P_CLAY, type: 'Host Grotesk 600 · Red Hat Text',
    mark: (i, a) => path_(d({ x: 50, y: 80, t: 10, b: 9, l: 30, r: 28, rot: 1 }), i) +
      path_(d({ x: 48, y: 60, t: 10, b: 9, l: 20, r: 19, rot: -4 }), i) +
      path_(d({ x: 51, y: 43, t: 8, b: 7, l: 13, r: 12, rot: 5 }), i) +
      path_(d({ x: 49, y: 27, t: 7, b: 7, l: 8, r: 8, rot: -10 }), a),
    word: (i) => grot('Longroom', i),
    fav: (p) => tile(p.a, path_(d({ x: 50, y: 74, t: 11, b: 10, l: 30, r: 28 }), INK) + path_(d({ x: 50, y: 50, t: 10, b: 10, l: 19, r: 18, rot: -4 }), INK) + path_(d({ x: 50, y: 29, t: 9, b: 8, l: 11, r: 11 }), '#f1ece2')),
    story: 'Walkers add a stone to a cairn to mark the way for whoever comes next. A record built by many over a long time; the newest stone on top.',
    helps: 'The best story for a program record; continuity of form, new meaning.',
    holds: 'Stacked stones are the spa and wellness cliché. I doubt it, but the story is too good to leave off.',
  },
  {
    n: '09', name: 'Stone into letter', band: 'Change', pal: P_LIB, type: 'Bricolage Grotesque, drawn',
    mark: (i, a) => `<path d="M22 14 C30 12 36 14 36 22 L36 70 L80 70 C88 70 90 76 88 82 C86 88 80 88 74 88 L26 88 C18 88 16 82 16 74 L16 24 C16 18 18 15 22 14Z" fill="${i}"/>` + path_(d({ x: 66, y: 46, t: 15, b: 14, l: 11, r: 12, rot: -30 }), a),
    word: (i) => `<span style="font-family:Bricolage;font-weight:640;color:${i};letter-spacing:-.035em;font-variation-settings:'opsz' 96">Longroom</span>`,
    fav: (p, dk) => tile(p.ink, `<path d="M24 16 C30 15 34 17 34 24 L34 64 L76 64 C84 64 86 70 84 76 C82 82 77 84 72 84 L28 84 C20 84 18 78 18 72 L18 26 C18 20 19 17 24 16Z" fill="${p.bone}"/>` + path_(d({ x: 64, y: 42, t: 14, b: 13, l: 10, r: 11, rot: -30 }), p.an)),
    story: 'A soft L, worn like a stone, holding one brass stone in its corner. The stones’ softness goes into a letter; the palette goes to library green and brass.',
    helps: 'A memorable initial with the stones’ hand; green is new for the category.',
    holds: 'Library green and brass is the Trinity cliché the brief warns off; the L is generic-ish.',
  },
  {
    n: '10', name: 'The long o', band: 'Leave behind', pal: P_OAK, type: 'Host Grotesk 600, drawn',
    mark: (i) => `<rect x="12" y="32" width="76" height="36" rx="18" fill="none" stroke="${i}" stroke-width="10"/>`,
    word: (i) => `${grot('longr', i)}${inl(`<rect x="4" y="5" width="92" height="40" rx="20" fill="none" stroke="${i}" stroke-width="9.5"/>`, 1.13, 0.5, '0 0 100 50', '-0.035em').replace('display:inline-block', 'display:inline-block;margin:0 .04em')}${grot('m', i)}`,
    fav: (p) => tile(p.a, `<rect x="16" y="34" width="68" height="32" rx="16" fill="none" stroke="#1c1a16" stroke-width="10"/>`),
    story: 'The two o’s of “room” become one long o: a long room inside the word. No stones at all; the only continuity is the softness.',
    helps: 'Pure, typographic, says “long room” in one glyph. Lowercase reads like a common noun.',
    holds: 'A stadium ring is a pill, a toggle, a capsule. Character is thin.',
  },
  {
    n: '11', name: 'The long floor', band: 'Leave behind', pal: P_OAK, type: 'Fraunces (soft) · Red Hat Text',
    mark: (i, a) => `<text x="16" y="78" font-family="Fraunces" font-size="84" font-weight="560" fill="${i}" style="font-variation-settings:'SOFT' 100,'WONK' 1">L</text><rect x="20" y="80" width="70" height="6" rx="3" fill="${a}"/>`,
    word: (i, a) => `<span style="position:relative;font-family:Fraunces;font-weight:560;color:${i};letter-spacing:-.01em;font-variation-settings:'SOFT' 100,'WONK' 1">Longroom<span style="position:absolute;left:.06em;right:.02em;bottom:.07em;height:.07em;border-radius:1em;background:${a}"></span></span>`,
    fav: (p) => tile(p.ink, `<text x="22" y="74" font-family="Fraunces" font-size="70" font-weight="600" fill="${p.bone}">L</text><rect x="24" y="78" width="56" height="7" rx="3.5" fill="${p.an}"/>`),
    story: 'A soft serif and one long oak line, the floor of the room, running under the whole word. Old-world warmth, no symbol to learn.',
    helps: 'Distinctive in a sans-serif category; warm; the line extends into headers and rules.',
    holds: 'Loses everything the owner chose. Underlines read as links.',
  },
  {
    n: '12', name: 'Inscription', band: 'Leave behind', pal: { ...P_CLAY, a: INK, an: BONE }, type: 'Instrument Serif · Red Hat Text',
    mark: (i) => `<text x="50" y="66" text-anchor="middle" font-family="Instrument Serif" font-size="52" fill="${i}" letter-spacing="2">LR</text>`,
    word: (i) => `<span style="font-family:'Instrument Serif';color:${i};letter-spacing:.24em;font-size:.82em">LONGROOM</span>`,
    fav: (p) => tile(PAPER, `<text x="50" y="68" text-anchor="middle" font-family="Instrument Serif" font-size="56" fill="${INK}">L</text>`),
    story: 'Cut over the door like a name on a building: wide caps, no mark. The room is in the spacing. A test of whether Longroom needs a symbol at all.',
    helps: 'Calm, permanent, unlike anything in tech. The name carries itself.',
    holds: 'No favicon worth having; caps shout at small sizes; it’s a register, not an identity.',
  },
];

// one card
const tab = (fav: string, dark: boolean, size = 16) => `<div class="tab ${dark ? 'dk' : ''}">${fav.replace('<svg ', `<svg width="${size}" height="${size}" `)}<span>Overview · Longroom</span></div>`;
const card = (x: Dir) => {
  const p = x.pal;
  return `<section class="card">
  <header><b>${x.n}</b><h2>${x.name}</h2><em class="band ${x.band === 'Keep' ? 'k' : x.band === 'Change' ? 'c' : 'l'}">${x.band}</em></header>
  <div class="hero">
    <div class="big" style="background:${p.paper}">${svg(x.mark(p.ink, p.a, p.paper))}</div>
    <div class="big dk" style="background:${p.night}">${svg(x.mark(p.bone, p.an, p.night))}</div>
  </div>
  <div class="lock" style="background:${p.paper}">${lock(x, p.ink, p.a, p.paper)}</div>
  <div class="lock sm" style="background:${p.night}">${lock(x, p.bone, p.an, p.night)}</div>
  <div class="tabs">${tab(x.fav(p, false), false)}${tab(x.fav(p, true), true)}<span class="f32">${x.fav(p, false).replace('<svg ', '<svg width="32" height="32" ')}</span>
    <span class="sw">${[p.paper, p.ink, p.a, p.night, p.an].map((c) => `<i style="background:${c}"></i>`).join('')}</span></div>
  <p class="story">${x.story}</p>
  <p class="hl"><b>Helps</b> ${x.helps}</p>
  <p class="hl"><b>Holds back</b> ${x.holds}</p>
  <p class="ty">${x.type}</p>
</section>`;
};

const caseRow = `<section class="cases">
  <h3>How the name is written</h3>
  <div class="cs">
    <div><span style="font-family:'Host Grotesk';font-weight:600;letter-spacing:-.03em">Longroom</span><p>A proper name that also works as a noun: “create a longroom”. My default.</p></div>
    <div><span style="font-family:'Host Grotesk';font-weight:600;letter-spacing:-.03em">LongRoom</span><p>The owner’s inner capital. Splits it into two words and dates it (camel case reads 2008).</p></div>
    <div><span style="font-family:'Host Grotesk';font-weight:600;letter-spacing:-.03em">longroom</span><p>The common noun and the directory, <code>.longroom/</code>. Good for a wordmark if the brand wants to be humble.</p></div>
  </div>
</section>`;

const html = `<!doctype html><html><head><meta charset="utf-8"><style>${fontCSS}
*{box-sizing:border-box;margin:0}
body{background:#ebe6dc;font-family:'Red Hat Text';color:#1d1a17;padding:72px 80px;width:3200px}
h1{font-family:'Host Grotesk';font-weight:600;font-size:58px;letter-spacing:-.02em}
.lede{font-size:23px;line-height:1.5;max-width:1900px;margin:18px 0 28px;color:#3b3631}
.axis{display:grid;grid-template-columns:repeat(4,1fr);gap:28px;margin-bottom:14px}
.axis div{font:600 15px 'Red Hat Text';letter-spacing:.14em;text-transform:uppercase;color:#6c635a;border-top:2px solid #1d1a17;padding-top:10px}
.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:28px}
.card{background:#faf8f3;border-radius:6px;padding:24px 24px 22px;display:flex;flex-direction:column;gap:12px}
.card header{display:flex;align-items:baseline;gap:12px}
.card header b{font:600 16px 'Red Hat Text';color:#8a8076}
.card h2{font:600 27px 'Host Grotesk';letter-spacing:-.015em;flex:1}
.band{font:600 12px 'Red Hat Text';font-style:normal;letter-spacing:.12em;text-transform:uppercase;padding:4px 9px;border-radius:99px}
.band.k{background:#1d1a17;color:#f4f1ea}.band.c{background:#c2492f;color:#fff}.band.l{border:1.5px solid #1d1a17}
.hero{display:grid;grid-template-columns:1.5fr 1fr;gap:10px}
.big{height:250px;border-radius:4px;display:flex;align-items:center;justify-content:center}
.big svg{height:200px;width:200px}.big.dk svg{height:150px;width:150px}
.lock{height:96px;border-radius:4px;display:flex;align-items:center;padding:0 28px;font-size:46px;line-height:1}
.lock.sm{height:52px;font-size:22px;padding:0 18px}
.tabs{display:flex;gap:8px;align-items:center}
.tab{display:flex;align-items:center;gap:7px;font:500 13px 'Red Hat Text';background:#fff;border:1px solid #ddd6cb;padding:7px 10px;border-radius:6px 6px 0 0}
.tab.dk{background:#2a2724;color:#e9e4dc;border-color:#2a2724}
.f32{margin-left:6px;display:flex}
.sw{margin-left:auto;display:flex;gap:3px}.sw i{width:18px;height:18px;border-radius:3px;border:1px solid #0001}
.story{font-size:17px;line-height:1.45}
.hl{font-size:15px;line-height:1.4;color:#4a443d}.hl b{font-weight:600;color:#1d1a17}
.ty{font:500 13px 'Red Hat Text';letter-spacing:.06em;text-transform:uppercase;color:#8a8076;margin-top:auto}
.cases{margin-top:28px;background:#faf8f3;border-radius:6px;padding:26px 28px}
.cases h3{font:600 15px 'Red Hat Text';letter-spacing:.14em;text-transform:uppercase;color:#6c635a;margin-bottom:16px}
.cs{display:grid;grid-template-columns:repeat(3,1fr);gap:40px}.cs span{font-size:64px}.cs p{font-size:17px;line-height:1.45;margin-top:6px;color:#3b3631}
.foot{margin-top:28px;font-size:19px;line-height:1.5;color:#3b3631;max-width:2400px}
</style></head><body>
<h1>Longroom × the stones: the wide sheet</h1>
<p class="lede">What of the stones belongs in Longroom? Twelve rough directions, left to right from keeping the stones as they are to leaving them behind. Each is shown large on paper and ink, as a lockup, as a browser tab at true 16px and at 32px, with its palette. Nothing here is drawn carefully yet; these are for choosing. Some I doubt, and say so.</p>
<div class="axis"><div>Keep · 01–02 · the stones as they are</div><div style="grid-column:span 2">Change · 03–09 · the stones in a new pose, color or meaning</div><div>Leave behind · 10–12 · a clean break</div></div>
<div class="grid">${dirs.map(card).join('')}</div>
${caseRow}
<p class="foot"><b>Where I lean, before you curate:</b> 03 (the stones in the word) is the strongest case for continuity, because Longroom has a place the Lean already fits. 05 (light between) keeps the stones but makes the gap the hero, which is the owner’s window. 07 (the standing stone) is the best evolution toward “long”. 10–12 are honest clean breaks, and they show what we’d lose: every one of them is quieter than the stones.</p>
</body></html>`;

console.log(write('sheet1.html', html));

// Wide first sheet: twelve rough directions from the space of a long room.
// usage: FONTS=<node_modules dir with @fontsource> node sheet1.ts <out.html>
import fs from 'node:fs';
import path from 'node:path';

const FONTS = process.env.FONTS ?? '';
const out = process.argv[2];
const f = (pkg: string, file: string) => 'file://' + path.join(FONTS, pkg, 'files', file);
const faces: [string, string, string, string][] = [
  ['Fraunces', '@fontsource-variable/fraunces', 'fraunces-latin-full-normal.woff2', '100 900'],
  ['Newsreader', '@fontsource-variable/newsreader', 'newsreader-latin-opsz-normal.woff2', '200 800'],
  ['Instrument Serif', '@fontsource/instrument-serif', 'instrument-serif-latin-400-normal.woff2', '400'],
  ['Instrument Sans', '@fontsource-variable/instrument-sans', 'instrument-sans-latin-wght-normal.woff2', '400 700'],
  ['Host Grotesk', '@fontsource-variable/host-grotesk', 'host-grotesk-latin-wght-normal.woff2', '300 800'],
  ['Red Hat Text', '@fontsource-variable/red-hat-text', 'red-hat-text-latin-wght-normal.woff2', '300 700'],
  ['Bricolage Grotesque', '@fontsource-variable/bricolage-grotesque', 'bricolage-grotesque-latin-opsz-normal.woff2', '200 800'],
  ['Schibsted Grotesk', '@fontsource-variable/schibsted-grotesk', 'schibsted-grotesk-latin-wght-normal.woff2', '400 900'],
  ['Young Serif', '@fontsource/young-serif', 'young-serif-latin-400-normal.woff2', '400'],
  ['Literata', '@fontsource-variable/literata', 'literata-latin-opsz-normal.woff2', '200 900'],
];
const fontCss = faces.map(([n, p, file, w]) =>
  `@font-face{font-family:'${n}';src:url('${f(p, file)}') format('woff2');font-weight:${w};}`).join('\n');

type Pal = { ground: string; ink: string; accent: string; soft: string; extra?: string[] };
type Dir = {
  n: number; name: string; from: string; idea: string; doubt: string;
  light: Pal; dark: Pal; font: string; weight: number; tracking?: string; casing: string;
  mark: (p: Pal) => string;
  word?: (p: Pal) => string; // custom wordmark html (inherits font-size)
  names: string[]; // palette names
};

const arch = (x: number, w: number, top: number, bot: number) =>
  `M${x},${bot} V${top + w / 2} A${w / 2},${w / 2} 0 0 1 ${x + w},${top + w / 2} V${bot} Z`;

const dirs: Dir[] = [
  {
    n: 1, name: 'The long o', from: 'Proportion',
    idea: 'The double o of "room" drawn as one long loop: the plan of the room itself, a table you can sit all the way round. The word carries the idea; the loop alone is the mark.',
    doubt: 'The loop alone is a stadium, close to generic. Its character lives in the word.',
    light: { ground: '#efeae0', ink: '#1b1a18', accent: '#a8743a', soft: '#d8cfbf' },
    dark: { ground: '#161513', ink: '#ece6da', accent: '#c99355', soft: '#3a352e' },
    names: ['limestone', 'ink', 'oak', 'dust'],
    font: 'Instrument Sans', weight: 600, casing: 'longroom',
    mark: (p) => `<rect x="7" y="31" width="86" height="38" rx="19" fill="none" stroke="${p.ink}" stroke-width="11"/>`,
    word: (p) => `longr<svg class="oo" viewBox="0 0 100 52" style="width:1.02em;height:0.53em;vertical-align:-0.012em;margin:0 0.02em"><rect x="4.5" y="4.5" width="91" height="43" rx="21.5" fill="none" stroke="${p.ink}" stroke-width="9"/></svg>m`,
  },
  {
    n: 2, name: 'Raking light', from: 'Light',
    idea: 'A tall window and the long patch of light it throws across the floor in the late afternoon. Two shapes, one upright and one lying down, like the stones: the window is the agent, the light is what it brings in.',
    doubt: 'The light patch has to keep its arched end to stay itself; at 16px it is a slash.',
    light: { ground: '#f3efe6', ink: '#1e1c1a', accent: '#d39a32', soft: '#e7dcc4' },
    dark: { ground: '#14130f', ink: '#efe9dc', accent: '#e6b04f', soft: '#2e2a22' },
    names: ['plaster', 'ink', 'honey', 'sunlit'],
    font: 'Fraunces', weight: 560, casing: 'Longroom',
    mark: (p) => `<path d="${arch(12, 24, 8, 58)}" fill="${p.ink}"/>
      <path d="M12,66 H36 L88,84 C95,87 95,96 86,96 H56 Z" fill="${p.accent}"/>`,
  },
  {
    n: 3, name: 'Lit windows', from: '"Each agent has a window into the room"',
    idea: 'The long side of the room from outside at dusk: a row of tall windows, one of them lit. The mark is three; the world is a whole facade, each lit window someone at work.',
    doubt: 'Arched windows sit near round 1\'s doorway. The row has to read as rhythm, not a building.',
    light: { ground: '#f1ede4', ink: '#20232a', accent: '#e2a136', soft: '#c9ccd2' },
    dark: { ground: '#11141a', ink: '#2c3340', accent: '#f0b54a', soft: '#c6ccd6' },
    names: ['stone', 'dusk', 'lamplight', 'slate'],
    font: 'Newsreader', weight: 560, casing: 'Longroom',
    mark: (p) => [11, 40, 69].map((x, i) => `<path d="${arch(x, 20, 18, 84)}" fill="${i === 1 ? p.accent : p.ink}"/>`).join(''),
  },
  {
    n: 4, name: 'The far window', from: 'Depth',
    idea: 'Standing at the door of a long room, you look down its length to the one window at the far end. The mark is the vault, and the small bright arch deep inside it. Long horizons, literally.',
    doubt: 'An arch with light inside: closest of all to the rejected doorway. Kept because the depth is different.',
    light: { ground: '#f4f2ec', ink: '#191c1f', accent: '#f0bf4c', soft: '#dcd8cf' },
    dark: { ground: '#0f1113', ink: '#2a2f35', accent: '#f4c65a', soft: '#e9e5dc' },
    names: ['whitewash', 'vault', 'far light', 'marble'],
    font: 'Literata', weight: 500, tracking: '0.16em', casing: 'LONGROOM',
    mark: (p) => `<path d="M10,94 V46 A40,40 0 0 1 90,46 V94 Z" fill="${p.ink}"/>
      <path d="${arch(43, 14, 62, 94)}" fill="${p.accent}"/>`,
    word: () => '<span style="font-size:.72em">LONGROOM</span>',
  },
  {
    n: 5, name: 'The long table', from: 'Gathering',
    idea: 'What a long room is for: one long table, people on one side and agents on the other, round seats and square ones, the same table. The tavern long room, where the business was done.',
    doubt: 'A diagram. Honest about the product, but it illustrates rather than lives.',
    light: { ground: '#f2ebdd', ink: '#2a1f1c', accent: '#7a2e27', soft: '#a39d95' },
    dark: { ground: '#17110f', ink: '#efe4d3', accent: '#c4574b', soft: '#6f6861' },
    names: ['cream', 'walnut', 'oxblood', 'pewter'],
    font: 'Young Serif', weight: 400, casing: 'Longroom',
    mark: (p) => `<rect x="8" y="44" width="84" height="12" rx="6" fill="${p.accent}"/>
      ${[24, 50, 76].map((x) => `<circle cx="${x}" cy="29" r="7" fill="${p.ink}"/>`).join('')}
      ${[24, 50, 76].map((x) => `<rect x="${x - 6.5}" y="64.5" width="13" height="13" rx="2" fill="${p.ink}"/>`).join('')}`,
  },
  {
    n: 6, name: 'The corner', from: 'Long horizon',
    idea: 'Where the wall meets a very long floor. The L of Longroom keeps going under the whole word, the floor everything stands on: the record, running on for years.',
    doubt: 'Plain. Its quality would be all in proportion and drawing; easy to look like an underline.',
    light: { ground: '#f5f2ea', ink: '#171614', accent: '#b07a3c', soft: '#ded6c8' },
    dark: { ground: '#141311', ink: '#efebe3', accent: '#cf9654', soft: '#35302a' },
    names: ['paper', 'ink', 'oak floor', 'linen'],
    font: 'Schibsted Grotesk', weight: 700, casing: 'LongRoom',
    mark: (p) => `<rect x="14" y="10" width="16" height="64" fill="${p.ink}"/><rect x="14" y="74" width="78" height="16" fill="${p.accent}"/>`,
    word: (p) => `<span style="display:inline-block;position:relative;padding-bottom:0.16em">LongRoom<span style="position:absolute;left:0.045em;right:-0.04em;bottom:0;height:0.115em;background:${p.accent}"></span></span>`,
  },
  {
    n: 7, name: 'Ex libris', from: 'The library',
    idea: 'The bookplate pasted inside the cover: this belongs to the room. Reading-room green and brass, an L cut like a press mark. The Long Room as heritage, owned outright.',
    doubt: 'Heritage reads as old. The owner asked for modern without weird; this risks costume.',
    light: { ground: '#f3eee2', ink: '#1d3b2f', accent: '#b8903f', soft: '#d9d1bd' },
    dark: { ground: '#0f1d17', ink: '#e9e2d0', accent: '#d2a955', soft: '#244236' },
    names: ['vellum', 'reading green', 'brass', 'baize'],
    font: 'Fraunces', weight: 600, casing: 'Longroom',
    mark: (p) => `<ellipse cx="50" cy="50" rx="34" ry="44" fill="${p.ink === '#e9e2d0' ? '#244236' : p.ink}"/>
      <ellipse cx="50" cy="50" rx="28.5" ry="38.5" fill="none" stroke="${p.accent}" stroke-width="1.6"/>
      <text x="50" y="66" text-anchor="middle" font-family="Fraunces" font-style="italic" font-weight="600" font-size="48" fill="${p.accent}">L</text>`,
  },
  {
    n: 8, name: 'Windows onto one room', from: 'Context window',
    idea: 'There is one room, drawn as one wide field of warm light and shelves. Each person and agent is a window cut onto it: their avatar shows the part of the room they see. The mark is the first window.',
    doubt: 'A system more than a mark. The field must never become a gradient.',
    light: { ground: '#f4f0e8', ink: '#1c1a17', accent: '#c7672f', soft: '#e3b45b', extra: ['#8a5a3b', '#e9d6b0', '#4d4038'] },
    dark: { ground: '#141210', ink: '#ede7dc', accent: '#d9773d', soft: '#e8bb62', extra: ['#9c6a47', '#5a4a3c', '#2b241f'] },
    names: ['paper', 'ink', 'terracotta', 'honey'],
    font: 'Bricolage Grotesque', weight: 600, casing: 'longroom',
    mark: (p) => {
      const cols = [p.accent, p.soft, p.extra![0], p.extra![1], p.extra![2]];
      const id = 'w' + Math.random().toString(36).slice(2, 7);
      return `<defs><clipPath id="${id}"><path d="${arch(22, 56, 8, 92)}"/></clipPath></defs>
      <g clip-path="url(#${id})">${[0, 1, 2, 3, 4].map((i) => `<rect x="${22 + i * 11.2}" y="0" width="11.3" height="100" fill="${cols[i]}"/>`).join('')}</g>`;
    },
  },
  {
    n: 9, name: 'The lit o', from: 'A window at night',
    idea: 'Longroom has three o\'s, three windows in a row. In the wordmark one of them is lit. The mark is that o: a window with someone in it. Which o is lit can move, the way a light moves through a house.',
    doubt: 'A ring with a lit center can read as an eye or a target. Needs the right thickness.',
    light: { ground: '#f2efe9', ink: '#1a1917', accent: '#e8a33d', soft: '#d5d0c6' },
    dark: { ground: '#121110', ink: '#eeeae2', accent: '#f2b04b', soft: '#34312c' },
    names: ['paper', 'ink', 'lamplight', 'ash'],
    font: 'Host Grotesk', weight: 650, casing: 'longroom',
    mark: (p) => `<circle cx="50" cy="50" r="35" fill="none" stroke="${p.ink}" stroke-width="18"/><circle cx="50" cy="50" r="26.5" fill="${p.accent}"/>`,
    word: (p) => `longr<span style="position:relative;display:inline-block">o<svg viewBox="0 0 100 100" style="position:absolute;left:0.115em;top:0.405em;width:0.34em;height:0.36em"><ellipse cx="50" cy="50" rx="50" ry="50" fill="${p.accent}"/></svg></span>om`,
  },
  {
    n: 10, name: 'Long shadow', from: 'Time',
    idea: 'Late in the day, low sun down the length of the room: a small upright figure throws a shadow many times its height. Long-running work, long horizons, and the sundial\'s quiet sense of time kept.',
    doubt: 'Shadow and sun can turn melancholy. Has to stay warm, not dusk-of-life.',
    light: { ground: '#f4ecdc', ink: '#221c16', accent: '#c98a4b', soft: '#e3cfae' },
    dark: { ground: '#17130f', ink: '#f0e6d4', accent: '#d9995a', soft: '#3a2f24' },
    names: ['sun cream', 'umber', 'shadow oak', 'sand'],
    font: 'Instrument Serif', weight: 400, casing: 'Longroom',
    mark: (p) => `<rect x="18" y="22" width="14" height="60" rx="7" fill="${p.ink}"/>
      <path d="M18,82 H32 L94,90 V93 H18 Z" fill="${p.accent}"/>`,
  },
  {
    n: 11, name: 'The arcade', from: 'Rhythm',
    idea: 'A long room is bays: arch, pier, arch, pier, all the way down. The m that ends the word is an arcade of two bays; drawn heavy and even it becomes the mark, and the rhythm becomes the pattern.',
    doubt: 'A lone m is a letter, not a form people feel. Strong only if the rhythm carries the world.',
    light: { ground: '#f6f4ee', ink: '#1e2a22', accent: '#2f6b45', soft: '#d6dccf' },
    dark: { ground: '#0f1511', ink: '#eef0e8', accent: '#5aa070', soft: '#26332a' },
    names: ['whitewash', 'ink green', 'pitch green', 'chalk'],
    font: 'Red Hat Text', weight: 650, casing: 'longroom',
    mark: (p) => `<path d="M18,92 V44 A16,16 0 0 1 50,44 V92 M50,44 A16,16 0 0 1 82,44 V92" fill="none" stroke="${p.ink}" stroke-width="14"/>
      <path d="M82,92 V44" stroke="${p.accent}" stroke-width="14"/>`,
    word: (p) => `longroo<span style="color:${p.accent}">m</span>`,
  },
  {
    n: 12, name: 'Lr, an open room', from: 'Openness',
    idea: 'L and r share one stem: the L\'s long foot is the floor, the r\'s shoulder is the ceiling, and the fourth side is open. A room drawn in two letters, with its door wide.',
    doubt: 'Monograms are easy to make and hard to love. The shoulder must be drawn, not built.',
    light: { ground: '#f3f1ec', ink: '#202020', accent: '#cf5a36', soft: '#dedad2' },
    dark: { ground: '#131313', ink: '#efede8', accent: '#e06b45', soft: '#2f2e2b' },
    names: ['paper', 'graphite', 'brick', 'fog'],
    font: 'Bricolage Grotesque', weight: 700, casing: 'LongRoom',
    mark: (p) => `<path d="M16,10 H33 V76 H90 V92 H16 Z" fill="${p.ink}"/>
      <path d="M33,40 C38,24 52,16 70,16 L76,16 V33 L70,33 C50,33 33,40 33,54 Z" fill="${p.accent}"/>`,
  },
];

const svg = (d: Dir, p: Pal, px: number, extraStyle = '') =>
  `<svg viewBox="0 0 100 100" width="${px}" height="${px}" style="${extraStyle}">${d.mark(p)}</svg>`;
const word = (d: Dir, p: Pal, px: number) =>
  `<span class="wm" style="font-family:'${d.font}';font-weight:${d.weight};font-size:${px}px;color:${p.ink === '#2c3340' || p.ink === '#2a2f35' ? p.soft : p.ink};letter-spacing:${d.tracking ?? '-0.01em'}">${d.word ? d.word(p) : d.casing}</span>`;

const card = (d: Dir) => {
  const L = d.light, D = d.dark;
  const textOn = (p: Pal) => (p.ink === '#2c3340' || p.ink === '#2a2f35' ? p.soft : p.ink);
  return `<section class="card">
  <div class="hero2">
    <div style="background:${L.ground}">${svg(d, L, 168)}</div>
    <div style="background:${D.ground}">${svg(d, D, 168)}</div>
  </div>
  <div class="lockups">
    <div style="background:${L.ground}">${svg(d, L, 46)}${word(d, L, 40)}</div>
    <div style="background:${D.ground}">${svg(d, D, 30)}${word(d, D, 26)}</div>
  </div>
  <div class="small">
    <div class="tab" style="background:#fff">${svg(d, L, 16)}<span>Overview · ${d.casing === 'LONGROOM' ? 'Longroom' : d.casing}</span></div>
    <div class="tab" style="background:#202124;color:#e8e8e8">${svg(d, D, 16)}<span>Overview · ${d.casing === 'LONGROOM' ? 'Longroom' : d.casing}</span></div>
    <div class="sizes" style="background:${L.ground}">${svg(d, L, 32)}${svg(d, L, 24)}${svg(d, L, 16)}</div>
    <div class="sizes" style="background:${D.ground}">${svg(d, D, 32)}${svg(d, D, 24)}${svg(d, D, 16)}</div>
  </div>
  <div class="pal">${[L.ground, L.ink, L.accent, L.soft].map((c, i) => `<div><i style="background:${c}"></i><b>${d.names[i]}</b><small>${c}</small></div>`).join('')}
    <div class="type"><span style="font-family:'${d.font}';font-weight:${d.weight}">Aa</span><small>${d.font}</small></div></div>
  <div class="txt">
    <div class="num">${String(d.n).padStart(2, '0')} · ${d.from}</div>
    <h2>${d.name}</h2>
    <p>${d.idea}</p>
    <p class="doubt"><em>Doubt.</em> ${d.doubt}</p>
  </div>
</section>`;
};

// Strips: how the name is written, and palettes found in long rooms.
const casings = [
  ['Longroom', 'Instrument Sans', 600, 'Reads as one word and one place. Works as the common noun: "a longroom".'],
  ['LongRoom', 'Instrument Sans', 600, 'Spells out its two halves. Camel case reads as software, a little 2010.'],
  ['longroom', 'Instrument Sans', 600, 'Quiet, like git and the marker directory .longroom/. The noun and the brand become one.'],
  ['Long Room', 'Instrument Serif', 400, 'The place, not the product. Trinity\'s spelling; we can\'t own it.'],
  ['LONGROOM', 'Literata', 500, 'Carved, institutional. Good on a sign, wrong in a sentence.'],
];
const rooms = [
  ['Trinity, the reading room', ['#5b3a24', '#8a6040', '#c9a777', '#e8dcc5', '#2e2a26']],
  ['Custom house, the counting room', ['#1f3b30', '#3f6b55', '#b8903f', '#efe7d3', '#1b1a17']],
  ['Tavern long room, lamplit', ['#6e2a26', '#a5523a', '#e2a136', '#f2e6cf', '#241a16']],
  ['Lord\'s, a summer afternoon', ['#2f6b45', '#9cbf8a', '#f6f4ee', '#d9c9a3', '#1e2a22']],
  ['Plaster and light, no period at all', ['#f3efe6', '#e7dcc4', '#d39a32', '#8b8478', '#1e1c1a']],
];

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
${fontCss}
*{box-sizing:border-box;margin:0;padding:0}
body{width:1800px;background:#ebe7df;font-family:'Red Hat Text';color:#1d1b18;padding:72px 64px 80px}
header{display:grid;grid-template-columns:1.25fr 1fr;gap:64px;margin-bottom:48px;align-items:end}
header h1{font-family:'Host Grotesk';font-weight:600;font-size:52px;letter-spacing:-0.02em;line-height:1.05}
header .k{font-size:14px;letter-spacing:.12em;text-transform:uppercase;color:#6d665c;margin-bottom:14px}
header p{font-size:17px;line-height:1.55;color:#3d3832}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:28px}
.card{background:#faf8f4;border-radius:6px;overflow:hidden;display:flex;flex-direction:column}
.hero2{display:grid;grid-template-columns:1fr 1fr;height:236px}
.hero2>div{display:flex;align-items:center;justify-content:center}
.lockups{display:grid;grid-template-columns:1.35fr 1fr;height:92px}
.lockups>div{display:flex;align-items:center;justify-content:center;gap:12px;border-top:1px solid rgba(0,0,0,.06)}
.lockups>div:last-child{gap:8px}
.wm{line-height:1;white-space:nowrap}
.small{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:38px 46px}
.tab{display:flex;align-items:center;gap:7px;padding:0 14px;font-size:12.5px;border-top:1px solid rgba(0,0,0,.06)}
.sizes{display:flex;align-items:center;justify-content:center;gap:18px}
.pal{display:flex;gap:10px;padding:16px 20px 4px;align-items:flex-start}
.pal>div{flex:1;font-size:11px;line-height:1.3}
.pal i{display:block;height:30px;border-radius:3px;border:1px solid rgba(0,0,0,.08);margin-bottom:5px}
.pal b{display:block;font-weight:600}
.pal small{color:#7a7369;font-size:10.5px}
.pal .type span{display:block;font-size:30px;line-height:31px;margin-bottom:5px}
.txt{padding:14px 20px 22px}
.num{font-size:11.5px;letter-spacing:.1em;text-transform:uppercase;color:#7a7369;margin-bottom:4px}
h2{font-family:'Host Grotesk';font-weight:600;font-size:23px;letter-spacing:-0.01em;margin-bottom:8px}
.txt p{font-size:14px;line-height:1.5;color:#36322d}
.txt .doubt{margin-top:8px;color:#6b645a;font-size:13px}
.strip{margin-top:44px;background:#faf8f4;border-radius:6px;padding:28px 32px 32px}
.strip h3{font-family:'Host Grotesk';font-weight:600;font-size:22px;margin-bottom:6px}
.strip>p{font-size:14px;color:#5a544b;margin-bottom:22px}
.cas{display:grid;grid-template-columns:repeat(5,1fr);gap:24px}
.cas div span{display:block;font-size:40px;line-height:1.2;margin-bottom:8px;white-space:nowrap}
.cas p,.rooms p{font-size:13px;line-height:1.45;color:#4a453e}
.rooms{display:grid;grid-template-columns:repeat(5,1fr);gap:24px}
.rooms .sw{display:flex;height:64px;border-radius:4px;overflow:hidden;margin-bottom:10px}
.rooms .sw i{flex:1}
</style></head><body>
<header>
  <div><div class="k">Longroom · visual identity · lr-room · wide first sheet</div>
  <h1>Starting from the room itself: its proportion, its light, its rhythm, and the way people gather in it.</h1></div>
  <p>Twelve rough directions, before any careful drawing. Each starts from one thing you feel standing in a long room, and is shown as it would first meet someone: large, on paper and on ink, in a lockup, in a browser tab, and at 32, 24 and 16px. Some I doubt, and say why. Nothing here is drawn properly yet; the point is to choose where to spend the drawing.</p>
</header>
<div class="grid">${dirs.map(card).join('\n')}</div>
<div class="strip"><h3>How the name is written</h3><p>Part of every direction above, and worth deciding on its own. My lean: <b>Longroom</b> in prose and as the brand; <b>longroom</b> wherever it is a thing on disk or in a command.</p>
<div class="cas">${casings.map(([w, fnt, wt, t]) => `<div><span style="font-family:'${fnt}';font-weight:${wt};${w === 'LONGROOM' ? 'letter-spacing:.14em;font-size:32px' : 'letter-spacing:-0.01em'}">${w}</span><p>${t}</p></div>`).join('')}</div></div>
<div class="strip"><h3>Color found in long rooms</h3><p>Palettes taken from the rooms the name comes from, as sources rather than themes. The clay of the stones could become oak (reading room) or lamplight (tavern); the cooler rooms are there to say we looked.</p>
<div class="rooms">${rooms.map(([n, cs]) => `<div><div class="sw">${(cs as string[]).map((c) => `<i style="background:${c}"></i>`).join('')}</div><p><b>${n}</b><br>${(cs as string[]).join(' ')}</p></div>`).join('')}</div></div>
</body></html>`;
fs.writeFileSync(out, html);
console.log('wrote', out);

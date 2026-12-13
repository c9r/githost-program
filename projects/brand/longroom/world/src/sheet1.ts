// Sheet 1: worlds by material. Rough, wide, honest. Writes HTML to stdout.
// usage: node sheet1.ts > $TMPDIR/sheet1.html   (FONTS = node_modules/@fontsource dir, from env)
const F = (process.env.FONTS ?? '') + '/';

type Face = { fam: string; file: string; w: number; style?: string };
const faces: Face[] = [
  { fam: 'Fraunces', file: 'fraunces/files/fraunces-latin-600-normal.woff2', w: 600 },
  { fam: 'Fraunces', file: 'fraunces/files/fraunces-latin-400-normal.woff2', w: 400 },
  { fam: 'EBG', file: 'eb-garamond/files/eb-garamond-latin-500-normal.woff2', w: 500 },
  { fam: 'Schib', file: 'schibsted-grotesk/files/schibsted-grotesk-latin-700-normal.woff2', w: 700 },
  { fam: 'ISans', file: 'instrument-sans/files/instrument-sans-latin-600-normal.woff2', w: 600 },
  { fam: 'Gloock', file: 'gloock/files/gloock-latin-400-normal.woff2', w: 400 },
  { fam: 'Spectral', file: 'spectral/files/spectral-latin-600-normal.woff2', w: 600 },
  { fam: 'ISerif', file: 'instrument-serif/files/instrument-serif-latin-400-italic.woff2', w: 400, style: 'italic' },
  { fam: 'HG', file: 'host-grotesk/files/host-grotesk-latin-600-normal.woff2', w: 600 },
  { fam: 'Hanken', file: 'hanken-grotesk/files/hanken-grotesk-latin-600-normal.woff2', w: 600 },
  { fam: 'Familjen', file: 'familjen-grotesk/files/familjen-grotesk-latin-700-normal.woff2', w: 700 },
  { fam: 'RHT', file: 'red-hat-text/files/red-hat-text-latin-400-normal.woff2', w: 400 },
  { fam: 'RHT', file: 'red-hat-text/files/red-hat-text-latin-600-normal.woff2', w: 600 },
];
const fontCss = faces.map(f => `@font-face{font-family:${f.fam};font-weight:${f.w};font-style:${f.style ?? 'normal'};src:url(${F}${f.file})}`).join('');

type Ground = { bg: string; fg: string; ac: string; sub: string };
type Dir = {
  n: number; name: string; line: string; doubt: string;
  pal: [string, string][]; day: Ground; night: Ground;
  font: string; w: number; italic?: boolean; track?: string; word: (g: Ground) => string;
  mark: (g: Ground) => string; tile: (g: Ground) => Ground;
};

const svg = (inner: string, vb = '0 0 100 100') => `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
const plain = (t: string) => (_g: Ground) => t;

const dirs: Dir[] = [
  {
    n: 1, name: 'Oak', line: 'The shelving of a reading room: honey oak under daylight, paper, and ink for the record. Clay grows up into wood.',
    doubt: 'Oak can go brown and municipal. It needs a clear, light oak, not a stain.',
    pal: [['paper', '#f4efe5'], ['oak', '#b5803f'], ['heartwood', '#6e4524'], ['ink', '#1c1915']],
    day: { bg: '#f4efe5', fg: '#1c1915', ac: '#b5803f', sub: '#5c5246' }, night: { bg: '#191511', fg: '#efe7da', ac: '#cf9a5a', sub: '#b8ab98' },
    font: 'Fraunces', w: 600,
    word: g => `<span class="floor" style="--ac:${g.ac}">Longroom</span>`,
    mark: g => svg(`<rect x="22" y="10" width="17" height="80" rx="3" fill="${g.fg}"/><rect x="22" y="73" width="62" height="17" rx="3" fill="${g.ac}"/>`),
    tile: g => ({ ...g, bg: g.ac, ac: g.fg, fg: '#fbf6ec' }),
  },
  {
    n: 2, name: 'Vellum & rubric', line: 'The manuscript page: vellum, iron-gall ink, and one rubricated capital. Red marks where a person decided.',
    doubt: 'Serif-and-red is the "heritage" register. Could feel like a law firm.',
    pal: [['vellum', '#efe6d2'], ['iron gall', '#2a2320'], ['vermilion', '#c13a1f'], ['ochre', '#b58a3a']],
    day: { bg: '#efe6d2', fg: '#2a2320', ac: '#c13a1f', sub: '#5e5244' }, night: { bg: '#1d1816', fg: '#efe6d2', ac: '#e0583a', sub: '#bcae98' },
    font: 'EBG', w: 500,
    word: g => `<span style="color:${g.ac}">L</span>ongroom`,
    mark: g => `<div class="glyph" style="font-family:EBG;font-weight:500;color:${g.ac};font-size:118%">L<span style="color:${g.fg}">·</span></div>`,
    tile: g => ({ ...g, bg: g.ac, ac: '#f6eedd', fg: '#f6eedd' }),
  },
  {
    n: 3, name: 'Brass key', line: 'Counting-house brass on baize green. Everyone who works here is given a key, and every key is accounted for.',
    doubt: 'Green-and-gold leans "bank" or "golf club". The key fob is the strongest object on the sheet, though.',
    pal: [['baize', '#1f4a3a'], ['brass', '#c09a4a'], ['paper', '#f2efe6'], ['night green', '#0f1d18']],
    day: { bg: '#f2efe6', fg: '#1f4a3a', ac: '#b08936', sub: '#4d5a52' }, night: { bg: '#0f1d18', fg: '#ece6d6', ac: '#c9a352', sub: '#a7b3aa' },
    font: 'Schib', w: 700, track: '-0.02em',
    word: plain('longroom'),
    mark: g => svg(`<path fill-rule="evenodd" fill="${g.ac}" d="M50 6a22 22 0 0 1 22 22v44a22 22 0 0 1-44 0V28A22 22 0 0 1 50 6Zm0 13a8 8 0 1 0 0 16a8 8 0 1 0 0-16Z"/>`),
    tile: g => ({ ...g, bg: '#1f4a3a', ac: '#c9a352' }),
  },
  {
    n: 4, name: 'The long o', line: 'Daylight down a long room: limestone, shadow blue, one patch of sun. The name\'s two o\'s become one long room.',
    doubt: 'A pill outline is a common shape; it lives or dies on the wordmark.',
    pal: [['limestone', '#ecebe5'], ['shadow', '#2d4a6a'], ['sun', '#f1c75b'], ['ink', '#15181c']],
    day: { bg: '#ecebe5', fg: '#15181c', ac: '#2d4a6a', sub: '#4c535b' }, night: { bg: '#121820', fg: '#eceae2', ac: '#f1c75b', sub: '#a9b2bd' },
    font: 'ISans', w: 600, track: '-0.02em',
    word: g => `longr<span class="oo" style="border-color:${g.ac}"></span>m`,
    mark: g => svg(`<rect x="9" y="31" width="82" height="38" rx="19" fill="none" stroke="${g.ac}" stroke-width="11"/><circle cx="34" cy="50" r="6" fill="#f1c75b"/>`),
    tile: g => ({ ...g, bg: '#2d4a6a', ac: '#f3f1ea' }),
  },
  {
    n: 5, name: 'Bound volumes', line: 'Oxblood leather and gilt, volume after volume on the shelf. The record is bound, numbered, and kept.',
    doubt: 'The most old-world. The spine is close to a diagram of a book.',
    pal: [['cream', '#f4ecdf'], ['oxblood', '#5e1f24'], ['gilt', '#c9a45c'], ['night', '#1a1213']],
    day: { bg: '#f4ecdf', fg: '#2a1a1b', ac: '#5e1f24', sub: '#5f4c48' }, night: { bg: '#1a1213', fg: '#f1e6d6', ac: '#c9a45c', sub: '#bba99a' },
    font: 'Gloock', w: 400,
    word: plain('Longroom'),
    mark: g => svg(`<rect x="32" y="8" width="36" height="84" rx="5" fill="${g.ac}"/><rect x="32" y="22" width="36" height="5" fill="#c9a45c"/><rect x="32" y="73" width="36" height="5" fill="#c9a45c"/><rect x="40" y="36" width="20" height="16" rx="1.5" fill="none" stroke="#c9a45c" stroke-width="2.5"/>`),
    tile: g => ({ ...g, bg: '#5e1f24', ac: '#e8d3a5' }),
  },
  {
    n: 6, name: 'Cyanotype', line: 'The record as a print: Prussian blue and white paper, the color of plans. Exposed once, and kept.',
    doubt: 'Blue is every software company\'s color; this one is deep and inky enough to differ, perhaps.',
    pal: [['paper', '#f2f0ea'], ['Prussian', '#1c3d72'], ['wash', '#c8d5e6'], ['night', '#0d1726']],
    day: { bg: '#f2f0ea', fg: '#1c3d72', ac: '#1c3d72', sub: '#4d5b70' }, night: { bg: '#102446', fg: '#eef1f6', ac: '#c8d5e6', sub: '#a9b9d0' },
    font: 'Spectral', w: 600,
    word: plain('Longroom'),
    mark: g => svg(`<path fill="${g.ac}" d="M8 88V62a42 42 0 0 1 84 0v26H74V62a24 24 0 0 0-48 0v26Z"/><rect x="8" y="88" width="84" height="5" fill="${g.ac}" opacity=".45"/>`),
    tile: g => ({ ...g, bg: '#1c3d72', ac: '#f2f0ea' }),
  },
  {
    n: 7, name: 'Lamplight', line: 'The room after hours: walnut and lamplight. Long programs run overnight, and the lamps stay on. Dark-first.',
    doubt: 'Night-first fights the product\'s paper UI by day. The italic wordmark is a big swing.',
    pal: [['walnut', '#241912'], ['lamp', '#f0b25a'], ['linen', '#efe6d8'], ['umber', '#6f4b33']],
    day: { bg: '#efe6d8', fg: '#241912', ac: '#c17f25', sub: '#5f4e40' }, night: { bg: '#241912', fg: '#f3e9da', ac: '#f0b25a', sub: '#c2ae95' },
    font: 'ISerif', w: 400, italic: true,
    word: plain('Longroom'),
    mark: g => svg(`<path fill="${g.ac}" d="M14 54a36 36 0 0 1 72 0Z"/><circle cx="50" cy="66" r="9" fill="${g.fg}"/>`),
    tile: g => ({ ...g, bg: '#241912', ac: '#f0b25a', fg: '#f3e9da' }),
  },
  {
    n: 8, name: 'Stones, carried', line: 'Keep the world we have: paper, ink and clay, the stones as they are; only the word changes. The honest baseline.',
    doubt: 'Nothing in it says Longroom. It\'s here so we can measure the others against it.',
    pal: [['paper', '#f4f1ea'], ['ink', '#1d1a17'], ['clay', '#c2492f'], ['sand', '#d8d1c4']],
    day: { bg: '#f4f1ea', fg: '#1d1a17', ac: '#c2492f', sub: '#4a443d' }, night: { bg: '#151311', fg: '#ece8e1', ac: '#d0573c', sub: '#c9c2b8' },
    font: 'HG', w: 600, track: '-0.02em',
    word: plain('longroom'),
    mark: g => svg(`<ellipse cx="38" cy="54" rx="16" ry="34" fill="${g.fg}" transform="rotate(-4 38 54)"/><ellipse cx="68" cy="62" rx="15" ry="26" fill="${g.ac}" transform="rotate(-32 68 62)"/>`),
    tile: g => ({ ...g, bg: '#c2492f', fg: '#1d1a17', ac: '#f1ece2' }),
  },
  {
    n: 9, name: 'Cloister', line: 'A long room open on one side to a garden: limestone, moss and sage. Slow growth, things that last for years.',
    doubt: 'Green reads "sustainability" or "health" more than "record".',
    pal: [['limestone', '#eeeae0'], ['moss', '#3c5a38'], ['sage', '#a9b796'], ['night', '#141a13']],
    day: { bg: '#eeeae0', fg: '#1c2219', ac: '#3c5a38', sub: '#4f5848' }, night: { bg: '#141a13', fg: '#ebe8dc', ac: '#a9b796', sub: '#a5ad9a' },
    font: 'Hanken', w: 600, track: '-0.02em',
    word: plain('longroom'),
    mark: g => svg([16, 41, 66].map((x, i) => `<path fill="${i === 2 ? (g.fg) : g.ac}" d="M${x} 88V31a9 9 0 0 1 18 0v57Z"/>`).join('')),
    tile: g => ({ ...g, bg: '#3c5a38', ac: '#eeeae0', fg: '#a9b796' }),
  },
  {
    n: 10, name: 'Chalk & signal', line: 'The planning room: graphite, chalk, and one signal yellow for what needs a decision. The most modern, the least warm.',
    doubt: 'Yellow-on-graphite is close to construction and to a few dev tools. "LongRoom" camel case tried here.',
    pal: [['chalk', '#f3f3ee'], ['graphite', '#26282b'], ['signal', '#f2c230'], ['slate', '#5c646d']],
    day: { bg: '#f3f3ee', fg: '#26282b', ac: '#26282b', sub: '#50565d' }, night: { bg: '#1d1f22', fg: '#f3f3ee', ac: '#f2c230', sub: '#a8afb6' },
    font: 'Familjen', w: 700, track: '-0.025em',
    word: g => `Long<span style="color:${g.ac === '#26282b' ? '#26282b' : g.ac}">Room</span>`,
    mark: g => `<div class="glyph tilemark" style="background:#f2c230;color:#26282b;font-family:Familjen;font-weight:700">lr</div>`,
    tile: g => ({ ...g, bg: '#f2c230', fg: '#26282b', ac: '#26282b' }),
  },
];

const fontOf = (d: Dir) => `font-family:${d.font};font-weight:${d.w};${d.italic ? 'font-style:italic;' : ''}letter-spacing:${d.track ?? '-0.01em'}`;

const panel = (d: Dir, g: Ground, big = true) => `
  <div class="panel" style="background:${g.bg};color:${g.fg}">
    <div class="lock" style="${fontOf(d)}">
      <span class="pm">${d.mark(g)}</span><span class="wm">${d.word(g)}</span>
    </div>
    ${big ? `<div class="hl" style="${fontOf(d)};color:${g.fg}">Room to try.<br>A record to trust.</div>` : ''}
  </div>`;

const favicon = (d: Dir, px: number) => {
  const t = d.tile(d.day);
  return `<span class="fav" style="width:${px}px;height:${px}px;background:${t.bg};border-radius:${px * 0.22}px"><span class="fm" style="font-size:${px * 0.8}px">${d.mark(t)}</span></span>`;
};

const header = (d: Dir, g: Ground, ui: string) => `
  <div class="hdr" style="background:${ui};color:${g.fg}">
    <span class="hm">${d.mark(g)}</span><span style="${fontOf(d)};font-size:17px">${d.word(g)}</span>
    <span class="crumb" style="color:${g.sub}">/ atlas / Overview</span>
  </div>`;

const row = (d: Dir) => `
<section class="row">
  <div class="info">
    <div class="num">${d.n}</div>
    <h2>${d.name}</h2>
    <p>${d.line}</p>
    <div class="sw">${d.pal.map(([n, h]) => `<span><i style="background:${h}"></i><b>${n}</b><em>${h}</em></span>`).join('')}</div>
    <p class="doubt">${d.doubt}</p>
  </div>
  ${panel(d, d.day)}
  ${panel(d, d.night)}
  <div class="small">
    <div class="favs">${favicon(d, 16)}${favicon(d, 32)}${favicon(d, 64)}</div>
    ${header(d, d.day, d.day.bg)}
    ${header(d, d.night, d.night.bg)}
  </div>
</section>`;

process.stdout.write(`<!doctype html><meta charset=utf-8><style>${fontCss}
*{box-sizing:border-box;margin:0}
body{background:#e9e6df;font-family:RHT;color:#1d1a17;padding:56px 56px 40px;width:1900px}
header{display:flex;justify-content:space-between;align-items:end;margin-bottom:28px}
h1{font-family:HG;font-weight:600;font-size:34px;letter-spacing:-0.02em}
.intro{font-size:15px;line-height:1.5;max-width:900px;color:#4a443d;margin-top:8px}
.cols{display:grid;grid-template-columns:330px 560px 560px 1fr;gap:14px;font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#7a7268;margin-bottom:8px}
.row{display:grid;grid-template-columns:330px 560px 560px 1fr;gap:14px;padding:14px 0;border-top:1px solid #cfc9bf}
.info{padding-right:10px}
.num{font-family:HG;font-weight:600;font-size:13px;color:#8a8278}
h2{font-family:HG;font-weight:600;font-size:21px;letter-spacing:-0.01em;margin:2px 0 6px}
.info p{font-size:13px;line-height:1.45;color:#3d3832}
.info p.doubt{margin-top:8px;color:#7a6f63;font-style:normal;font-size:12px}
.info p.doubt::before{content:"Doubt: ";font-weight:600}
.sw{display:flex;gap:10px;margin-top:10px}
.sw span{display:flex;flex-direction:column;font-size:10.5px;line-height:1.3}
.sw i{width:56px;height:30px;border-radius:3px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.08);margin-bottom:4px}
.sw b{font-weight:600}.sw em{font-style:normal;color:#8a8278}
.panel{border-radius:6px;padding:26px 30px;height:218px;display:flex;flex-direction:column;justify-content:space-between;overflow:hidden}
.lock{display:flex;align-items:center;gap:14px;font-size:52px;line-height:1}
.pm{width:56px;height:56px;display:inline-flex;font-size:56px}
.pm svg,.hm svg,.fm svg{width:100%;height:100%}
.hl{font-size:30px;line-height:1.08}
.glyph{width:1em;height:1em;display:flex;align-items:center;justify-content:center;line-height:1}
.tilemark{border-radius:.2em;font-size:.62em;width:1.6em;height:1.6em;letter-spacing:-.04em}
.pm .tilemark{font-size:34px}
.hm .tilemark{font-size:12px}
.fm .tilemark{font-size:inherit;background:none!important;width:1em;height:1em}
.floor{position:relative;display:inline-block;padding-bottom:.0em}
.floor::after{content:"";position:absolute;left:.07em;right:-.02em;bottom:-.06em;height:.085em;background:var(--ac)}
.oo{display:inline-block;width:1.1em;height:.54em;border:.094em solid;border-radius:1em;margin:0 .02em;vertical-align:-.012em}
.small{display:flex;flex-direction:column;gap:10px}
.favs{display:flex;align-items:end;gap:14px;height:72px;padding:4px 0}
.fav{display:inline-flex;align-items:center;justify-content:center;overflow:hidden}
.fm{width:1em;height:1em;display:inline-flex}
.fm .glyph{font-size:inherit}
.hdr{height:62px;border-radius:6px;display:flex;align-items:center;gap:8px;padding:0 16px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.08)}
.hm{width:22px;height:22px;display:inline-flex;font-size:22px}
.crumb{font-family:RHT;font-size:14px;margin-left:6px}
footer{margin-top:22px;font-size:13px;color:#6f675d;border-top:1px solid #cfc9bf;padding-top:14px}
</style>
<header><div><h1>Longroom · world, sheet 1: what the room is made of</h1>
<p class="intro">Ten worlds, started from material, light and color rather than a concept. Each one gets a palette, a typeface, a rough wordmark and the mark that fell out of it, on its day and night grounds, then at favicon (16, 32, 64) and app-header size. Rough on purpose: nothing here is drawn yet. Doubts are stated.</p></div>
<div style="font-size:13px;color:#7a7268;text-align:right">lr-world · 2026-12-12<br>for brand-lead's curation</div></header>
<div class="cols"><span>World</span><span>Day: paper ground</span><span>Night: ink ground</span><span>Favicon · app header</span></div>
${dirs.map(row).join('')}
<footer>Type: all open (OFL), from Fontsource: Fraunces, EB Garamond, Schibsted Grotesk, Instrument Sans, Gloock, Spectral, Instrument Serif, Host Grotesk, Hanken Grotesk, Familjen Grotesk; Red Hat Text stays the UI face throughout. Marks are first sketches in SVG.</footer>
`);

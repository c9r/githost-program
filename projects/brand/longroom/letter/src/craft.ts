// Crafted boards for the letter route. usage: node src/craft.ts [A|G|family|all]
import { appCSS, appHeader, bannerWord, favicon, hero, heroMark, narrowHeader, readme, tabs, type Theme } from './apps.ts';
import { dataPng, fontCSS, rasterize, render } from './board.ts';
import { IS, markSvg, OOs, PAL, SIZE, tileSvg, wordGeom, wordSvg, type DirKey } from './ident.ts';
import { countersD, oParts, toD } from './oo.ts';

const STORY: Record<DirKey, { title: string; name: string; line: string; story: string[]; rules: string[] }> = {
  A: {
    title: 'A · The long o',
    name: 'One room',
    line: 'Two o’s run into one. The wall between them is gone, and the room is long.',
    story: [
      'Longroom has three o’s, and two of them sit together. The wordmark runs those two into one letter: a single contour around a single counter, still showing the two o’s it came from. It is drawn from Instrument Sans’s own o, so it has the face’s contrast, overshoot and weight, and at 14px it still reads as “oo”.',
      'That is the whole idea, and the story for the brand book: a program’s record was two rooms, the people’s and the agents’, and Longroom takes the wall down. Each agent has a window; the long o is the room.',
      'The mark is the long o alone, drawn as a ring of light: ember on paper, apricot on night. Its counter always stays open. The room is the space inside, not a shape poured into it.',
    ],
    rules: [
      'The long o is a letter, never a frame: don’t put things inside it, and don’t stretch it.',
      'The long o is never filled. Light is the ring’s color (ember by day, apricot by night), not something poured into the counter.',
      'The wordmark is always set from the drawing, never typed. In running text, write Longroom; on disk and in commands, longroom.',
    ],
  },
  G: {
    title: 'G · The shared wall',
    name: 'Two rooms, one wall',
    line: 'Two o’s that share a wall: ꝏ, a letter Latin already had.',
    story: [
      'Scribes had a letter for two o’s sharing a wall: ꝏ (U+A74F). This drawing is a modern sans one, built from Instrument Sans’s o, with no manuscript costume. In the word it reads simply as “oo”, set close. Alone, it is a mark nobody else has: two rooms side by side, with one wall between them.',
      'The story: people and agents each keep their own room, their own context and their own work, and share one wall, which is the record. Neither owns the other. Each sees through to the other.',
      'The light lives in the word: both rooms of the wordmark’s ꝏ are lit on the front page and the README banner. The front page leads with the wordmark itself, large, rather than the glyph alone. Alone and large, with both rooms lit, the ꝏ turns into a face, goggles or a snout; in the word it never does.',
    ],
    rules: [
      'The shared wall is exactly one stroke: never two, and never a gap. That stroke is the idea.',
      'The light fills both rooms or neither, never one: the rooms are equal. It fills them only in the wordmark. The ꝏ alone goes unlit at large sizes, and in Apricot on night at icon size.',
      'The wordmark is always set from the drawing. In running text, write Longroom; on disk and in commands, longroom.',
    ],
  },
};

function construction(dir: DirKey) {
  const f = IS[600];
  const p = oParts(f, SIZE);
  const oo = OOs[dir][600];
  const cw = p.w - 2 * p.side;
  const spread = dir === 'A' ? cw * 0.74 : p.w - p.side;
  const o1 = toD(p.outer) + toD(p.counters);
  const ghost = `<path d="${o1}" fill="none" stroke="#e0531f" stroke-width=".5" stroke-dasharray="2 1.5"/><path d="${o1}" transform="translate(${spread})" fill="none" stroke="#e0531f" stroke-width=".5" stroke-dasharray="2 1.5"/>`;
  return `<svg viewBox="${p.lsb - 6} ${-p.w * 1.05 - 8} ${p.w + spread + 12} ${p.w * 1.05 + 16}" style="height:230px;width:auto;display:block"><path d="${oo.d}" fill="#141316" opacity=".1"/>${ghost}<path d="${oo.d}" fill="none" stroke="#141316" stroke-width=".7"/></svg>`;
}

function identityBoard(dir: DirKey) {
  const s = STORY[dir];
  const d = PAL.day, n = PAL.night;
  const ladder = [96, 48, 28, 19, 14].map((h) => `<div class="lad"><span>${h}px</span>${wordSvg(dir, d.ink, h)}</div>`).join('');
  const ladderN = [48, 19, 14].map((h) => `<div class="lad"><span>${h}px</span>${wordSvg(dir, n.ink, h)}</div>`).join('');
  const sw = (name: string, v: string, note: string, dark = false) => `<div class="sw"><i style="background:${v};${dark ? '' : 'box-shadow:inset 0 0 0 1px #0001'}"></i><b>${name}</b><code>${v}</code><span>${note}</span></div>`;
  const favs = [128, 64, 32, 16].map((px) => `<div class="fv"><div>${favicon(dir, px, 'day')}</div><span>${px}</span></div>`).join('');
  const z = (t: 'day' | 'night') => { const bg = t === 'day' ? '#ffffff' : '#2e2c30'; return `<img class="z16" src="${dataPng(rasterize(`${dir}-fav16-${t}`, favicon(dir, 16, t), 16, bg))}">`; };
  const zoom16 = `${z('day')}${z('night')}`;
  return `<!doctype html><meta charset="utf-8"><style>${fontCSS()}${css}</style>
<div class="b">
  <header class="bh"><div><div class="kick">Longroom · the letter route · crafted</div><h1>${s.title}</h1><p class="lede">${s.line}</p></div>
  <div class="hw">${bannerWord(dir, 'day', 150)}</div></header>
  <section class="g3">
    <div class="pan" style="background:${d.ground}">${wordSvg(dir, d.ink, 96)}<small>Wordmark, day · ink on paper</small></div>
    <div class="pan" style="background:${n.ground}">${wordSvg(dir, n.ink, 96)}<small style="color:${n.muted}">Wordmark, night · paper on night</small></div>
  </section>
  <section class="g2">
    <div class="txt"><h2>${s.name}</h2>${s.story.map((x) => `<p>${x}</p>`).join('')}</div>
    <div class="cons"><h3>Construction</h3>${construction(dir)}<p class="cap">Drawn from the face’s own o (dashed): ${dir === 'A' ? 'two o’s set closer than their counters are wide; the outer contours joined, the counters joined into one room, the waist eased.' : 'two o’s set one side-stroke apart, so the inner sides coincide in one wall; the crotches eased.'} The contrast and overshoot are the face’s.</p></div>
  </section>
  <section class="g2">
    <div><h3>Sizes · day</h3>${ladder}</div>
    <div><h3>Sizes · night</h3><div class="nbox" style="background:${n.ground}">${ladderN}</div>
      <h3 style="margin-top:28px">Mark</h3><div class="marks">
        <div class="mk" style="background:${d.ground}">${heroMark(dir, 'day', 120)}</div>
        <div class="mk" style="background:${n.ground}">${heroMark(dir, 'night', 120)}</div>
        <div class="mk" style="background:${d.ground}">${markSvg(dir, d.ink, 120, { weight: 600 })}</div>
      </div></div>
  </section>
  <section class="g2">
    <div><h3>App icon and favicon</h3><div class="favs">${favs}${zoom16}</div><p class="cap">A night tile with the mark in Apricot light, as lr-world’s rule has it (light at icon size is a solid on dark), so one tile holds on light and dark tabs. At 16px the mark is drawn by hand on the pixel grid, keeping ${dir === 'A' ? 'the waist: a notch outside, a cusp inside' : 'the wall: two pixels, the same as the sides'}, so it still reads as two o’s (shown 1:1, then at 8× on a light and a dark tab).</p></div>
    <div><h3>Palette · lr-world’s light, Apricot</h3><div class="pal">
      ${sw('Paper', d.ground, 'day ground')}${sw('Ink', d.ink, 'type and mark, day', true)}${sw('Apricot glow', d.light, 'planes of light: the rooms, by day and night')}${sw('Apricot mark', d.ember, 'graphics on paper, ≥3:1', true)}${sw('Apricot text', d.emberText, 'eyebrows and links on paper, ≥4.5:1', true)}
      ${sw('Night', n.ground, 'night ground', true)}${sw('Night ink', n.ink, 'type and mark, night')}${sw('Night surface', n.surface, 'cards and the icon tile', true)}
    </div><p class="cap">The neutrals and the lights are lr-world’s, so all four routes read as one system with different marks. I use Apricot rather than Honey because the oo is a ring: at ring weight on paper, Honey’s mark tone reads brown, while Apricot’s holds and keeps today’s clay. One light per surface, with a hard edge and never a gradient.</p></div>
  </section>
  <section class="g2">
    <div><h3>Type</h3><div class="ty"><div class="t1">Instrument Sans 600</div><div class="t2">Every agent has a window.</div><div class="t3">Red Hat Text stays the UI and body face. It is in the product today and reads well at 14px.</div><div class="t4">JetBrains Mono · git clone https://&lt;host&gt;/ines/field-study</div></div>
    <p class="cap">Instrument Sans 600 (OFL), as in lr-world’s system: precise and contemporary, with a round o to build the oo from. It is for display and headlines, and the wordmark is drawn from it.</p></div>
    <div><h3>Rules</h3><ul>${s.rules.map((r) => `<li>${r}</li>`).join('')}</ul></div>
  </section>
</div>`;
}

function appsBoard(dir: DirKey, t: Theme) {
  const s = STORY[dir];
  const bg = t === 'day' ? '#ebe7df' : '#1a1817';
  const fg = t === 'day' ? '#2a2622' : '#e8e3dc';
  return `<!doctype html><meta charset="utf-8"><style>${fontCSS()}${css}${appCSS}body{background:${bg};color:${fg}}.cap{color:${t === 'day' ? '#5d5852' : '#b8b1a7'}}</style>
<div class="b" style="width:1440px">
  <header class="bh"><div><div class="kick">Longroom · the letter route · ${t === 'day' ? 'day' : 'night'}</div><h1>${s.title}, in use</h1></div></header>
  <h3>Front page · 1440 wide</h3>${hero(dir, t)}
  <h3>App header · real size, the product’s own chrome</h3>${appHeader(dir, t)}
  <div class="g2" style="margin-top:28px;grid-template-columns:auto 1fr;align-items:start">
    <div><h3>Narrow header · mark only</h3>${narrowHeader(dir, t)}<h3 style="margin-top:28px">Browser tabs · favicon 16px, 1:1</h3>${tabs(dir, t)}</div>
    <div><h3>README header</h3>${readme(dir, t)}</div>
  </div>
</div>`;
}

function familyBoard() {
  const d = PAL.day, n = PAL.night;
  return `<!doctype html><meta charset="utf-8"><style>${fontCSS()}${css}</style>
<div class="b">
  <header class="bh"><div><div class="kick">Longroom · the letter route</div><h1>The oo, one family, two characters</h1><p class="lede">Three designers reached the oo on their own: it is the name’s most distinctive feature. The letter route draws it two ways, from one face.</p></div></header>
  <section class="g2">
    ${(['A', 'G'] as DirKey[]).map((k) => `<div class="fam"><div class="pan tall" style="background:${d.ground}">${heroMark(k, 'day', 170)}</div><div class="pan" style="background:${n.ground}">${bannerWord(k, 'night', 64)}</div><h2>${STORY[k].title}</h2><p>${STORY[k].line}</p></div>`).join('')}
  </section>
  <section class="g2"><div class="txt"><p><b>A is one room:</b> the wall between the o’s is taken down. It is the simpler of the two, and closer to the name’s literal sense: a long room.</p></div><div class="txt"><p><b>G is two rooms with one wall:</b> people and agents, each with their own room, sharing the record between them. It is the more ownable mark. Alone, it is a letter no one else uses.</p></div></section>
  <section><h3>In the product header: at its brand size today, and at 14px type</h3>
    ${[19, 13].map((hh) => `<div class="row14" style="margin-bottom:10px">${(['A', 'G'] as DirKey[]).map((k) => `<div class="h14" style="background:${PAL.product.chromeDay}">${wordSvg(k, d.ink, hh)}</div><div class="h14" style="background:${PAL.product.chromeNight}">${wordSvg(k, n.ink, hh)}</div>`).join('')}<div class="h14" style="background:${PAL.product.chromeDay};font-family:'Instrument Sans';font-weight:600;font-size:${hh === 19 ? 20.6 : 14}px;color:${d.ink}">Longroom</div></div>`).join('')}
    <p class="cap">Left to right: A by day, A by night, G by day, G by night, then the face set plainly. Top row: 19px from cap to descender, the height of the brand in the product header today. Bottom row: the same at 14px type. G reads as plain “oo” at both sizes. At 14px, A’s waist is down to a pixel and it reads as one wide o, the risk brand-lead named.</p></section>
</div>`;
}

const css = `
*{margin:0;box-sizing:border-box}body{background:#ebe7df;font-family:'Red Hat Text';color:#2a2622}
.b{width:1680px;padding:72px 80px 80px;display:flex;flex-direction:column;gap:44px}
.bh{display:flex;justify-content:space-between;align-items:flex-end;gap:40px}
.kick{font-size:15px;letter-spacing:.06em;text-transform:uppercase;color:#8a8279;margin-bottom:10px}
h1{font-family:'Instrument Sans';font-weight:500;font-size:56px;letter-spacing:-.02em;line-height:1.05}
.lede{font-size:22px;line-height:1.45;color:#4a443d;margin-top:14px;max-width:760px}
h2{font-family:'Instrument Sans';font-weight:500;font-size:34px;letter-spacing:-.015em;margin-bottom:12px}
h3{font-family:'Instrument Sans';font-weight:500;font-size:17px;color:#8a8279;letter-spacing:.02em;margin:6px 0 14px}
.g3{display:grid;grid-template-columns:1fr 1fr;gap:20px}.g2{display:grid;grid-template-columns:1fr 1fr;gap:56px}
.pan{height:280px;border-radius:6px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:26px;position:relative}.pan small{position:absolute;bottom:16px;left:20px;font-size:13px;color:#8a8279}
.pan.tall{height:340px}
.txt p{font-size:19px;line-height:1.6;margin-bottom:14px;max-width:720px}
.cons{background:#fbfaf7;border-radius:6px;padding:24px 28px}.cap{font-size:15.5px;line-height:1.5;color:#5d5852;margin-top:14px;max-width:720px}
.lad{display:flex;align-items:center;gap:22px;padding:10px 0;border-bottom:1px solid #0001}.lad span{width:48px;font-size:13px;color:#8a8279}
.nbox{border-radius:6px;padding:10px 22px}.nbox .lad{border-color:#fff1}
.marks{display:flex;gap:14px}.mk{flex:1;height:200px;border-radius:6px;display:grid;place-items:center}
.favs{display:flex;gap:26px;align-items:flex-end}.fv{display:flex;flex-direction:column;align-items:center;gap:8px;font-size:13px;color:#8a8279}
.z16{width:128px;height:128px;image-rendering:pixelated;display:block}
.pal{display:grid;grid-template-columns:1fr 1fr;gap:10px 24px}.sw{display:grid;grid-template-columns:44px 110px 80px 1fr;align-items:center;gap:10px;font-size:14px}.sw i{width:44px;height:44px;border-radius:6px;display:block}.sw code{font-family:'JetBrains Mono';font-size:12.5px;color:#5d5852}.sw span{color:#6d675f;font-size:13px}
.ty{background:#fbfaf7;border-radius:6px;padding:26px 30px;display:flex;flex-direction:column;gap:12px}.t1{font-size:14px;color:#8a8279}.t2{font-family:'Instrument Sans';font-weight:600;font-size:48px;letter-spacing:-.025em}.t3{font-size:17px;line-height:1.5}.t4{font-family:'JetBrains Mono';font-size:14px;color:#5d5852}
ul{padding-left:20px}li{font-size:18px;line-height:1.55;margin-bottom:10px}
.fam{display:flex;flex-direction:column;gap:14px}.fam .pan{height:200px}.fam .pan.tall{height:340px}.fam p{font-size:19px;line-height:1.5}
.row14{display:flex;gap:12px}.h14{height:56px;padding:0 22px;display:flex;align-items:center;border-radius:4px}
`;

const which = process.argv[2] ?? 'all';
for (const dir of ['A', 'G'] as DirKey[]) {
  if (which !== 'all' && which !== dir) continue;
  render(`${dir}1-identity`, identityBoard(dir), 1680, 3400, 1);
  render(`${dir}2-in-use-day`, appsBoard(dir, 'day'), 1700, 2600, 1, true, '#ebe7df');
  render(`${dir}3-in-use-night`, appsBoard(dir, 'night'), 1700, 2600, 1, true, '#1a1817');
}
if (which === 'all' || which === 'family') render('L0-family', familyBoard(), 1680, 1800, 1);
void countersD; void wordGeom;

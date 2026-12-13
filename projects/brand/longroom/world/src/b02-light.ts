// Board 02: the light. Neutrals, three lights with exact day/night values and measured contrast, and type.
import { head, pixel, pixelScript, wordSvg, favicon16 } from './apps.ts';
import { N, LIGHTS, stand, svg, tile, contrast, type Light } from './marks.ts';

const cr = (a: string, b: string) => contrast(a, b).toFixed(1);
const sw = (hex: string, name: string, note: string, dark = false) => `<div style="display:flex;flex-direction:column;gap:4px;width:118px">
  <div style="height:58px;border-radius:4px;background:${hex};box-shadow:inset 0 0 0 1px ${dark ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.07)'}"></div>
  <div style="font-size:12.5px;font-weight:600">${name}</div><div style="font-size:12px;color:${N.ink2};font-family:ui-monospace,Menlo,monospace">${hex}</div><div style="font-size:11.5px;color:${N.ink2}">${note}</div></div>`;

/** A small study: the light falling as a plane, the figure standing on it, a line of text and a link. */
function study(L: Light, m: 'day' | 'night') {
  const d = m === 'day';
  const bg = d ? N.day : N.night, ink = d ? N.ink : N.nink, ink2 = d ? N.ink2 : N.nink2;
  const fig = d ? N.ink : N.nink, plane = L.glow;
  const link = d ? L.text : L.glow;
  return `<div style="position:relative;height:200px;background:${bg};border-radius:6px;overflow:hidden;box-shadow:0 0 0 1px ${d ? N.line : 'transparent'}">
    <div style="position:absolute;left:22px;top:20px;font-family:RHT;font-weight:600;font-size:11.5px;white-space:nowrap;color:${link}">The source of truth</div>
    <div style="position:absolute;left:22px;top:42px;font-family:IS;font-weight:600;font-size:21px;line-height:1.05;letter-spacing:-0.02em;color:${ink};width:150px">Longroom is the room.</div>
    <div style="position:absolute;left:22px;top:112px;font-family:RHT;font-size:12.5px;color:${ink2}">Read the <span style="color:${link};text-decoration:underline">decision log</span></div>
    <div style="position:absolute;left:22px;top:140px;padding:6px 10px;border-radius:3px;background:${d ? L.wash : L.nwash};font-size:11px;color:${ink}">Guidance changed</div>
    <div style="position:absolute;right:30px;bottom:36px;width:22px;height:78px;border-radius:11px;background:${fig}"></div>
    <div style="position:absolute;right:0;bottom:0;width:82px;height:30px;background:${plane}"></div>
  </div>`;
}

function lightCol(L: Light, rec: boolean) {
  const lumen = L.name === 'Lumen';
  const rows = lumen
    ? [sw(L.glow, 'glow', `a ground: ink on it ${cr(N.ink, L.glow)}:1 · on night ${cr(L.glow, N.night)}:1`), sw(L.wash, 'wash', 'day highlight'), sw(L.nwash, 'night wash', 'night highlight', true)]
    : [sw(L.glow, 'glow', `on night ${cr(L.glow, N.night)}:1 · planes by day`), sw(L.mark, 'mark', `on day ${cr(L.mark, N.day)}:1 · graphics`), sw(L.text, 'text', `on day ${cr(L.text, N.day)}:1 · links`), sw(L.wash, 'wash', 'day highlight'), sw(L.nwash, 'night wash', 'night highlight', true)];
  const fav = favicon16(L);
  return `<div style="background:${N.day};border-radius:8px;padding:24px;box-shadow:0 0 0 1px ${N.line}">
    <div style="display:flex;justify-content:space-between;align-items:baseline"><div style="font-family:IS;font-weight:600;font-size:26px;letter-spacing:-0.015em">${L.name}</div>${rec ? `<div class="lab" style="color:${L.text}">Recommended</div>` : '<div class="lab">For other routes</div>'}</div>
    <p class="cap" style="margin:6px 0 16px;min-height:40px">${L.story}</p>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">${study(L, 'day')}${study(L, 'night')}</div>
    <div style="display:flex;flex-wrap:wrap;gap:12px 10px;margin-top:16px">${rows.join('')}</div>
    <div style="display:flex;align-items:center;gap:14px;margin-top:16px">${pixel(fav, 16, 48)}${pixel(fav, 32, 32)}${pixel(fav, 16, 16)}<span class="cap">favicon: 16px true pixels (×3), 32, and 16 at size</span></div>
  </div>`;
}

const neutral = (title: string, items: [string, string, string][], dark: boolean) =>
  `<div><div class="lab" style="margin-bottom:10px">${title}</div><div style="display:flex;gap:10px">${items.map(([h, n, note]) => sw(h, n, note, dark)).join('')}</div></div>`;

process.stdout.write(`${head(N.day2, 1800)}
<div class="lab">Longroom · world · 02</div>
<div class="bt" style="margin-top:10px">The light: warmth comes from light, not from wood</div>
<p class="bi">A luminous, precise, warm room is made of two things: surfaces with almost no color, and light with a great deal of it. So the neutrals are near-white and near-black, with no beige and no paneling, and all the warmth is in one light that falls across them as a flat plane with a crisp edge. Never a gradient, glow or haze. The oak survives as the color of the light that comes through it. There are three lights here, with exact values, so any route can borrow one. Every pair that carries meaning is measured.</p>
<div style="display:flex;gap:56px;margin-top:34px">
  ${neutral('Neutrals · day', [[N.day, 'ground', `ink ${cr(N.ink, N.day)}:1`], [N.day2, 'surface', 'panels, code'], [N.line, 'line', 'rules, borders'], [N.ink, 'ink', 'text, primary button'], [N.ink2, 'ink 2', `on ground ${cr(N.ink2, N.day)}:1`]], false)}
  ${neutral('Neutrals · night', [[N.night, 'ground', `text ${cr(N.nink, N.night)}:1`], [N.night2, 'surface', 'panels, code', ], [N.nline, 'line', 'rules, borders'], [N.nink, 'text', 'text, primary button'], [N.nink2, 'text 2', `on ground ${cr(N.nink2, N.night)}:1`]], true)}
</div>
<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:22px;margin-top:36px">${lightCol(LIGHTS.honey, true)}${lightCol(LIGHTS.apricot, false)}${lightCol(LIGHTS.lumen, false)}</div>
<div style="display:grid;grid-template-columns:1.05fr 1fr;gap:40px;margin-top:40px">
  <div><div class="lab" style="margin-bottom:12px">How the light behaves</div>
  <ol class="cap" style="font-size:15px;line-height:1.55;padding-left:20px;display:flex;flex-direction:column;gap:8px;color:${N.ink}">
    <li><b>One light per surface.</b> A page has one plane of light, and it's the only warm thing there. Everything else is ink on near-white, or white on near-black.</li>
    <li><b>The light is a plane with a hard edge,</b> usually a floor: a band at the foot of a page, under a hero, under a README header. Never a gradient, a glow, a blur or a haze. That precision is what makes it feel like now and not like candlelight.</li>
    <li><b>By day the glow is for planes,</b> and lines and small graphics use the deep <i>mark</i> tone (3:1 or more), with text in the <i>text</i> tone (4.5:1 or more). <b>By night the glow does everything,</b> at 7:1 or more. Lumen is a ground only. It never draws a line on white.</li>
    <li><b>Washes are for state,</b> such as "guidance changed" and "someone else is editing this". A wash is pale enough to sit behind ink text, and never decoration.</li>
    <li><b>At 16px, light is a solid on dark.</b> Brown goes muddy as a thin line on paper, so the favicon is always the night tile with a white figure on a solid floor of glow. It holds in light and dark browsers alike.</li>
  </ol></div>
  <div><div class="lab" style="margin-bottom:12px">Type</div>
    <div style="background:${N.day};border-radius:8px;padding:26px 28px;box-shadow:0 0 0 1px ${N.line}">
      <div style="font-family:IS;font-weight:600;font-size:46px;letter-spacing:-0.025em;line-height:1.02">Every agent has a window.<br>Longroom is the room.</div>
      <div style="display:flex;gap:28px;margin-top:20px">
        <div style="flex:1"><div class="lab">Display · Instrument Sans 600</div><p class="cap" style="margin-top:6px">Precise and slightly narrow, with a real voice in its g and r. It reads as contemporary software without being a default. Used for the wordmark (drawn from it), headlines and page titles, tracked −1% to −3% as size grows.</p></div>
        <div style="flex:1"><div class="lab">Text and UI · Red Hat Text</div><p class="cap" style="margin-top:6px;font-family:RHT">Unchanged from the product. The status, plans and decision logs you keep so agents don't lose the thread, in one repository.</p></div>
      </div>
      <div style="display:flex;gap:26px;margin-top:22px;align-items:center">${wordSvg('day', 40)}<span style="padding:14px 22px;background:${N.night};border-radius:6px">${wordSvg('night', 40)}</span></div>
    </div>
    <p class="cap" style="margin-top:10px">Both are open (OFL) and loaded from Fontsource.</p>
  </div>
</div>
${pixelScript}`);

// Board 03: the mark, "standing in the light". Large, construction, sizes, favicon, app icon, wordmark.
import { head, pixel, pixelScript, markSvg, wordSvg, iconSvg, favicon16 } from './apps.ts';
import { N, LIGHTS, stand } from './marks.ts';

const H = LIGHTS.honey;
const panel = (bg: string, inner: string, h = 420) => `<div style="background:${bg};border-radius:8px;height:${h}px;display:flex;align-items:center;justify-content:center;box-shadow:0 0 0 1px ${bg === N.day ? N.line : 'transparent'}">${inner}</div>`;

const construction = `<svg viewBox="-14 -6 128 112" width="420" height="368">
  <defs><pattern id="g" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M10 0H0V10" fill="none" stroke="${N.line}" stroke-width=".3"/></pattern></defs>
  <rect x="0" y="0" width="100" height="100" fill="url(#g)"/>
  <g opacity=".9">${stand(N.ink, H.mark)}</g>
  <g fill="none" stroke="${H.text}" stroke-width=".35" font-family="RHT" font-size="3.6">
    <path d="M18 3h20M18 2v2M38 2v2"/><text x="28" y="1.6" fill="${H.text}" stroke="none" text-anchor="middle">20 · the figure</text>
    <path d="M94 73v19M93 73h2M93 92h2"/><text x="96" y="84" fill="${H.text}" stroke="none">19</text>
    <path d="M18 97h72M18 96v2M90 96v2"/><text x="54" y="102.5" fill="${H.text}" stroke="none" text-anchor="middle">72 · the floor runs long</text>
    <path d="M42 69.5v3.5M41 69.5h2M41 73h2"/><text x="44" y="72.6" fill="${H.text}" stroke="none">3.5 seam</text>
    <path d="M40 16h6M40 27h6"/><text x="47" y="23" fill="${H.text}" stroke="none">8 × 11 window</text>
    <path d="M8 8v61.5M7 8h2M7 69.5h2"/><text x="6.5" y="40" fill="${H.text}" stroke="none" text-anchor="end">61.5</text>
  </g></svg>`;

const ladder = (m: 'day' | 'night') => [128, 64, 40, 32, 24, 20, 16].map(px => `<div style="display:flex;flex-direction:column;align-items:center;gap:8px;justify-content:end">${markSvg(m, px)}<span style="font-size:11px;color:${m === 'day' ? N.ink2 : N.nink2}">${px}</span></div>`).join('');

const small = (o: boolean) => o ? favicon16() : iconSvg(false);

process.stdout.write(`${head(N.day2, 1800)}
<div class="lab">Longroom · world · 03</div>
<div class="bt" style="margin-top:10px">The mark: standing in the light</div>
<p class="bi">A figure stands on a long floor of light. The figure is round at both ends, like the people and agents who work in the room, and it carries one window, lit with the room's own light: every agent has a window, and Longroom is the room. The floor is the light that runs the length of the room, and of the program: long horizons, room for many. A seam of air separates them, so the figure stands rather than grows out of the floor. Read together, the two make an L. It's simple enough to draw from memory after one look: a pill on a plank of light.</p>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:22px;margin-top:34px">
  ${panel(N.day, markSvg('day', 300))}
  ${panel(N.night, markSvg('night', 300))}
</div>
<div style="display:grid;grid-template-columns:460px 1fr;gap:40px;margin-top:40px;align-items:start">
  <div><div class="lab" style="margin-bottom:10px">Construction, on a 100-unit square</div>${construction}
  <p class="cap" style="margin-top:6px">The figure and the floor are nearly the same weight (20 and 19), so neither is the decoration. The floor is 3.6 figures long: long enough to read as a run of light, short enough that the mark stays square.</p></div>
  <div>
    <div class="lab" style="margin-bottom:12px">Sizes, day and night. Below 48px the window closes; from 24px down, the small drawing takes over</div>
    <div style="display:flex;gap:34px;align-items:end;background:${N.day};padding:24px;border-radius:8px;box-shadow:0 0 0 1px ${N.line}">${ladder('day')}</div>
    <div style="display:flex;gap:34px;align-items:end;background:${N.night};padding:24px;border-radius:8px;margin-top:12px">${ladder('night')}</div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:28px;margin-top:28px">
      <div><div class="lab" style="margin-bottom:10px">Favicon and app icon</div>
        <div style="display:flex;gap:18px;align-items:end">
          ${pixel(small(true), 16, 64)}${pixel(small(false), 16, 64)}
          <span style="display:flex;flex-direction:column;gap:6px;align-items:center">${iconSvg(true).replace('<svg ', '<svg width="32" height="32" ')}<span style="font-size:11px;color:${N.ink2}">32</span></span>
          <span style="display:flex;flex-direction:column;gap:6px;align-items:center">${iconSvg(false).replace('<svg ', '<svg width="96" height="96" ')}<span style="font-size:11px;color:${N.ink2}">app icon</span></span>
        </div>
        <p class="cap" style="margin-top:10px">The 16px favicon, shown in true pixels: on the left the pixel drawing, placed on the grid (a figure of 3 by 8, a one-pixel seam, a floor of 10 by 3), and next to it the app icon squeezed down, for comparison. On the grid the light stays a solid at 16px rather than a brown hairline. The icon is always the night tile, in light and dark browsers alike.</p></div>
      <div><div class="lab" style="margin-bottom:10px">The wordmark: the mark is its L</div>
        <div style="background:${N.day};border-radius:8px;padding:22px;box-shadow:0 0 0 1px ${N.line}">${wordSvg('day', 64)}</div>
        <div style="background:${N.night};border-radius:8px;padding:22px;margin-top:10px">${wordSvg('night', 64)}</div>
        <p class="cap" style="margin-top:10px">Instrument Sans 600, tracked −1.2%. The L is redrawn as the mark, with the font's stem for the figure and its foot for the floor, which runs on a little under the o. There's no separate lockup, because the mark already stands at the head of the name. Used alone, the mark is the L lifted out of the word, and gains its window, which at text sizes would only be a speck.</p></div>
    </div>
  </div>
</div>
${pixelScript}`);

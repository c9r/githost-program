// Board 04: in use. Hero, app header, README header and favicon, day and night, in honey light.
import { head, hero, appHeader, readme, tabs, pixelScript } from './apps.ts';
import { N } from './marks.ts';

const scaled = (html: string, w: number, h: number, s: number) =>
  `<div style="width:${w * s}px;height:${h * s}px;overflow:hidden;border-radius:6px;box-shadow:0 0 0 1px ${N.line}"><div style="transform:scale(${s});transform-origin:0 0">${html}</div></div>`;

process.stdout.write(`${head(N.day2, 1800)}
<div class="lab">Longroom · world · 04</div>
<div class="bt" style="margin-top:10px">In use: the page stands on a floor of light</div>
<p class="bi">The front page is the mark at the scale of a room: one upright standing on a band of honey light that runs to the edge of the page. Everything else is the product's own paper and ink, with Instrument Sans for display and Red Hat Text for reading. The light is the only warm thing on the page, so it's what you remember.</p>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-top:36px">
  <div><div class="lab" style="margin-bottom:10px">Front page · day</div>${scaled(hero('day'), 1440, 860, 0.575)}</div>
  <div><div class="lab" style="margin-bottom:10px">Front page · night</div>${scaled(hero('night'), 1440, 860, 0.575)}</div>
</div>
<div style="margin-top:40px" class="lab">App header at 1:1, the product's own as it stands on githost main: only the brand and the selected tab's underline change</div>
<div style="display:flex;flex-direction:column;gap:16px;margin-top:12px">${appHeader('day', 1656)}${appHeader('night', 1656)}</div>
<div style="display:grid;grid-template-columns:820px 1fr;gap:28px;margin-top:40px;align-items:start">
  <div><div class="lab" style="margin-bottom:10px">README header, on a code host's light and dark themes</div>
    <div style="display:flex;flex-direction:column;gap:16px">${readme('day')}${readme('night')}</div></div>
  <div><div class="lab" style="margin-bottom:10px">Favicon at true 16px, in light and dark browsers</div>
    <div style="display:flex;flex-direction:column;gap:18px">${tabs('day')}${tabs('night')}</div>
    <p class="cap" style="margin-top:16px;max-width:720px">One favicon for both: the night tile, with a white figure on a honey floor. Brown goes muddy at 16px when it's a thin line on paper. Here the honey is a solid plane on near-black, so it stays lit. At 16px it's drawn on the pixel grid (a figure of 3 by 8, a one-pixel seam, a floor of 10 by 3), and the window closes.</p>
  </div>
</div>
${pixelScript}`);

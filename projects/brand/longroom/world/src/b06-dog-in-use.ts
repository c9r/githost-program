// Board 06: the long dog in use. Front page day and night, app header, README banner, icon.
import { K, DOG, hero, appHeader, readme, iconSvg, dogSvg, word, fonts } from './dogapps.ts';

const scaled = (html: string, w: number, h: number, s: number) =>
  `<div style="width:${w * s}px;height:${h * s}px;overflow:hidden;border-radius:6px;box-shadow:0 0 0 1px #ddd5c6"><div style="transform:scale(${s});transform-origin:0 0">${html}</div></div>`;

process.stdout.write(`<!doctype html><meta charset=utf-8><style>${fonts}
*{margin:0;box-sizing:border-box}body{width:1800px;background:${K.paper2};color:${K.ink};font-family:RHT;padding:64px 72px}
.lab{font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#8d867a;font-weight:600}
.cap{font-size:15px;line-height:1.5;color:${K.ink2}}
</style>
<div class="lab">Longroom · world · 06</div>
<div style="font-family:BG;font-weight:800;font-size:44px;letter-spacing:-0.025em;margin-top:10px">In use</div>
<p class="cap" style="max-width:1000px;margin-top:10px;font-size:17px">The product keeps its layout and its paper and ink. The dog arrives in three places: the corner of every page, as an icon; the front page, where it runs the width of the screen under the headline; and the README, where it's as long as the banner. Everything else is quiet, so the dog is what you remember.</p>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-top:34px">
  <div><div class="lab" style="margin-bottom:10px">Front page · day</div>${scaled(hero('day'), 1440, 860, 0.575)}</div>
  <div><div class="lab" style="margin-bottom:10px">Front page · night</div>${scaled(hero('night'), 1440, 860, 0.575)}</div>
</div>
<div class="lab" style="margin-top:40px">App header at 1:1, the product's own as it stands on githost main; only the brand changes</div>
<div style="display:flex;flex-direction:column;gap:16px;margin-top:12px">${appHeader('day', 1656)}${appHeader('night', 1656)}</div>
<div style="display:grid;grid-template-columns:820px 1fr;gap:40px;margin-top:40px;align-items:start">
  <div><div class="lab" style="margin-bottom:10px">README header, on a code host's light and dark themes</div>
    <div style="display:flex;flex-direction:column;gap:16px">${readme('day')}${readme('night')}</div></div>
  <div>
    <div class="lab" style="margin-bottom:12px">App icon and favicon</div>
    <div style="display:flex;gap:22px;align-items:end">${iconSvg(DOG.cobalt, 180)}${iconSvg(DOG.cobalt, 64)}${iconSvg(DOG.cobalt, 32)}${iconSvg(DOG.cobalt, 16)}</div>
    <p class="cap" style="margin-top:14px;max-width:640px">The dog's head looks into its tile from the left, as if the rest of it is still in the room. The favicon is the same drawing for now. A pixel-placed 16px version is a craft step for the end, once the dog is chosen.</p>
    <div class="lab" style="margin:40px 0 12px">Waiting, and empty states</div>
    <div style="background:${K.paper};border-radius:6px;padding:28px;box-shadow:0 0 0 1px #ddd5c6">
      ${dogSvg(DOG.paper, 80, { len: 300, sleep: true, seed: 9 })}
      <p style="font-size:15px;margin-top:14px">No pull requests yet. The dog will wake you when there's one.</p>
    </div>
    <div class="lab" style="margin:40px 0 12px">A sticker</div>
    <div style="display:inline-block;background:${K.cobalt};border-radius:22px;padding:22px 26px 14px;box-shadow:0 0 0 6px #fff, 0 4px 14px rgba(0,0,0,.18);transform:rotate(-3deg)">
      <div style="display:flex;align-items:center;gap:12px">${word(K.paper, 40)}</div>
      ${dogSvg(DOG.cobalt, 90, { len: 360, seed: 11 })}
    </div>
  </div>
</div>`);

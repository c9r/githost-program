// Shared board chrome and the applications: hero, app header, README header, browser tab, app icon.
import { N, LIGHTS, stand, svg, tile, type Light } from './marks.ts';
import { fontUrl } from './type.ts';
import { lightWord, svgWord } from './word.ts';

export const head = (bg = N.day, width = 1800) => `<!doctype html><meta charset=utf-8><style>
@font-face{font-family:IS;font-weight:600;src:url(${fontUrl('instrument-sans', 600)})}
@font-face{font-family:IS;font-weight:500;src:url(${fontUrl('instrument-sans', 500)})}
@font-face{font-family:IS;font-weight:400;src:url(${fontUrl('instrument-sans', 400)})}
@font-face{font-family:RHT;font-weight:400;src:url(${fontUrl('red-hat-text', 400)})}
@font-face{font-family:RHT;font-weight:500;src:url(${fontUrl('red-hat-text', 500)})}
@font-face{font-family:RHT;font-weight:600;src:url(${fontUrl('red-hat-text', 600)})}
*{margin:0;box-sizing:border-box}
body{background:${bg};font-family:RHT;color:${N.ink};width:${width}px;padding:64px 72px 56px}
.bt{font-family:IS;font-weight:600;font-size:40px;letter-spacing:-0.02em;line-height:1.05}
.bi{font-size:17px;line-height:1.5;color:${N.ink2};max-width:1040px;margin-top:12px}
.lab{font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#8a877f;font-weight:600}
.cap{font-size:13.5px;line-height:1.45;color:${N.ink2}}
.px canvas{image-rendering:pixelated;display:block}
</style>`;

/** Rasterize an SVG to true pixels in the page, shown enlarged with hard pixels. */
export const pixel = (s: string, px: number, show: number) =>
  `<span class="px" data-px="${px}" data-show="${show}" data-svg="${encodeURIComponent(s)}"></span>`;
export const pixelScript = `<script>
for (const el of document.querySelectorAll('.px')) {
  const s = +el.dataset.px, show = +el.dataset.show; const cv = document.createElement('canvas'); cv.width = cv.height = s;
  cv.style.width = cv.style.height = show + 'px'; if (show === s) cv.style.imageRendering = 'auto';
  const im = new Image(); im.onload = () => cv.getContext('2d').drawImage(im, 0, 0, s, s); im.src = 'data:image/svg+xml,' + el.dataset.svg; el.appendChild(cv); }
</script>`;

export type Mode = 'day' | 'night';
export const ground = (m: Mode) => m === 'day'
  ? { bg: N.day, bg2: N.day2, line: N.line, ink: N.ink, ink2: N.ink2 }
  : { bg: N.night, bg2: N.night2, line: N.nline, ink: N.nink, ink2: N.nink2 };
/** The figure and the light for a mode: ink on the deep light by day, white on the glow by night. */
export const pair = (m: Mode, L: Light = LIGHTS.honey) => m === 'day' ? { fig: N.ink, light: L.mark, plane: L.glow, text: L.text } : { fig: N.nink, light: L.glow, plane: L.glow, text: L.glow };

export const markSvg = (m: Mode, px: number, L: Light = LIGHTS.honey) => { const p = pair(m, L); return svg(stand(p.fig, p.light, { small: px <= 24, window: px >= 48 }), px); };
export const wordSvg = (m: Mode, size: number, h?: number, L: Light = LIGHTS.honey) => { const p = pair(m, L), g = ground(m); return svgWord(lightWord(size, p.fig, p.light, g.ink), { h }); };

/** The 16px favicon, placed on the pixel grid: figure 3x7, a one-pixel seam, floor 9x3. */
export const favicon16 = (L: Light = LIGHTS.honey) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges"><rect width="16" height="16" rx="3" fill="${N.night}" shape-rendering="auto"/><rect x="3" y="2" width="3" height="8" rx="1.5" fill="${N.nink}" shape-rendering="auto"/><rect x="3" y="11" width="10" height="3" fill="${L.glow}"/></svg>`;

/** The favicon / app icon: the night tile, the same in light and dark browsers. */
export const iconSvg = (small: boolean, L: Light = LIGHTS.honey) => svg(tile(N.night, stand(N.nink, L.glow, { small }), { scale: small ? 0.8 : 0.66, r: small ? 18 : 22.5 }));

/** The front page hero, 1440 wide (it names no domain: none is registered). The page stands on a floor of light. */
export function hero(m: Mode, L: Light = LIGHTS.honey, w = 1440, h = 860) {
  const g = ground(m), p = pair(m, L);
  const floorH = 92, upW = 150, upH = 500, upX = 1000;
  return `<div style="position:relative;width:${w}px;height:${h}px;background:${g.bg};color:${g.ink};overflow:hidden">
    <div style="position:absolute;left:96px;right:96px;top:40px;display:flex;justify-content:space-between;align-items:center">
      ${wordSvg(m, 30, undefined, L)}
      <div style="display:flex;gap:40px;font-family:RHT;font-size:16px;color:${g.ink}">${['Product', 'Docs', 'Pricing', 'Sign in'].map(t => `<span>${t}</span>`).join('')}</div>
    </div>
    <div style="position:absolute;left:96px;top:196px;width:760px">
      <div style="font-family:RHT;font-weight:600;font-size:16px;letter-spacing:.02em;color:${p.text}">The source of truth for agent programs</div>
      <div style="font-family:IS;font-weight:600;font-size:76px;line-height:1.02;letter-spacing:-0.028em;margin-top:22px">Every agent has a window. Longroom is the room.</div>
      <div style="font-family:RHT;font-size:20px;line-height:1.5;color:${g.ink2};margin-top:28px;max-width:600px">The status, plans and decision logs you keep so agents don't lose the thread, in one repository. Plain git underneath.</div>
      <div style="display:flex;gap:16px;margin-top:36px;align-items:center">
        <span style="font-family:RHT;font-weight:600;font-size:16px;padding:15px 22px;border-radius:3px;background:${g.ink};color:${g.bg}">Create a longroom</span>
        <span style="font-family:RHT;font-weight:600;font-size:16px;padding:15px 8px;border-bottom:2px solid ${g.ink}">Read the docs</span>
      </div>
    </div>
    <svg style="position:absolute;left:0;top:0" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
      <rect fill="${p.fig}" x="${upX}" y="${h - floorH - 18 - upH}" width="${upW}" height="${upH}" rx="${upW / 2}"/>
      <rect fill="${p.plane}" x="${upX + upW * 0.3}" y="${h - floorH - 18 - upH + upW * 0.4}" width="${upW * 0.4}" height="${upW * 0.55}" rx="${upW * 0.06}"/>
      <rect fill="${p.plane}" x="${upX}" y="${h - floorH}" width="${w - upX}" height="${floorH}"/>
    </svg>
  </div>`;
}

/**
 * The product's header as it stands on githost main: the global header (brand, sections, search,
 * create, notifications, avatar), then the repository header (owner / name, labels, tabs).
 * Only the brand and its color change; the layout is the product's.
 */
export function appHeader(m: Mode, w = 1200, L: Light = LIGHTS.honey) {
  const g = ground(m), p = pair(m, L);
  const sections = ['Overview', 'Repositories', 'Agents', 'Activity'];
  const tabs: [string, number | null][] = [['Code', null], ['Issues', 4], ['Pull requests', 2], ['Actions', null], ['Settings', null]];
  const pill = (t: string) => `<span style="font-size:12px;border:1px solid ${g.line};border-radius:999px;padding:1px 8px;color:${g.ink2}">${t}</span>`;
  const count = (n: number) => `<span style="font-size:12px;background:${g.bg2};border-radius:999px;padding:0 7px;margin-left:6px;color:${g.ink}">${n}</span>`;
  const icon = (d: string) => `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="${g.ink2}" stroke-width="1.4">${d}</svg>`;
  return `<div style="width:${w}px;background:${g.bg};color:${g.ink};border:1px solid ${g.line};border-radius:6px;overflow:hidden;font-family:RHT">
    <div style="height:56px;display:flex;align-items:center;gap:28px;padding:0 24px;border-bottom:1px solid ${g.line}">
      ${wordSvg(m, 19, undefined, L)}
      <span style="display:flex;gap:22px;font-size:14.5px">${sections.map((t, i) => `<span style="${i === 1 ? 'font-weight:600' : `color:${g.ink2}`}">${t}</span>`).join('')}</span>
      <span style="flex:1"></span>
      <span style="width:260px;height:32px;border:1px solid ${g.line};border-radius:3px;font-size:14px;color:${g.ink2};display:flex;align-items:center;gap:8px;padding:0 10px">${icon('<circle cx="7" cy="7" r="4.5"/><path d="M10.5 10.5 14 14"/>')}Search</span>
      ${icon('<path d="M8 3v10M3 8h10"/>')}${icon('<path d="M4 11V7a4 4 0 0 1 8 0v4l1 1H3zM6.5 14h3"/>')}
      <span style="width:28px;height:28px;border-radius:50%;background:${m === 'day' ? '#4d5a66' : '#aab6c1'};color:${m === 'day' ? '#f6f3ec' : '#1d1a17'};font-size:13px;font-weight:600;display:flex;align-items:center;justify-content:center">I</span>
    </div>
    <div style="padding:18px 24px 0">
      <div style="display:flex;align-items:center;gap:10px;font-size:19px">${icon('<rect x="3.5" y="7" width="9" height="7" rx="1"/><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2"/>')}<span>atlas</span><span style="color:${g.ink2}">/</span><span style="font-weight:600">program</span>${pill('Private')}${pill('you: admin')}</div>
      <div style="height:46px;display:flex;align-items:end;gap:26px;font-size:14.5px;margin-top:6px">
        ${tabs.map(([t, n], i) => `<span style="padding-bottom:12px;${i === 0 ? `font-weight:600;border-bottom:2px solid ${p.light}` : `color:${g.ink2}`}">${t}${n ? count(n) : ''}</span>`).join('')}
      </div>
    </div>
  </div>`;
}

/** The README's header image, as it sits in a code host's file view (light and dark themes). */
export function readme(m: Mode, w = 820, L: Light = LIGHTS.honey) {
  const fr = m === 'day' ? { bg: '#ffffff', bar: '#f6f8fa', line: '#d1d9e0', t: '#1f2328', t2: '#59636e' } : { bg: '#0d1117', bar: '#151b23', line: '#3d444d', t: '#f0f6fc', t2: '#9198a1' };
  const g = ground(m), p = pair(m, L);
  return `<div style="width:${w}px;border:1px solid ${fr.line};border-radius:6px;overflow:hidden;background:${fr.bg};font-family:-apple-system,Helvetica,Arial,sans-serif">
    <div style="height:42px;background:${fr.bar};border-bottom:1px solid ${fr.line};display:flex;align-items:center;padding:0 16px;font-size:14px;font-weight:600;color:${fr.t}">README.md</div>
    <div style="padding:28px 32px 26px">
      <div style="border-radius:6px;overflow:hidden;background:${g.bg};position:relative;height:200px">
        <div style="position:absolute;left:40px;top:46px">${wordSvg(m, 56, undefined, L)}</div>
        <div style="position:absolute;left:44px;top:126px;font-family:RHT;font-size:17px;color:${g.ink2}">The source of truth for agent programs.</div>
        <div style="position:absolute;left:0;right:0;bottom:0;height:16px;background:${p.plane}"></div>
      </div>
      <div style="margin-top:22px;font-size:15px;line-height:1.55;color:${fr.t}">A longroom is a program's own repository: its plans, status, decisions and briefs, and a branch per project. Clone it, push to it, open it and see where the program stands.</div>
      <div style="margin-top:12px;font-size:15px;color:${fr.t2}"><code style="font-family:ui-monospace,Menlo,monospace;font-size:13px;background:${fr.bar};padding:3px 6px;border-radius:4px">git clone https://&lt;host&gt;/atlas/program</code></div>
    </div>
  </div>`;
}

/** A browser tab strip with the favicon at true 16px. */
export function tabs(m: Mode, L: Light = LIGHTS.honey) {
  const fr = m === 'day' ? { strip: '#dfe1e5', tab: '#ffffff', t: '#1f1f1f', t2: '#5f6368' } : { strip: '#1f1f1f', tab: '#35363a', t: '#e8eaed', t2: '#9aa0a6' };
  const t = (title: string, icon: string, active: boolean) => `<div style="height:34px;width:230px;display:flex;align-items:center;gap:8px;padding:0 12px;border-radius:8px 8px 0 0;background:${active ? fr.tab : 'transparent'};font-family:-apple-system,Helvetica,Arial,sans-serif;font-size:12.5px;color:${active ? fr.t : fr.t2}">${icon}<span>${title}</span></div>`;
  const fav = iconSvg(true, L);
  const other = `<span style="width:16px;height:16px;border-radius:50%;background:${fr.t2};opacity:.5;display:inline-block"></span>`;
  return `<div style="width:740px;background:${fr.strip};padding:8px 8px 0;border-radius:8px 8px 0 0;display:flex;gap:2px">
    ${t('program · atlas · Longroom', favicon16(L).replace('<svg ', '<svg width="16" height="16" '), true)}${t('Pull requests', other, false)}${t('Docs', other, false)}
  </div><div style="width:740px;height:10px;background:${fr.tab}"></div>`;
}

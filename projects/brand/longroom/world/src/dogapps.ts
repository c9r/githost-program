// The long dog in use: palette, icon, wordmark lockup, hero, app header, README banner.
import { dog, type Colors } from './creatures.ts';
import { paperDefs } from './paper.ts';
import { paperWord } from './pword.ts';
import { fontUrl } from './type.ts';

export const K = {
  cobalt: '#2340c4', coral: '#ff6a4d', coralDeep: '#d9472d', blush: '#ffd5c2',
  paper: '#f3ede2', paper2: '#e9e2d4', ink: '#1b1a1f', ink2: '#56535c', inkFar: '#3a3842', vermilion: '#ff5a36',
  night: '#141318', night2: '#201f26', nline: '#33313b', ntext: '#f3ede2', ntext2: '#aaa6b0',
};
/** The dog's colors on each ground. */
export const DOG: Record<string, Colors> = {
  cobalt: { ground: K.cobalt, a: K.coral, b: K.coralDeep, c: K.blush, eye: K.cobalt },
  paper: { ground: K.paper, a: K.ink, b: K.inkFar, c: K.vermilion },
  night: { ground: K.night, a: K.coral, b: K.coralDeep, c: K.blush, eye: K.night },
};

/** The dog on its own, cropped to its body; `len` stretches it. Returns an SVG of the given height. */
export function dogSvg(c: Colors, h: number, o: { len?: number; seed?: number; sleep?: boolean; ground?: boolean; pose?: 'stand' | 'trot' | 'bow' } = {}) {
  const L = o.len ?? 520;
  const x0 = 90, x1 = 200 + L + 30 + 240, y0 = o.sleep ? 330 : 150, y1 = 482;
  const W = x1 - x0, H = y1 - y0;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x0} ${y0} ${W} ${H}" width="${(W * h / H).toFixed(1)}" height="${h}">${paperDefs()}${o.ground ? `<rect x="${x0}" y="${y0}" width="${W}" height="${H}" fill="${c.ground}"/>` : ''}${dog(c, o.seed ?? 3, { len: L, sleep: o.sleep, pose: o.pose })}</svg>`;
}

/** The icon: the dog's head, looking out of a tile. */
export function iconSvg(c: Colors, px: number, o: { tile?: string; r?: number } = {}) {
  const L = 520, hx = 200 + L + 30; // head origin in dog()
  const cx = hx + 118, cy = 290, s = 128; // the head's crop, with a little neck
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${cx - s} ${cy - s} ${2 * s} ${2 * s}" width="${px}" height="${px}">${paperDefs()}<clipPath id="ic${px}"><rect x="${cx - s}" y="${cy - s}" width="${2 * s}" height="${2 * s}" rx="${2 * s * (o.r ?? 0.22)}"/></clipPath><g clip-path="url(#ic${px})"><rect x="${cx - s}" y="${cy - s}" width="${2 * s}" height="${2 * s}" fill="${o.tile ?? c.ground}"/>${dog(c, 3, { len: L })}</g></svg>`;
}

export const word = (fill: string, h: number) => paperWord('Longroom', 200, fill, { weight: 800 }).svg(h);

export const fonts = `
@font-face{font-family:BG;font-weight:800;src:url(${fontUrl('bricolage-grotesque', 800)})}
@font-face{font-family:BG;font-weight:700;src:url(${fontUrl('bricolage-grotesque', 700)})}
@font-face{font-family:RHT;font-weight:400;src:url(${fontUrl('red-hat-text', 400)})}
@font-face{font-family:RHT;font-weight:600;src:url(${fontUrl('red-hat-text', 600)})}`;

/** The front page. The dog runs the width of the page under the headline. */
export function hero(mode: 'day' | 'night', w = 1440, h = 860) {
  const d = mode === 'day';
  const bg = d ? K.paper : K.night, ink = d ? K.ink : K.ntext, ink2 = d ? K.ink2 : K.ntext2, c = d ? DOG.paper : DOG.night;
  const dh = 230, L = 1180;
  return `<div style="position:relative;width:${w}px;height:${h}px;background:${bg};color:${ink};overflow:hidden">
    <div style="position:absolute;left:96px;right:96px;top:40px;display:flex;justify-content:space-between;align-items:center">
      <span style="display:flex;align-items:center;gap:12px">${iconSvg(d ? DOG.cobalt : DOG.cobalt, 36)}${word(ink, 34)}</span>
      <div style="display:flex;gap:40px;font-family:RHT;font-size:16px">${['Product', 'Docs', 'Pricing', 'Sign in'].map(t => `<span>${t}</span>`).join('')}</div>
    </div>
    <div style="position:absolute;left:96px;top:170px;width:900px">
      <div style="font-family:RHT;font-weight:600;font-size:16px;color:${d ? K.coralDeep : K.coral}">The source of truth for agent programs</div>
      <div style="font-family:BG;font-weight:800;font-size:84px;line-height:.98;letter-spacing:-0.03em;margin-top:20px">Every agent has a window. Longroom is the room.</div>
      <div style="font-family:RHT;font-size:20px;line-height:1.5;color:${ink2};margin-top:26px;max-width:600px">The status, plans and decision logs you keep so agents don't lose the thread, in one repository. Plain git underneath.</div>
      <div style="display:flex;gap:16px;margin-top:32px;align-items:center">
        <span style="font-family:RHT;font-weight:600;font-size:16px;padding:15px 22px;border-radius:3px;background:${ink};color:${bg}">Create a longroom</span>
        <span style="font-family:RHT;font-weight:600;font-size:16px;padding:15px 8px;border-bottom:2px solid ${ink}">Read the docs</span>
      </div>
    </div>
    <div style="position:absolute;left:56px;bottom:18px">${dogSvg(c, dh, { len: L, pose: 'trot' })}</div>
  </div>`;
}

/** The product's header as it stands on githost main; only the brand changes. */
export function appHeader(mode: 'day' | 'night', w: number) {
  const d = mode === 'day';
  const g = d ? { bg: K.paper, line: '#ddd5c6', ink: K.ink, ink2: K.ink2, bg2: K.paper2 } : { bg: K.night, line: K.nline, ink: K.ntext, ink2: K.ntext2, bg2: K.night2 };
  const tabs: [string, number | null][] = [['Code', null], ['Issues', 4], ['Pull requests', 2], ['Actions', null], ['Settings', null]];
  const pill = (t: string) => `<span style="font-size:12px;border:1px solid ${g.line};border-radius:999px;padding:1px 8px;color:${g.ink2}">${t}</span>`;
  const count = (n: number) => `<span style="font-size:12px;background:${g.bg2};border-radius:999px;padding:0 7px;margin-left:6px">${n}</span>`;
  const icon = (p: string) => `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="${g.ink2}" stroke-width="1.4">${p}</svg>`;
  return `<div style="width:${w}px;background:${g.bg};color:${g.ink};border:1px solid ${g.line};border-radius:6px;overflow:hidden;font-family:RHT">
    <div style="height:56px;display:flex;align-items:center;gap:28px;padding:0 24px;border-bottom:1px solid ${g.line}">
      <span style="display:flex;align-items:center;gap:9px">${iconSvg(DOG.cobalt, 26)}${word(g.ink, 21)}</span>
      <span style="display:flex;gap:22px;font-size:14.5px">${['Overview', 'Repositories', 'Agents', 'Activity'].map((t, i) => `<span style="${i === 1 ? 'font-weight:600' : `color:${g.ink2}`}">${t}</span>`).join('')}</span>
      <span style="flex:1"></span>
      <span style="width:260px;height:32px;border:1px solid ${g.line};border-radius:3px;font-size:14px;color:${g.ink2};display:flex;align-items:center;gap:8px;padding:0 10px">${icon('<circle cx="7" cy="7" r="4.5"/><path d="M10.5 10.5 14 14"/>')}Search</span>
      ${icon('<path d="M8 3v10M3 8h10"/>')}${icon('<path d="M4 11V7a4 4 0 0 1 8 0v4l1 1H3zM6.5 14h3"/>')}
      <span style="width:28px;height:28px;border-radius:50%;background:${d ? '#4d5a66' : '#aab6c1'};color:${d ? '#f6f3ec' : '#1d1a17'};font-size:13px;font-weight:600;display:flex;align-items:center;justify-content:center">I</span>
    </div>
    <div style="padding:18px 24px 0">
      <div style="display:flex;align-items:center;gap:10px;font-size:19px">${icon('<rect x="3.5" y="7" width="9" height="7" rx="1"/><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2"/>')}<span>atlas</span><span style="color:${g.ink2}">/</span><span style="font-weight:600">program</span>${pill('Private')}${pill('you: admin')}</div>
      <div style="height:46px;display:flex;align-items:end;gap:26px;font-size:14.5px;margin-top:6px">${tabs.map(([t, n], i) => `<span style="padding-bottom:12px;${i === 0 ? `font-weight:600;border-bottom:2px solid ${d ? K.coralDeep : K.coral}` : `color:${g.ink2}`}">${t}${n ? count(n) : ''}</span>`).join('')}</div>
    </div>
  </div>`;
}

/** README banner on a code host's light and dark themes: the dog stretched the width of the banner. */
export function readme(mode: 'day' | 'night', w = 820) {
  const fr = mode === 'day' ? { bg: '#ffffff', bar: '#f6f8fa', line: '#d1d9e0', t: '#1f2328', t2: '#59636e' } : { bg: '#0d1117', bar: '#151b23', line: '#3d444d', t: '#f0f6fc', t2: '#9198a1' };
  return `<div style="width:${w}px;border:1px solid ${fr.line};border-radius:6px;overflow:hidden;background:${fr.bg};font-family:-apple-system,Helvetica,Arial,sans-serif">
    <div style="height:42px;background:${fr.bar};border-bottom:1px solid ${fr.line};display:flex;align-items:center;padding:0 16px;font-size:14px;font-weight:600;color:${fr.t}">README.md</div>
    <div style="padding:26px 32px">
      <div style="border-radius:6px;overflow:hidden;background:${K.cobalt};height:230px;position:relative">
        <div style="position:absolute;left:36px;top:30px">${word(K.paper, 58)}</div>
        <div style="position:absolute;left:38px;top:96px;font-family:RHT;font-size:16px;color:${K.blush}">The source of truth for agent programs.</div>
        <div style="position:absolute;left:14px;bottom:10px">${dogSvg(DOG.cobalt, 108, { len: 1100, pose: 'trot' })}</div>
      </div>
      <div style="margin-top:20px;font-size:15px;line-height:1.55;color:${fr.t}">A longroom is a program's own repository: its plans, status, decisions and briefs, and a branch per project.</div>
      <div style="margin-top:10px"><code style="font-family:ui-monospace,Menlo,monospace;font-size:13px;background:${fr.bar};color:${fr.t2};padding:3px 6px;border-radius:4px">git clone https://&lt;host&gt;/atlas/program</code></div>
    </div>
  </div>`;
}

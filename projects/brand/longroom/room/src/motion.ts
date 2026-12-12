// The colony moving: drift, a swimming wave down the body, bells contracting in turn, and a pulse of
// light running head to tail (one individual telling the next). Renders frames through $PROGRAM_BROWSER
// (screencast frames), then ffmpeg makes an mp4 and an animated webp.
// usage: NM=<node_modules> node src/motion.ts [hero|mark]
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { NM, webFonts } from './lib.ts';
import { colony, glowFilter, NIGHT, type Pt } from './colony.ts';
import { squircle } from './lito.ts';

const HERE = path.dirname(new URL(import.meta.url).pathname);
const OUT = path.join(HERE, '..', 'motion');
fs.mkdirSync(OUT, { recursive: true });
const which = process.argv[2] ?? 'hero';
const LOOP = 4, FPS = 25, N = LOOP * FPS;
const PERSON = '#ffc46b', AGENT = '#8fe3ff';

/** Swim: displace control points across the body's direction with a wave that grows toward the tail. */
function swim(ctrl: Pt[], t: number, amp: number, drift: Pt) {
  const n = ctrl.length;
  return ctrl.map((p, i) => {
    const a = ctrl[Math.max(0, i - 1)], b = ctrl[Math.min(n - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    const k = Math.pow(i / (n - 1), 1.1) * amp * Math.sin(2 * Math.PI * (t / LOOP) - i * 0.85);
    return [p[0] - (dy / l) * k + drift[0], p[1] + (dx / l) * k + drift[1]] as Pt;
  });
}

const scenes: Record<string, { W: number; H: number; bg?: string; frame: (t: number) => string }> = {
  // by day: the picture-book colony in sunlit shallows; bubbles rise where the night's snow falls
  'clear-hero': {
    W: 1440, H: 560, bg: '#fbfaf6',
    frame: (t) => {
      const ph = 2 * Math.PI * t / LOOP;
      const far = (seed: number, ctrl: Pt[], sc: number, op: number, n: number, phase: number) => {
        const d: Pt = [6 * Math.sin(ph + phase), 4 * Math.sin(ph + phase + 1)];
        const m = Array.from({ length: n }, (_, i) => (i % 3 === 0 ? PERSON : AGENT));
        return `<g opacity="${op}" filter="url(#far1)">${colony({ seed, ctrl: swim(ctrl, t + phase, 10 * sc, d), bells: 5, groups: n, scale: sc, headEnd: 0.18, pal: NIGHT, glow: true, glass: true, members: m, clear: true, lightGlow: 2.6, stemW: 0.45, t: t + phase, tentLen: 0.8, spread: 0.42 } as any)}</g>`;
      };
      const ctrl: Pt[] = [[180, 110], [210, 200], [320, 280], [520, 300], [700, 250], [900, 270], [1110, 340], [1300, 320], [1420, 280]];
      const d: Pt = [8 * Math.sin(ph), 6 * Math.sin(ph + 1.2)];
      const members = Array.from({ length: 24 }, (_, i) => (i % 3 === 0 ? PERSON : AGENT));
      let bub = '';
      let s0 = 23; const r = () => ((s0 = (s0 * 1664525 + 1013904223) >>> 0) / 4294967296);
      for (let i = 0; i < 46; i++) { const x = r() * 1440, y0 = r() * 560, sp = 18 + r() * 30, rr = 1.6 + r() * 3.4; const y = ((y0 - sp * t) % 560 + 560) % 560; bub += `<circle cx="${(x + 4 * Math.sin(ph * 2 + i)).toFixed(1)}" cy="${y.toFixed(1)}" r="${rr.toFixed(2)}" fill="#fff" stroke="#1e5a7a" stroke-opacity=".28" stroke-width="0.9"/>`; }
      return `<svg viewBox="0 0 1440 560" width="1440" height="560" style="display:block;background:#fbfaf6"><defs>${glowFilter(10)}<filter id="far1"><feGaussianBlur stdDeviation="1.4"/></filter></defs>
        ${far(51, [[980, 40], [990, 80], [1030, 110], [1110, 118], [1180, 100], [1260, 115], [1330, 140]], 1.5, 0.35, 12, 1.3)}
        ${far(77, [[300, 380], [312, 420], [350, 450], [430, 462], [500, 445], [570, 460], [640, 490]], 1.9, 0.45, 12, 2.6)}
        ${bub}
        ${colony({ seed: 21, ctrl: swim(ctrl, t, 22, d), bells: 7, groups: 24, scale: 4, headEnd: 0.16, pal: NIGHT, glow: true, glass: true, members, clear: true, lightGlow: 2.6, taper: true, spread: 0.42, stemW: 0.45, t } as any)}</svg>`;
    },
  },
  'clear-mark': {
    W: 600, H: 600, bg: '#fbfaf6',
    frame: (t) => {
      const HOOK: Pt[] = [[34, 12], [30, 30], [36, 50], [54, 64], [72, 60], [76, 45], [66, 38], [57, 45]];
      const d: Pt = [0, 1.2 * Math.sin(2 * Math.PI * t / LOOP)];
      const m = ['#ffc46b', '#8fe3ff', '#8fe3ff', '#ffc46b', '#8fe3ff', '#8fe3ff', '#ffc46b', '#8fe3ff', '#8fe3ff'];
      return `<svg viewBox="0 0 100 100" width="600" height="600" style="display:block;background:#fbfaf6"><defs>${glowFilter(2.6)}</defs><path d="${squircle(50, 50, 50, 50, 4.6)}" fill="#bfe5f0"/><g transform="translate(50,50) scale(.84) translate(-47,-41)">${colony({ seed: 4, ctrl: swim(HOOK, t, 2.2, d), bells: 4, groups: 9, scale: 1.25, headEnd: 0.3, pal: NIGHT, glow: true, glass: true, tentacles: 1, lightGlow: 1.8, tentLen: 0.35, bellScale: 1.25, stemW: 0.7, spread: 0.42, t, clear: true, members: m, wash: false, taper: true, glowBlend: 'normal' } as any)}</g></svg>`;
    },
  },
  'lit-hero': {
    W: 1440, H: 560, bg: '#fbfaf6',
    frame: (t) => {
      const ph = 2 * Math.PI * t / LOOP;
      const far = (seed: number, ctrl: Pt[], sc: number, op: number, n: number, phase: number) => {
        const d: Pt = [6 * Math.sin(ph + phase), 4 * Math.sin(ph + phase + 1)];
        const m = Array.from({ length: n }, (_, i) => (i % 3 === 0 ? PERSON : AGENT));
        return `<g opacity="${op}" filter="url(#far1)">${colony({ seed, ctrl: swim(ctrl, t + phase, 10 * sc, d), bells: 5, groups: n, scale: sc, headEnd: 0.18, pal: NIGHT, glow: true, glass: true, members: m, lit: true, lineW: 1.4, lightGlow: 2.6, stemW: 0.45, t: t + phase, tentLen: 0.8, spread: 0.42 } as any)}</g>`;
      };
      const ctrl: Pt[] = [[180, 110], [210, 200], [320, 280], [520, 300], [700, 250], [900, 270], [1110, 340], [1300, 320], [1420, 280]];
      const d: Pt = [8 * Math.sin(ph), 6 * Math.sin(ph + 1.2)];
      const members = Array.from({ length: 24 }, (_, i) => (i % 3 === 0 ? PERSON : AGENT));
      let bub = '';
      let s0 = 23; const r = () => ((s0 = (s0 * 1664525 + 1013904223) >>> 0) / 4294967296);
      for (let i = 0; i < 46; i++) { const x = r() * 1440, y0 = r() * 560, sp = 18 + r() * 30, rr = 1.6 + r() * 3.4; const y = ((y0 - sp * t) % 560 + 560) % 560; bub += `<circle cx="${(x + 4 * Math.sin(ph * 2 + i)).toFixed(1)}" cy="${y.toFixed(1)}" r="${rr.toFixed(2)}" fill="#fff" stroke="#2f86b8" stroke-opacity=".4" stroke-width="1.1"/>`; }
      return `<svg viewBox="0 0 1440 560" width="1440" height="560" style="display:block;background:#fbfaf6"><defs>${glowFilter(10)}<filter id="far1"><feGaussianBlur stdDeviation="1.4"/></filter></defs>
        ${far(51, [[980, 40], [990, 80], [1030, 110], [1110, 118], [1180, 100], [1260, 115], [1330, 140]], 1.5, 0.35, 12, 1.3)}
        ${far(77, [[300, 380], [312, 420], [350, 450], [430, 462], [500, 445], [570, 460], [640, 490]], 1.9, 0.45, 12, 2.6)}
        ${bub}
        ${colony({ seed: 21, ctrl: swim(ctrl, t, 22, d), bells: 7, groups: 24, scale: 4, headEnd: 0.16, pal: NIGHT, glow: true, glass: true, members, lit: true, lineW: 2.2, lightGlow: 2.6, spread: 0.42, stemW: 0.45, t } as any)}</svg>`;
    },
  },
  'lit-mark': {
    W: 600, H: 600, bg: '#fbfaf6',
    frame: (t) => {
      const HOOK: Pt[] = [[34, 12], [30, 30], [36, 50], [54, 64], [72, 60], [76, 45], [66, 38], [57, 45]];
      const d: Pt = [0, 1.2 * Math.sin(2 * Math.PI * t / LOOP)];
      const m = ['#ffc46b', '#8fe3ff', '#8fe3ff', '#ffc46b', '#8fe3ff', '#8fe3ff', '#ffc46b', '#8fe3ff', '#8fe3ff'];
      return `<svg viewBox="0 0 100 100" width="600" height="600" style="display:block;background:#fbfaf6"><defs>${glowFilter(2.6)}</defs><path d="${squircle(50, 50, 50, 50, 4.6)}" fill="#bfe5f0"/><g transform="translate(50,50) scale(.84) translate(-47,-41)">${colony({ seed: 4, ctrl: swim(HOOK, t, 2.2, d), bells: 4, groups: 9, scale: 1.25, headEnd: 0.3, pal: NIGHT, glow: true, glass: true, tentacles: 1, lightGlow: 1.8, tentLen: 0.35, bellScale: 1.25, stemW: 0.7, spread: 0.42, t, lit: true, members: m, wash: false, lineW: 0.55, glowBlend: 'normal' } as any)}</g></svg>`;
    },
  },
  'day-hero': {
    W: 1440, H: 560, bg: '#fbfaf6',
    frame: (t) => {
      const ph = 2 * Math.PI * t / LOOP;
      const far = (seed: number, ctrl: Pt[], sc: number, op: number, n: number, phase: number) => {
        const d: Pt = [6 * Math.sin(ph + phase), 4 * Math.sin(ph + phase + 1)];
        const m = Array.from({ length: n }, (_, i) => (i % 3 === 0 ? PERSON : AGENT));
        return `<g opacity="${op}">${colony({ seed, ctrl: swim(ctrl, t + phase, 10 * sc, d), bells: 5, groups: n, scale: sc, headEnd: 0.18, pal: NIGHT, glow: false, members: m, toon: true, lineW: 1.8, stemW: 0.45, t: t + phase, tentLen: 0.8, spread: 0.42 } as any)}</g>`;
      };
      const ctrl: Pt[] = [[180, 110], [210, 200], [320, 280], [520, 300], [700, 250], [900, 270], [1110, 340], [1300, 320], [1420, 280]];
      const d: Pt = [8 * Math.sin(ph), 6 * Math.sin(ph + 1.2)];
      const members = Array.from({ length: 24 }, (_, i) => (i % 3 === 0 ? PERSON : AGENT));
      let bub = '';
      let s0 = 23; const r = () => ((s0 = (s0 * 1664525 + 1013904223) >>> 0) / 4294967296);
      for (let i = 0; i < 46; i++) { const x = r() * 1440, y0 = r() * 560, sp = 18 + r() * 30, rr = 1.6 + r() * 3.4; const y = ((y0 - sp * t) % 560 + 560) % 560; bub += `<circle cx="${(x + 4 * Math.sin(ph * 2 + i)).toFixed(1)}" cy="${y.toFixed(1)}" r="${rr.toFixed(2)}" fill="#fff" stroke="#1d3550" stroke-opacity=".45" stroke-width="1.2"/>`; }
      return `<svg viewBox="0 0 1440 560" width="1440" height="560" style="display:block;background:#fbfaf6">
        ${far(51, [[980, 40], [990, 80], [1030, 110], [1110, 118], [1180, 100], [1260, 115], [1330, 140]], 1.5, 0.35, 12, 1.3)}
        ${far(77, [[300, 380], [312, 420], [350, 450], [430, 462], [500, 445], [570, 460], [640, 490]], 1.9, 0.45, 12, 2.6)}
        ${bub}
        ${colony({ seed: 21, ctrl: swim(ctrl, t, 22, d), bells: 7, groups: 24, scale: 4, headEnd: 0.16, pal: NIGHT, glow: false, members, toon: true, lineW: 2.6, spread: 0.42, stemW: 0.45, t } as any)}</svg>`;
    },
  },
  'day-mark': {
    W: 600, H: 600, bg: '#fbfaf6',
    frame: (t) => {
      const HOOK: Pt[] = [[34, 12], [30, 30], [36, 50], [54, 64], [72, 60], [76, 45], [66, 38], [57, 45]];
      const d: Pt = [0, 1.2 * Math.sin(2 * Math.PI * t / LOOP)];
      const m = ['#ffc46b', '#8fe3ff', '#8fe3ff', '#ffc46b', '#8fe3ff', '#8fe3ff', '#ffc46b', '#8fe3ff', '#8fe3ff'];
      return `<svg viewBox="0 0 100 100" width="600" height="600" style="display:block;background:#fbfaf6"><path d="${squircle(50, 50, 50, 50, 4.6)}" fill="#a9dcec"/><g transform="translate(50,50) scale(.84) translate(-47,-41)">${colony({ seed: 4, ctrl: swim(HOOK, t, 2.2, d), bells: 4, groups: 9, scale: 1.25, headEnd: 0.3, pal: NIGHT, glow: false, tentacles: 1, tentLen: 0.35, bellScale: 1.25, stemW: 0.7, spread: 0.42, t, toon: true, members: m, wash: false, lineW: 0.85 } as any)}</g></svg>`;
    },
  },
  hero: {
    W: 1440, H: 560,
    frame: (t) => {
      const ph = 2 * Math.PI * t / LOOP;
      // far colonies: other programs, smaller and dimmer, deeper in the water
      const far = (seed: number, ctrl: Pt[], sc: number, op: number, blur: number, n: number, phase: number) => {
        const d: Pt = [6 * Math.sin(ph + phase), 4 * Math.sin(ph + phase + 1)];
        const m = Array.from({ length: n }, (_, i) => (i % 3 === 0 ? PERSON : AGENT));
        return `<g opacity="${op}" filter="url(#far${blur})">${colony({ seed, ctrl: swim(ctrl, t + phase, 10 * sc, d), bells: 5, groups: n, scale: sc, headEnd: 0.18, pal: NIGHT, glow: true, members: m, glass: true, spread: 0.42, taper: true, stemW: 0.45, lightGlow: 2.4, t: t + phase, tentLen: 0.8 })}</g>`;
      };
      const ctrl: Pt[] = [[180, 110], [210, 200], [320, 280], [520, 300], [700, 250], [900, 270], [1110, 340], [1300, 320], [1420, 280]];
      const d: Pt = [8 * Math.sin(ph), 6 * Math.sin(ph + 1.2)];
      const members = Array.from({ length: 24 }, (_, i) => (i % 3 === 0 ? PERSON : AGENT));
      // marine snow: drifting down slowly, looping
      let snow = '';
      let s0 = 17; const r = () => ((s0 = (s0 * 1664525 + 1013904223) >>> 0) / 4294967296);
      for (let i = 0; i < 110; i++) { const x = r() * 1440, y0 = r() * 560, sp = 10 + r() * 22, rr = 0.5 + r() * 1.3; const y = (y0 + sp * t) % 560; snow += `<circle cx="${(x + 3 * Math.sin(ph + i)).toFixed(1)}" cy="${y.toFixed(1)}" r="${rr.toFixed(2)}" fill="${r() > 0.75 ? '#ffd9a8' : '#bfe6ff'}" opacity="${(0.12 + r() * 0.3).toFixed(2)}"/>`; }
      return `<svg viewBox="0 0 1440 560" width="1440" height="560" style="display:block;background:#03050a"><defs>${glowFilter(10)}<filter id="far1"><feGaussianBlur stdDeviation="1.2"/></filter><filter id="far2"><feGaussianBlur stdDeviation="2.2"/></filter></defs>
        ${far(51, [[980, 40], [990, 80], [1030, 110], [1110, 118], [1180, 100], [1260, 115], [1330, 140]], 1.5, 0.45, 2, 12, 1.3)}
        ${far(77, [[300, 380], [312, 420], [350, 450], [430, 462], [500, 445], [570, 460], [640, 490]], 1.9, 0.55, 1, 12, 2.6)}
        ${snow}
        ${colony({ seed: 21, ctrl: swim(ctrl, t, 22, d), bells: 7, groups: 24, scale: 4, headEnd: 0.16, pal: NIGHT, glow: true, members, glass: true, spread: 0.42, taper: true, stemW: 0.45, lightGlow: 2.4, t })}</svg>`;
    },
  },
  mark: {
    W: 600, H: 600,
    frame: (t) => {
      const HOOK: Pt[] = [[34, 12], [30, 30], [36, 50], [54, 64], [72, 60], [76, 45], [66, 38], [57, 45]];
      const d: Pt = [0, 1.2 * Math.sin(2 * Math.PI * t / LOOP)];
      return `<svg viewBox="0 0 100 100" width="600" height="600" style="display:block;background:#03050a"><defs>${glowFilter(2.6)}</defs><path d="${squircle(50, 50, 50, 50, 4.6)}" fill="#071019"/><g transform="translate(50,50) scale(.84) translate(-47,-41)">${colony({ seed: 4, ctrl: swim(HOOK, t, 2.2, d), bells: 4, groups: 9, scale: 1.25, headEnd: 0.3, pal: NIGHT, glow: true, tentacles: 1, tentLen: 0.35, soft: true, bracts: false, bellScale: 1.25, taper: true, lightGlow: 1.6, stemW: 0.7, glass: true, spread: 0.42, t })}</g></svg>`;
    },
  },
};

const sc = scenes[which];
const tmp = path.join(process.env.TMPDIR ?? '/tmp', 'lr-motion-' + which);
fs.rmSync(tmp, { recursive: true, force: true }); fs.mkdirSync(tmp, { recursive: true });
const { chromium } = await import(path.join(NM, 'playwright-core/index.mjs'));
const b = await chromium.connectOverCDP(process.env.PROGRAM_BROWSER!);
const ctx = await b.newContext({ viewport: { width: sc.W, height: sc.H } });
const p = await ctx.newPage();
await p.setContent(`<!doctype html><html><head><style>${webFonts}*{margin:0}body{background:#03050a}</style></head><body><div id="s"></div></body></html>`);
const cdp = await ctx.newCDPSession(p);
let resolveFrame: ((d: string) => void) | null = null;
cdp.on('Page.screencastFrame', async (f: any) => { await cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }); if (resolveFrame) { const r = resolveFrame; resolveFrame = null; r(f.data); } });
await cdp.send('Page.startScreencast', { format: 'png', maxWidth: sc.W, maxHeight: sc.H, everyNthFrame: 1 });
for (let i = 0; i < N; i++) {
  const t = i / FPS;
  await p.evaluate((h: string) => { document.getElementById('s')!.innerHTML = h; }, sc.frame(t));
  await p.waitForTimeout(30);
  const data: string = await new Promise((res) => { resolveFrame = res; p.evaluate(() => { document.body.style.opacity = document.body.style.opacity === '0.999' ? '1' : '0.999'; }); });
  fs.writeFileSync(path.join(tmp, `f${String(i).padStart(4, '0')}.png`), Buffer.from(data, 'base64'));
}
await cdp.send('Page.stopScreencast');
await b.close();
const mp4 = path.join(OUT, `colony-${which}.mp4`), webp = path.join(OUT, `colony-${which}.webp`);
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(tmp, 'f%04d.png'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-movflags', '+faststart', mp4]);
const frames = fs.readdirSync(tmp).filter((f) => f.endsWith('.png')).sort().map((f) => path.join(tmp, f));
execFileSync('magick', ['-delay', String(100 / FPS), '-loop', '0', ...frames, '-resize', which.endsWith('hero') ? '960x' : '360x', '-quality', '72', webp]);
console.log('wrote', path.basename(mp4), path.basename(webp), fs.statSync(mp4).size, fs.statSync(webp).size);

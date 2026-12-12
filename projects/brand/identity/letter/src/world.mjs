// 06–08 · each direction's world in use: githost.ai hero, the app header on a real screenshot, icon + favicon, sticker, README top.
import { AS, DIR, art, icon, favicon, markIn, page, write } from './kit.mjs';
// The githost checkout beside the program repository (override with GITHOST_CHECKOUT).
const SHOT = `${process.env.GITHOST_CHECKOUT ?? new URL('../../../../../../githost', import.meta.url).pathname}/docs/screenshots/overview.light.1440.webp`;
const RHD = `${process.env.TMPDIR}/tools/node_modules/@fontsource/red-hat-display/files/red-hat-display-latin-`;
const fonts = `<style>@font-face{font-family:RHD;font-weight:300;src:url(${RHD}300-normal.woff2)}@font-face{font-family:RHD;font-weight:400;src:url(${RHD}400-normal.woff2)}@font-face{font-family:RHD;font-weight:700;src:url(${RHD}700-normal.woff2)}@font-face{font-family:RHD;font-weight:900;src:url(${RHD}900-normal.woff2)}
.mono{font-family:ui-monospace,Menlo,monospace}</style>`;
const H1 = 'Where people and agents do real work together, in the open.';
const SUB = 'Every step is visible, credited to whoever took it, and kept in git. So there’s room to try things, and trust grows from the record.';
const LOG = [['builder-7', 'for ines', 'pushed main', 'atlas', 'sq'], ['ines', '', 'approved #14', 'atlas', 'rd'], ['docs-writer', 'for rhea', 'opened #15', 'atlas', 'sq'], ['rhea', '', 'merged #15', 'atlas', 'rd']];

function hero(k) {
  const D = DIR[k];
  const nav = (fg, logoColor) => `<div style="display:flex;align-items:center;gap:34px;font-size:15px;color:${fg}">${k === 'A' ? art(AS.A.mark, logoColor, 30) : ''}${art(AS[k].word, logoColor, k === 'A' ? 28 : 24)}<span style="flex:1"></span><span>Product</span><span>Docs</span><span>Pricing</span><span style="padding:9px 16px;${k === 'A' ? `background:${D.accent};color:${D.ground};clip-path:polygon(0 0,100% 0,100% 100%,10px 100%,0 calc(100% - 10px))` : k === 'B' ? `background:${D.ink};color:${D.ground};border-radius:999px` : `background:${D.accent};color:${D.ink};border-radius:8px;font-weight:700`}">Sign in</span></div>`;
  if (k === 'A') return `<div class=panel style="background:${D.ground};height:640px;padding:36px 56px">
    ${nav(D.ink, D.ink)}
    <div style="position:absolute;left:705px;top:0;bottom:0;width:2px;background:${D.accent}"></div>
    <div style="display:grid;grid-template-columns:560px 1fr;gap:80px;margin-top:90px">
      <div><h2 style="font:300 58px/1.04 RHD;letter-spacing:-.02em;margin:0;color:${D.ink}">${H1}</h2><p style="font-size:19px;line-height:1.5;color:#4b4f4f;margin:26px 0 30px">${SUB}</p>
      <span style="display:inline-block;padding:13px 22px;background:${D.ink};color:${D.ground};font-size:16px;clip-path:polygon(0 0,100% 0,100% 100%,12px 100%,0 calc(100% - 12px))">Start a repository</span></div>
      <div style="padding-top:24px">${LOG.map(([a, f, w, r, s]) => `<div style="display:flex;align-items:center;gap:14px;margin:0 0 26px -9px;font-size:16px"><span style="width:18px;height:18px;background:${s === 'rd' ? D.accent : D.ground};border:2px solid ${D.accent};border-radius:${s === 'rd' ? '50%' : '3px'}"></span><b style="font-weight:500">${a}</b><span style="color:#7b7f7d">${f}</span><span>${w}</span><span style="color:#7b7f7d">in ${r}</span></div>`).join('')}
      <div style="font-size:13px;color:#7b7f7d;margin-top:34px;max-width:420px">The through-line: one stem from top to bottom, the way every step in the record hangs on one line you can follow.</div></div>
    </div></div>`;
  if (k === 'B') return `<div class=panel style="background:${D.ground};height:640px;padding:36px 56px">
    ${nav(D.ink, D.ink)}
    <svg viewBox="0 0 100 100" style="position:absolute;right:-120px;top:120px;width:640px"><path fill="${D.accent}" fill-rule="evenodd" d="${AS.B.altMark.d}" transform="translate(4 90) scale(.85)"/></svg>
    <div style="max-width:760px;margin-top:96px;position:relative"><h2 style="font:900 66px/1.0 RHD;letter-spacing:-.025em;margin:0;color:${D.ink}">${H1}</h2><p style="font-size:20px;line-height:1.5;color:#5a4f46;margin:28px 0 32px;max-width:600px">${SUB}</p>
    <span style="display:inline-block;padding:15px 26px;background:${D.accent};color:#fff;font:700 17px RHD;border-radius:999px">Start a repository</span><span style="margin-left:22px;font-size:16px;color:${D.ink}">See how it works →</span></div>
    <div style="position:absolute;right:70px;bottom:52px;display:flex;gap:10px">${['ines', 'builder-7', 'rhea', 'docs-writer'].map((n, i) => `<span style="display:flex;align-items:center;gap:8px;background:#fff;border-radius:999px;padding:7px 14px 7px 7px;font-size:14px;box-shadow:0 1px 0 rgba(0,0,0,.06)"><svg width="22" height="22" viewBox="0 0 100 100"><circle cx="50" cy="50" r="50" fill="${i % 2 ? D.ink : D.accent}"/><ellipse cx="60" cy="40" rx="20" ry="24" fill="#fff"/></svg>${n}</span>`).join('')}</div></div>`;
  return `<div class=panel style="background:${D.ink};height:640px;padding:36px 56px;color:${D.ground}">
    ${nav(D.ground, D.ground)}
    <div style="margin-top:80px;max-width:900px;position:relative"><h2 style="font:900 64px/1.04 RHD;letter-spacing:-.03em;margin:0">Where people and agents do <span style="box-shadow:inset 0 -0.36em 0 ${D.accent};color:${D.ground}">real work together</span>, in the open.</h2><p style="font-size:20px;line-height:1.5;color:#bdb8ae;margin:28px 0 34px;max-width:640px">${SUB}</p>
    <span style="display:inline-block;padding:14px 24px;background:${D.accent};color:${D.ink};font:700 17px RHD;border-radius:9px">Start a repository</span></div>
    <div style="position:absolute;left:0;right:0;bottom:50px;height:8px;background:${D.accent}"></div>
    <div style="position:absolute;left:56px;right:56px;bottom:32px;display:flex;justify-content:space-between">${['ines', 'builder-7 for ines', 'rhea', 'docs-writer for rhea', 'planner for ines'].map((n, i) => `<span style="background:${D.ground};color:${D.ink};padding:10px 16px;border-radius:${i % 2 ? '4px' : '999px'};font-size:15px;font-weight:500">${n}</span>`).join('')}</div></div>`;
}

function header(k) {
  const D = DIR[k], W = 1440, Hh = 250, sc = 0.66;
  const logo = k === 'A' ? `<div style="display:flex;align-items:center;gap:8px">${art(AS.A.mark, D.ink, 26)}${art(AS.A.word, D.ink, 21)}</div>` : k === 'B' ? `<div style="display:flex;align-items:center;gap:9px">${icon('B', 24, { radius: 26 })}${art(AS.B.word, D.ink, 19)}</div>` : `<div style="display:flex;align-items:center">${art(AS.C.word, D.ink, 19)}</div>`;
  return `<div class=panel style="background:#fff;padding:0;height:${Hh * sc + 2}px"><div style="width:${W}px;height:${Hh}px;transform:scale(${sc});transform-origin:0 0;position:relative;background:url(${SHOT}) 0 0 / ${W}px auto no-repeat">
    <div style="position:absolute;left:96px;top:8px;width:110px;height:40px;background:#e6e3db"></div>
    <div style="position:absolute;left:106px;top:0;height:56px;display:flex;align-items:center">${logo}</div>
    <div style="position:absolute;left:212px;top:53px;width:78px;height:3px;background:${k === 'C' ? D.ink : D.accent}"></div></div></div>`;
}

function phone(k) {
  const D = DIR[k];
  return `<div class="panel c" style="background:${D.soft};height:${0.66 * 250 + 2}px;gap:34px">
    <div style="display:flex;flex-direction:column;align-items:center;gap:6px">${icon(k, 72, { shadow: true })}<span style="font-size:12px;color:#5f5952">githost</span></div>
    <div style="background:#fff;border-radius:9px 9px 0 0;padding:10px 14px;display:flex;align-items:center;gap:9px;font-size:14px;box-shadow:0 1px 0 rgba(0,0,0,.05);transform:scale(1.25)">${favicon(k, 16)}<span>Overview · githost</span><span style="color:#aaa;margin-left:12px">×</span></div></div>`;
}

function sticker(k) {
  const D = DIR[k];
  let s;
  if (k === 'A') s = `<svg viewBox="0 0 100 100" style="width:210px;transform:rotate(-8deg);filter:drop-shadow(0 6px 10px rgba(0,0,0,.35))"><circle cx="50" cy="50" r="49" fill="#fff"/><circle cx="50" cy="50" r="44" fill="${D.accent}"/>${markIn('A', D.ground, 0.62)}</svg>
    <div style="transform:rotate(6deg);background:#fff;padding:12px 18px;border-radius:12px;filter:drop-shadow(0 6px 10px rgba(0,0,0,.35))">${art(AS.A.word, D.ink, 46)}</div>`;
  else if (k === 'B') s = `<svg viewBox="-6 -6 112 112" style="width:220px;transform:rotate(-10deg);filter:drop-shadow(0 6px 10px rgba(0,0,0,.35))"><rect x="-5" y="-5" width="110" height="110" rx="30" fill="#fff"/><rect width="100" height="100" rx="25" fill="${D.accent}"/>${markIn('B', D.onAccent, 0.66)}</svg>
    <svg viewBox="-10 -112 128 128" style="width:130px;transform:rotate(12deg);filter:drop-shadow(0 6px 10px rgba(0,0,0,.35))"><circle cx="54" cy="-50" r="62" fill="#fff"/><path fill="${D.ink}" fill-rule="evenodd" d="${AS.B.altMark.d}"/></svg>`;
  else s = `<div style="transform:rotate(-6deg);background:#fff;padding:7px;border-radius:16px;filter:drop-shadow(0 6px 10px rgba(0,0,0,.35))"><div style="background:${D.ink};padding:20px 26px 26px;border-radius:11px;position:relative;overflow:hidden">${art(AS.C.word, D.ground, 58)}<div style="height:7px;background:${D.accent};margin:14px -26px -8px"></div></div></div>
    <div style="transform:rotate(9deg);filter:drop-shadow(0 6px 10px rgba(0,0,0,.35))">${icon('C', 120, { radius: 24 })}</div>`;
  return `<div class="panel c" style="background:#3a3d42;height:360px;gap:30px">${s}</div>`;
}

function readme(k) {
  const D = DIR[k];
  const banner = k === 'C' ? `<div style="background:${D.ink};border-radius:8px;padding:34px 0 30px;display:flex;flex-direction:column;align-items:center;gap:14px">${art(AS.C.word, D.ground, 50)}<div style="height:5px;width:180px;background:${D.accent}"></div></div>`
    : k === 'B' ? `<div style="background:${D.ground};border-radius:8px;padding:30px 0;display:flex;justify-content:center;align-items:center;gap:22px">${icon('B', 62, { radius: 24 })}${art(AS.B.word, D.ink, 46)}</div>`
      : `<div style="background:${D.ground};border-radius:8px;padding:28px 0;display:flex;justify-content:center;align-items:center;gap:16px">${art(AS.A.mark, D.ink, 64)}${art(AS.A.word, D.ink, 52)}</div>`;
  return `<div class="panel" style="background:#fff;height:360px;border:1px solid #d9d5ce;padding:0">
    <div style="padding:10px 16px;border-bottom:1px solid #e5e1da;font-size:13px;color:#555;display:flex;gap:8px"><b style="font-weight:500">README.md</b></div>
    <div style="padding:20px 28px">${banner}
    <p style="font-size:15px;line-height:1.55;color:#333;margin:18px 0 12px">githost is where people and agents do real work together, in the open. Every step is visible, credited to whoever took it, and kept in git.</p>
    <div class=mono style="background:#f4f2ee;border-radius:6px;padding:11px 14px;font-size:13px;color:#333">git clone https://githost.ai/ines/atlas</div></div></div>`;
}

for (const [k, n] of [['A', '06'], ['B', '07'], ['C', '08']]) {
  const D = DIR[k];
  const body = fonts + `<div class=row>${hero(k)}</div><div class=cap style="margin:-12px 0 18px">githost.ai, front page</div>
  <div class=row style="grid-template-columns:${0.66 * 1440}px 1fr">${header(k)}${phone(k)}</div><div class=cap style="margin:-12px 0 18px">The app header on today's Overview (real screenshot, logo and active-tab color replaced) · app icon and favicon</div>
  <div class=row style="grid-template-columns:1fr 1fr">${sticker(k)}${readme(k)}</div><div class=cap style="margin:-12px 0 0">Stickers · the README's top</div>`;
  write(`b${n}.html`, page(`${n} · ${k} · ${D.name} · in use`, body));
}
console.log('ok');

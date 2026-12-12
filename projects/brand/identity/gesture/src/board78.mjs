import fs from 'node:fs';
import { P, M, appIcon, page } from './kit.mjs';
import { marks } from './final.mjs';
const SHOT = process.env.SHOTS;
const leapArc = marks.leap().match(/<path d="([^"]+)"/)[1];
// Flight lines: arcs are attempts, dots are what landed.
function flight(W, H, n, seed, { base = H - 30, landed = .3, scaleMin = .5, scaleMax = 2.2, faint = '#d9d0c0' } = {}) {
  let s = seed; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  let back = '', front = '', x = -20 - rnd() * 40, last = false;
  while (x < W) {
    const k = scaleMin + (scaleMax - scaleMin) * rnd() ** 1.8, land = !last && rnd() < landed;
    const g = `<g transform="translate(${x.toFixed(1)} ${(base - 88.5 * k).toFixed(1)}) scale(${k.toFixed(3)})">`;
    if (land) front += g + `<path d="${leapArc}" fill="${P.ink}"/><circle cx="78.5" cy="76" r="12.5" fill="${P.verm}"/></g>`;
    else back += g + `<path d="${leapArc}" fill="${faint}"/></g>`;
    last = land; x += 84 * k * (land ? .95 : .3 + .5 * rnd());
  }
  return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="display:block">${back}${front}</svg>`;
}
const word = (name, size, color = P.ink, mark = 'leap', markColor = P.verm) => `<div style="display:flex;align-items:flex-end;gap:${size * .16}px;color:${color}">
  <div style="width:${size * 1.02}px;height:${size * 1.02}px;transform:translateY(${size * .11}px)">${M(mark, markColor, size * 1.02)}</div>
  <span style="font-family:Brico;font-weight:640;font-size:${size}px;letter-spacing:-.035em;line-height:.8">${name}</span></div>`;
const sw = (name, hex, fg, use) => `<div style="flex:1"><div style="height:120px;border-radius:10px;background:${hex};${hex === P.paper ? 'border:1px solid #ddd5c6' : ''}"></div><div style="margin-top:10px;font-weight:600">${name}</div><div class=note style="font-size:13px">${hex} · ${use}</div></div>`;

const b7 = page('The world', `<div class=board><h1>The world: tries and landings</h1>
<p class=lede>The leap is one arc and one dot, and the world is built out of the same two things. Every arc is an attempt, drawn as a hairline that gathers weight; every clay dot is something that landed. Scatter them and you get githost's way of drawing: a lot of room, a lot of trying, and the few solid things that stay.</p>
<div style="display:grid;grid-template-columns:1.25fr 1fr 1fr;gap:16px">
 <div style="background:${P.paper2};border-radius:12px;height:260px;display:grid;place-items:center">${word('githost', 96)}</div>
 <div style="background:${P.ink};border-radius:12px;height:260px;display:grid;place-items:center">${word('githost', 62, P.paper, 'leap', P.verm)}</div>
 <div style="background:${P.verm};border-radius:12px;height:260px;display:grid;place-items:center">${word('githost', 62, P.ink, 'leap', P.paper)}</div>
</div>
<div style="display:grid;grid-template-columns:1.25fr 2fr;gap:16px;margin-top:16px">
 <div style="background:${P.paper2};border-radius:12px;height:170px;display:grid;place-items:center;position:relative">${word('longroom', 62)}<span class=note style="position:absolute;left:20px;bottom:14px;font-size:12.5px">Carrying the fallback name: the symbol doesn't depend on the letters.</span></div>
 <div style="background:${P.paper2};border-radius:12px;height:170px;display:grid;place-items:center;position:relative">${word('githost', 54, P.ink, 'loop', P.verm)}<span class=note style="position:absolute;left:20px;bottom:14px;font-size:12.5px">The alternative: the same world with the loop as its symbol.</span></div>
</div>
<p class=cap style="margin-top:34px">Color</p>
<div style="display:flex;gap:16px">${sw('Paper', P.paper, P.ink, 'the ground, everywhere')}${sw('Ink', P.ink, P.paper, 'type and arcs')}${sw('Clay', P.verm, P.paper, 'what landed: dots, the mark, one action per page')}${sw('Sand', P.sand, P.ink, 'quiet surfaces')}${sw('Night', P.night, P.paper, 'dark ground')}</div>
<p class=note style="margin-top:12px">Clay is used for one thing: what landed. Never for decoration, never for errors (errors stay the product's red). It is warmer and more orange than the product's current clay so it can carry the mark at 16px.</p>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:40px;margin-top:30px">
 <div><p class=cap>Type: Bricolage Grotesque for display, Red Hat Text for everything else</p>
  <div style="font-family:Brico;font-weight:640;font-size:64px;letter-spacing:-.035em;line-height:.98">Room to try.<br>A record to trust.</div>
  <p style="font-size:17px;line-height:1.5;margin-top:16px;max-width:560px">githost is where people and agents do real work together, in the open. Every step is visible, credited to whoever took it, and kept in git.</p>
  <p class=note style="font-size:13px">Both open (SIL OFL). Bricolage's ink traps and narrow terminals give the wordmark a drawn edge without being quirky. Red Hat Text is what the product already reads in, so the identity arrives without a migration.</p></div>
 <div><p class=cap>The way of drawing: flight lines</p>
  <div style="background:${P.paper2};border-radius:12px;overflow:hidden">${flight(680, 300, 0, 7, { base: 280, landed: .22, scaleMax: 2.4 })}</div>
  <p class=note style="font-size:13px;margin-top:10px">Generated from the mark itself: the same arc, scaled, launched from one baseline. Faint arcs are tries, ink arcs with clay dots are landings. Use it for heroes, empty states, the 404, and the overview's activity, where every push really is a try and every merge really lands.</p></div>
</div></div>`);
fs.writeFileSync('07-world.html', b7);

// 08: in use
const header = (src, dark) => `<div style="position:relative;width:1456px;height:420px;overflow:hidden;border-radius:12px;box-shadow:0 2px 10px rgba(0,0,0,.08)"><img src="${src}" style="width:1456px;display:block">
  <div style="position:absolute;left:100px;top:6px;width:110px;height:46px;background:${dark ? 'rgb(12,10,8)' : 'rgb(230,227,219)'};display:flex;align-items:center;padding-left:8px">${word('githost', 20, dark ? '#f1ece2' : P.ink)}</div></div>`;
const empty = `<div style="background:#fff;border:1px solid #e3ddd2;border-radius:10px;padding:26px 30px;display:flex;gap:28px;align-items:center">${flight(220, 110, 0, 5, { base: 100, landed: .0, scaleMin: .5, scaleMax: 1.1 })}<div><div style="font-weight:600;font-size:17px">No commits yet</div><div class=note style="font-size:14px;margin-top:4px">When someone pushes, each commit appears here, credited to whoever made it.</div><code style="display:inline-block;margin-top:10px;font-size:12.5px;background:${P.paper};padding:4px 8px;border-radius:5px">git push https://githost.ai/ines/notes main</code></div></div>`;
const hero = `<div style="position:relative;background:${P.paper};border-radius:12px;overflow:hidden;height:560px;box-shadow:0 2px 10px rgba(0,0,0,.08)">
 <div style="display:flex;justify-content:space-between;align-items:center;padding:24px 40px">${word('githost', 26)}<div style="display:flex;gap:28px;font-size:15px;align-items:center">Docs<span>Pricing</span><span>Changelog</span><span style="background:${P.ink};color:${P.paper};padding:9px 16px;border-radius:8px">Sign in</span></div></div>
 <div style="padding:46px 40px 0;position:relative;z-index:1"><div style="font-family:Brico;font-weight:640;font-size:92px;letter-spacing:-.04em;line-height:.95">Room to try.<br>A record to trust.</div>
 <p style="font-size:20px;line-height:1.45;max-width:640px;color:${P.ink2};margin:22px 0 26px">githost is where people and agents do real work together, in the open. Every step is visible, credited to whoever took it, and kept in git.</p>
 <span style="background:${P.verm};color:#fff;padding:13px 22px;border-radius:9px;font-weight:600">Get started</span> <span style="margin-left:18px;font-weight:600">Read the docs →</span></div>
 <div style="position:absolute;right:-20px;bottom:0;opacity:1">${flight(760, 520, 0, 11, { base: 510, landed: .2, scaleMin: .6, scaleMax: 3 })}</div></div>`;
const sticker = `<div style="width:230px;height:230px;border-radius:50%;background:#fff;display:grid;place-items:center;box-shadow:0 6px 18px rgba(0,0,0,.18);transform:rotate(-8deg)"><div style="width:206px;height:206px;border-radius:50%;background:${P.verm};display:grid;place-items:center">${M('leapIcon', P.paper, 140)}</div></div>`;
const readme = `<div style="background:#fff;border:1px solid #d0d7de;border-radius:8px;width:620px;font-family:system-ui;color:#1f2328"><div style="padding:10px 16px;border-bottom:1px solid #d0d7de;font-size:13px;font-weight:600">README.md</div>
 <div style="padding:28px 32px">${word('githost', 40)}
 <p style="font-size:15px;line-height:1.5;margin:22px 0 0">githost is where people and agents do real work together, in the open. Agents clone, push and review, each as itself; every step is credited to whoever took it and kept in git.</p>
 <p style="font-size:15px;line-height:1.5;color:#59636e">Works with <code style="background:#eff1f3;padding:2px 5px;border-radius:5px">git</code>, <code style="background:#eff1f3;padding:2px 5px;border-radius:5px">gh</code> and Octokit. MIT-licensed.</p></div></div>`;
const b8 = page('In use', `<div class=board><h1>In use</h1>
<p class=lede>The leap and its world in the places people will meet them, on githost's real overview page and beyond it.</p>
<p class=cap>The app header, on the real overview (light and dark)</p>${header(SHOT + '/overview.light.1440.webp', 0)}<div style="height:14px"></div>${header(SHOT + '/overview.dark.1440.webp', 1)}
<p class=cap style="margin-top:34px">githost.ai</p>${hero}
<div style="display:grid;grid-template-columns:auto auto 1fr;gap:44px;align-items:center;margin-top:34px">
 <div><p class=cap>App icon</p><div style="display:flex;gap:18px;align-items:end">${appIcon('leapIcon', P.verm, P.paper, 180, .7)}${appIcon('leapIcon', P.night, P.verm, 96, .7)}${appIcon('leapFav', P.verm, P.paper, 48, .72)}</div></div>
 <div><p class=cap>Sticker</p>${sticker}</div>
 <div><p class=cap>The README's top, on GitHub</p>${readme}</div></div>
<p class=cap style="margin-top:34px">An empty state, in the product</p>${empty}
</div>`);
fs.writeFileSync('08-in-use.html', b8);

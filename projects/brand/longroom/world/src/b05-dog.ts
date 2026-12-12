// Board 05: the long dog. The character, its story, how it stretches, asleep, its word and its colors.
import { K, DOG, dogSvg, iconSvg, word, fonts } from './dogapps.ts';

const sw = (hex: string, name: string, dark = false) => `<div style="display:flex;flex-direction:column;gap:5px;width:108px"><div style="height:54px;border-radius:3px;background:${hex};box-shadow:inset 0 0 0 1px rgba(0,0,0,.08)"></div><b style="font-size:12.5px">${name}</b><span style="font:12px ui-monospace,Menlo,monospace;color:${K.ink2}">${hex}</span></div>`;

process.stdout.write(`<!doctype html><meta charset=utf-8><style>${fonts}
*{margin:0;box-sizing:border-box}body{width:1800px;background:${K.paper};color:${K.ink};font-family:RHT}
.lab{font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#8d867a;font-weight:600}
.cap{font-size:15px;line-height:1.5;color:${K.ink2}}
</style>
<div style="background:${K.cobalt};padding:64px 72px 0;position:relative;height:900px;overflow:hidden">
  <div class="lab" style="color:${K.blush}">Longroom · world · 05</div>
  <div style="font-family:BG;font-weight:800;font-size:64px;letter-spacing:-0.03em;color:${K.paper};margin-top:12px;line-height:1">The long dog</div>
  <p style="font-size:19px;line-height:1.5;color:${K.blush};max-width:780px;margin-top:18px">Longroom's mark is a dachshund, cut from paper with scissors. It's a warm pun on the name: a dog that's mostly room. It doesn't explain git or agents, any more than an octocat does. It's someone you'd be glad to find in the room when you open it in the morning.</p>
  <div style="position:absolute;left:60px;bottom:30px">${dogSvg(DOG.cobalt, 500, { len: 660, seed: 3, pose: 'trot' })}</div>
</div>
<div style="padding:56px 72px 64px">
  <div style="display:grid;grid-template-columns:1.25fr 1fr;gap:64px">
    <div>
      <div class="lab">It's as long as the room</div>
      <p class="cap" style="margin:8px 0 22px;max-width:760px">The dog's body stretches to fit whatever it's in, and its head, legs and tail stay the same. A favicon gets a short dog, a README banner a long one, and the front page one that runs the width of the screen. A program that runs for years gets a very long dog. That's the whole system.</p>
      <div style="display:flex;flex-direction:column;gap:18px;align-items:flex-start">
        ${dogSvg(DOG.paper, 120, { len: 160, seed: 5 })}
        ${dogSvg(DOG.paper, 120, { len: 520, seed: 6 })}
        ${dogSvg(DOG.paper, 120, { len: 1100, seed: 7 })}
      </div>
    </div>
    <div>
      <div class="lab">Four things it does</div>
      <p class="cap" style="margin:8px 0 18px">It <b>trots</b>, with its ears flying and its tail up: that's the front page, work under way. It <b>stands</b> and listens. It <b>bows</b> to play, chest down and rump up. On a body this long, the bow is a long slope, and only this dog can do it. Use it for invitations: "Create a longroom", or a first push. And it <b>sleeps</b>, for waiting and overnight runs.</p>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:14px">
        <div style="background:${K.paper2};border-radius:6px;padding:18px">${dogSvg(DOG.paper, 96, { len: 300, seed: 21 })}</div>
        <div style="background:${K.paper2};border-radius:6px;padding:18px">${dogSvg(DOG.paper, 96, { len: 300, seed: 22, pose: 'bow' })}</div>
      </div>
      <div style="background:${K.night};border-radius:6px;padding:30px 26px 22px">${dogSvg(DOG.night, 120, { len: 430, sleep: true, seed: 4 })}<p style="font-size:14px;color:${K.ntext2};margin-top:14px">Nothing has changed since last night.</p></div>
      <div class="lab" style="margin-top:36px">The icon: the dog looks out of its tile</div>
      <div style="display:flex;gap:22px;align-items:end;margin-top:14px">${iconSvg(DOG.cobalt, 128)}${iconSvg(DOG.cobalt, 64)}${iconSvg(DOG.cobalt, 32)}${iconSvg(DOG.cobalt, 16)}${iconSvg(DOG.paper, 64)}</div>
    </div>
  </div>
  <div style="display:grid;grid-template-columns:1.25fr 1fr;gap:64px;margin-top:56px">
    <div>
      <div class="lab">The word, cut from the same paper</div>
      <div style="display:flex;gap:28px;align-items:center;margin-top:18px">${word(K.ink, 96)}</div>
      <div style="display:flex;gap:24px;align-items:center;margin-top:24px">
        <span style="display:flex;align-items:center;gap:14px;background:${K.cobalt};padding:18px 24px;border-radius:6px">${iconSvg(DOG.cobalt, 44)}${word(K.paper, 40)}</span>
        <span style="display:flex;align-items:center;gap:14px;background:${K.night};padding:18px 24px;border-radius:6px">${iconSvg(DOG.cobalt, 44)}${word(K.ntext, 40)}</span>
      </div>
      <p class="cap" style="margin-top:16px;max-width:760px">Bricolage Grotesque 800, run through the same scissors as the dog, so the letters have the dog's edges: slightly wandering cuts, never vector-perfect. Interface text stays Red Hat Text, as it is in the product.</p>
    </div>
    <div>
      <div class="lab">The paper</div>
      <div style="display:flex;flex-wrap:wrap;gap:14px 12px;margin-top:16px">${sw(K.cobalt, 'cobalt')}${sw(K.coral, 'coral')}${sw(K.blush, 'blush')}${sw(K.vermilion, 'vermilion')}${sw(K.paper, 'paper')}${sw(K.ink, 'ink')}${sw(K.night, 'night')}</div>
      <p class="cap" style="margin-top:16px">Cobalt and coral are for brand moments: the front page's night, the README, stickers. In the product the dog is ink with a vermilion ear on paper, or coral on night. The colors are cut, never blended.</p>
    </div>
  </div>
</div>`);

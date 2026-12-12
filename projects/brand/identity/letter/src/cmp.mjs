import { AS, DIR, art, icon, page, write } from './kit.mjs';
const col = (k) => { const D = DIR[k]; return `<div style="display:flex;flex-direction:column;gap:16px">
 <div class="panel c" style="background:${D.soft};height:300px">${icon(k, 200, { shadow: true })}</div>
 <div class="panel c" style="background:${D.ground};height:150px">${art(AS[k].word, D.ink, k === 'A' ? 74 : 64)}</div>
 <div class="panel c" style="background:#fff;height:90px;gap:22px">${[48, 32, 24, 16].map((s) => icon(k, s)).join('')}</div>
 <div style="font-size:20px;font-weight:500;margin-top:6px">${k} · ${D.name}</div>
 <div style="font-size:15px;line-height:1.5;color:#4d4741">${{ A: 'The g and the h on one stem. Calm, tall, exact. Its symbol is the most unusual; it leans hardest on the letters g and h.', B: 'Heavy, round letters whose counters float up and to the right. Warm, glad, confident. The idea survives any name with a bowl in it.', C: 'Heavy soft-square letters that join on the x-height. Bold and graphic, with the most voice as a wordmark; the yellow line is its world.' }[k]}</div></div>`; };
write('b09.html', page('09 · The three, side by side', `<div class=row style="grid-template-columns:1fr 1fr 1fr;gap:28px">${col('A')}${col('B')}${col('C')}</div>`));

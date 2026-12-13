// Moth color and detail studies. node explore-moth.ts <out.html>
import fs from 'node:fs';
import { moth } from './moth.ts';

const out = process.argv[2];
const cells: string[] = [];
const cell = (svg: string, label: string, bg: string) =>
  cells.push(`<figure style="background:${bg}"><div class="m">${svg}</div><figcaption>${label}</figcaption><div class="s">${[96, 48, 32, 24, 16].map((s) => `<span style="width:${s}px;height:${s * 1.2}px">${svg}</span>`).join('')}</div></figure>`);

const lime = '#CDF564', mint = '#B9F0C8', plum = '#5B2A4E', ink = '#0F1A14', paper = '#F4F3EE', night = '#0A0F0C';
const grad = (id: string, a: string, b: string) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;

cell(moth({ id: 'a', wing: lime, body: ink, rim: plum, ring: plum }), 'lime, plum rim, open windows', paper);
cell(moth({ id: 'b', wing: 'url(#bg)', wing2: 'url(#bg2)', defs: grad('bg', '#E4FF9A', '#B5EC4A') + grad('bg2', '#C9F46A', '#8FD63C'), body: '#F6F7EF', rim: '#C58BB0', ring: '#F2C14E', window: '#FFF3C4' }), 'night, lit windows, gradient wing', night);
cell(moth({ id: 'c', wing: ink, body: ink, ring: lime }), 'ink, lime rings, open windows', paper);
cell(moth({ id: 'd', wing: ink, body: ink, rim: '#2A3A31', ring: paper }), 'ink on lime', lime);
cell(moth({ id: 'e', wing: mint, wing2: '#A3E6B8', body: '#FDFDF8', rim: '#8E5C86', ring: '#F2C14E' }), 'pale luna, open windows', night);
cell(moth({ id: 'f', wing: paper, body: paper, rim: paper, ring: lime }), 'paper, lime rings, on night', night);
cell(moth({ id: 'g', wing: '#3D2BFF', body: '#3D2BFF', ring: lime }), 'electric blue, lime rings', paper);
cell(moth({ id: 'h', wing: lime, body: ink, ring: ink, vein: '#A8D94A' }), 'lime, veins, ink rings', night);

fs.writeFileSync(out, `<!doctype html><meta charset="utf-8"><style>
body{margin:0;padding:24px;background:#ddd;font:13px system-ui;display:grid;grid-template-columns:repeat(4,1fr);gap:16px}
figure{margin:0;padding:20px;border-radius:12px}.m svg{width:100%;height:330px;display:block}
figcaption{color:#888;margin:6px 0}.s{display:flex;gap:14px;align-items:flex-end}.s span{display:block}.s svg{width:100%;height:100%}
</style>${cells.join('')}`);

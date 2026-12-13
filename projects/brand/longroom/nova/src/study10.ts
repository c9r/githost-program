// Study 10: the wordmark beside the mark, in candidate faces.
import { page } from './lib.ts';
import { shaped } from './study9.ts';
import { C } from './field.ts';
import fs from 'node:fs';

const mark = shaped('m8').svg({ only: 'h0' });
const faces: [string, string][] = [
  ['Fraunces', 'font-family:Fraunces;font-weight:400;font-variation-settings:"SOFT" 100,"WONK" 0,"opsz" 144'],
  ['Fraunces italic', 'font-family:Fraunces;font-style:italic;font-weight:350;font-variation-settings:"SOFT" 50,"opsz" 144'],
  ['Newsreader', 'font-family:Newsreader;font-weight:400;font-variation-settings:"opsz" 72'],
  ['Newsreader italic', 'font-family:Newsreader;font-style:italic;font-weight:400;font-variation-settings:"opsz" 72'],
  ['Instrument Serif', 'font-family:"Instrument Serif"'],
  ['Gloock', 'font-family:Gloock'],
  ['DM Serif italic', 'font-family:"DM Serif";font-style:italic'],
  ['Young Serif', 'font-family:"Young Serif"'],
  ['Bricolage', 'font-family:Bricolage;font-weight:500;font-variation-settings:"opsz" 96,"wdth" 90'],
  ['Funnel', 'font-family:Funnel;font-weight:500'],
  ['Familjen', 'font-family:Familjen;font-weight:500'],
  ['Geist', 'font-family:Geist;font-weight:500;letter-spacing:-.03em'],
  ['Schibsted', 'font-family:Schibsted;font-weight:600;letter-spacing:-.03em'],
  ['Hanken', 'font-family:Hanken;font-weight:500;letter-spacing:-.02em'],
];
const css = `body{background:${C.night};color:${C.bone};display:grid;grid-template-columns:1fr 1fr;gap:0;padding:20px}
.c{display:flex;align-items:center;gap:22px;padding:26px 30px;border-bottom:1px solid #222}
.c svg{width:72px;height:72px}.w{font-size:76px;line-height:1}.n{font:12px Geist;color:#777;width:120px}`;
const body = faces.map(([n, st]) => `<div class="c"><span class="n">${n}</span><svg viewBox="55 55 190 190">${mark}</svg><span class="w" style='${st}'>longroom</span></div>`).join('');
fs.writeFileSync(process.argv[2], page(css, body));

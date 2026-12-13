// Study 11: mark seeds at fewer rings, upright, at 120/48/24.
import { shaped } from './study9.ts';
import { C } from './field.ts';
import fs from 'node:fs';
let html = `<html><body style="margin:0;background:${C.night};display:grid;grid-template-columns:repeat(4,1fr);gap:10px;padding:10px;font:11px sans-serif;color:#888">`;
for (let k = 0; k < 16; k++) {
  const svg = shaped('n' + k, 8).svg({ only: 'h0' });
  html += `<div>${[120, 48, 24].map(z => `<svg viewBox="55 55 190 190" width="${z}" height="${z}" style="margin-right:12px">${svg}</svg>`).join('')}<div>n${k}</div></div>`;
}
fs.writeFileSync(process.argv[2], html + '</body></html>');

import { FORMS, body } from './pierced.ts';
import { fontCSS, write } from './lib.ts';
const cells = FORMS.map((f) => `<div><p>${f.name}</p>${[['#fafaf7', '#141311', 'none'], ['#0f0e0d', '#f2f1ed', 'none'], ['#0f0e0d', '#2a2926', '#ff8a5c']].map(([bg, fg, th]) => `<svg viewBox="0 0 100 100" width="260" style="background:${bg}">${body(f, fg, th)}</svg>`).join('')}${[32, 16].map((s) => `<svg viewBox="0 0 100 100" width="${s}" style="background:#fafaf7;margin:4px">${body(f, '#141311')}</svg>`).join('')}</div>`).join('');
console.log(write('sp.html', `<!doctype html><meta charset=utf-8><style>${fontCSS}body{font-family:'Red Hat Text';display:grid;grid-template-columns:1fr 1fr;gap:16px;margin:16px}svg{margin-right:6px;vertical-align:bottom}</style>${cells}`));

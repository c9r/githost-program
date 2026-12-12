import {marks} from './marks.mjs';
const cell=(m,i)=>`<div class="c"><div class="big"><svg viewBox="0 0 100 100">${m[1]}</svg></div><div class="sm"><svg viewBox="0 0 100 100" width="16" height="16">${m[1]}</svg><svg viewBox="0 0 100 100" width="32" height="32" class="inv">${m[1]}</svg></div><div class="n"><b>${String(i+1).padStart(2,'0')}</b> ${m[0]}</div></div>`;
const html=`<!doctype html><meta charset=utf-8><style>
@font-face{font-family:RHT;src:url(${process.env.TOOLS}/node_modules/@fontsource/red-hat-text/files/red-hat-text-latin-400-normal.woff2)}
@font-face{font-family:RHT;font-weight:600;src:url(${process.env.TOOLS}/node_modules/@fontsource/red-hat-text/files/red-hat-text-latin-600-normal.woff2)}
body{margin:0;background:#f4f1ea;color:#1d1a17;font-family:RHT;--a:#c2492f;--bg:#f4f1ea;padding:48px 56px}
h1{font-weight:600;font-size:28px;margin:0 0 4px}p{margin:0 0 28px;color:#6b645b;font-size:15px}
.g{display:grid;grid-template-columns:repeat(8,1fr);gap:14px}
.c{background:#fbfaf6;border-radius:6px;padding:14px 10px 10px;display:flex;flex-direction:column;align-items:center}
.big svg{width:92px;height:92px;fill:currentColor;display:block}
.sm{display:flex;gap:10px;align-items:center;margin:8px 0 6px}.sm svg{fill:currentColor}
.inv{background:#1d1a17;color:#f4f1ea;--bg:#1d1a17;border-radius:7px;padding:4px;box-sizing:content-box;width:24px!important;height:24px!important}
.n{font-size:11.5px;color:#6b645b;text-align:center}.n b{color:#1d1a17}
</style><h1>${process.env.TITLE}</h1><p>${process.env.SUB}</p><div class="g">${marks.map(cell).join('')}</div>`;
process.stdout.write(html);

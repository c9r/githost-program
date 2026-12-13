import { page, render } from './lib.ts';
import { sign, SIGN_NIGHT, SIGN_DAY } from './sign.ts';
const out = process.argv[2];
const row = (st: any) => `<div style="display:flex;gap:16px;align-items:center;background:${st.bg};padding:12px">${sign(st, 360, 'a' + Math.random().toString(36).slice(2, 6))}${[96, 48, 32, 16].map((s) => sign(st, s, 'b' + s + Math.random().toString(36).slice(2, 5))).join('')}</div>`;
await render(page(row(SIGN_NIGHT) + row(SIGN_DAY) + row({ ...SIGN_DAY, bellFill: '#0e1116', w: 6 }), 'body{padding:10px}'), out, 1000, 1180, 1);

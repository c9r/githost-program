import {lockAt} from './lsm.mjs';const T=process.env.TOOLS+'/node_modules/';
const band=(gr,bg,M)=>`<div style="background:${bg};display:flex;gap:40px;align-items:center;padding:10px 16px;height:${M+30}px">${lockAt(M,null,gr)}${lockAt(M,6.5,gr)}</div>`;
process.stdout.write(`<!doctype html><meta charset=utf-8><style>body{margin:0;background:#fff;width:520px}</style>${[18,20].map(M=>band('sand','#eeebe5',M)+band('ink','#110f0d',M)).join('')}`);

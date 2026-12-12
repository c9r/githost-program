import {optA} from './r2.mjs';import {slide} from '../w/slide.mjs';
const N='#141A36',Y='#F7B21B',P='#F7F3EA';
// lockup: mark height = 0.62*cap-ish; h = wordmark font size in px
export function lockA(mode,h,{inner=false}={}){const o=mode=='light'?optA(N,Y):optA(P,Y);const top=mode=='light'?N:P;
 const fs_=h, k=fs_*0.70/58, mw=84*k, gap=fs_*0.24, base=fs_*0.95;
 const W=o.w*fs_/100, H=fs_*1.2;
 const inner_=`<g transform="translate(${-9*k} ${base-79*k+0.01*fs_}) scale(${k})">${slide({c:-8,g:2.5,s:24,r:29,top,bot:Y})}</g><g transform="translate(${mw+gap} 0) scale(${fs_/100})">${o.svg}</g>`;
 const vw=mw+gap+W;
 return inner?{inner:inner_,w:vw,h:H}:`<svg viewBox="0 0 ${vw.toFixed(1)} ${H.toFixed(1)}" width="${vw.toFixed(1)}" height="${H.toFixed(1)}" style="flex:none">${inner_}</svg>`;}

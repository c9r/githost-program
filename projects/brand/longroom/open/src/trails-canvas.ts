// Star trails as light: a script for the browser, inlined into boards.
// Exported as a string so boards can embed it with <script>.
// Each <canvas data-trails="seed,count,now,cx,cy,scale,mode"> gets drawn.
//   mode: night (additive light on dark) | day (ink on paper)

export const TRAILS_JS = String.raw`
(() => {
  function rng(seed){let a=seed>>>0;return()=>{a=(a+0x6d2b79f5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}}
  for (const c of document.querySelectorAll('canvas[data-trails]')) {
    const [seed,count,now,cx,cy,scale,mode,accentRaw,gainRaw] = c.dataset.trails.split(',');
    const accent = accentRaw ? accentRaw.replaceAll(' ', ',') : '';
    const gain = gainRaw ? +gainRaw : 1;
    const dpr = window.devicePixelRatio || 1;
    const W = c.clientWidth, H = c.clientHeight;
    c.width = W*dpr; c.height = H*dpr;
    const g = c.getContext('2d'); g.scale(dpr,dpr);
    const R = rng(+seed), N = +count, X = W*(+cx), Y = H*(+cy), S = Math.max(W,H)*(+scale);
    const night = mode !== 'day';
    g.globalCompositeOperation = night ? 'lighter' : 'multiply';
    const nowA = (+now - 90) * Math.PI/180;
    for (let i=0;i<N;i++){
      const r = S * Math.sqrt(0.0004 + R()*0.9996);
      const mag = R()**3;
      const sweep = (0.25 + 0.75*R()**0.7) * Math.PI * (0.55 + 0.9*R());
      const w = 0.5 + 2.6*mag + (R()<0.02?2:0);
      const end = nowA - R()*0.06;
      const warm = R();
      let col;
      if (night) col = accent && warm < 0.06 ? accent : warm<0.18 ? '255,214,170' : warm<0.32 ? '190,205,255' : '232,238,255';
      else col = accent && warm < 0.06 ? accent : '18,20,38';
      const sw = Math.min(sweep, Math.PI*1.9);
      const op = gain * (night ? 0.12 + 0.88*mag : 0.16 + 0.84*mag);
      // a conic gradient follows the arc exactly: faint where the trail began,
      // full where it is now
      const grad = g.createConicGradient(end - sw, X, Y);
      const e = sw/(2*Math.PI);
      grad.addColorStop(0, 'rgba('+col+',0)');
      grad.addColorStop(e*0.5, 'rgba('+col+','+(op*0.3).toFixed(3)+')');
      grad.addColorStop(e, 'rgba('+col+','+op.toFixed(3)+')');
      grad.addColorStop(Math.min(1,e+0.001), 'rgba('+col+',0)');
      g.strokeStyle = grad; g.lineWidth = w; g.lineCap = 'butt';
      g.beginPath(); g.arc(X,Y,r,end - sw,end); g.stroke();
      if (night && mag>0.35){ // bloom on the brightest
        g.strokeStyle='rgba('+col+','+(0.05*mag).toFixed(3)+')'; g.lineWidth=w*6;
        g.beginPath(); g.arc(X,Y,r,end-sweep*0.35,end); g.stroke();
      }
    }
  }
})();
`;

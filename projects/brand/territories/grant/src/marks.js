// The grant: mark geometry, shared by every board. viewBox 0 0 64 64.
// Tangent: circles nested inside one another, all touching at one point (the person).
// Each stroke's outer edge meets the same point, so the root is where every line ends.
window.MK = (() => {
  const f = (n) => +n.toFixed(2);
  // strokes: outermost first. ratios: radius of each circle's outer edge relative to the outer one.
  function tangent({ strokes = [4.6, 3.6, 2.8], ratios = [1, 0.64, 0.32], dot = 0, dotColor = 'var(--clay)', root = 'bottom', fill = 'none' } = {}) {
    const R = 32; let s = '';
    strokes.forEach((w, i) => {
      const ro = R * ratios[i]; const r = ro - w / 2; // centerline radius
      const cy = 64 - ro; // outer edge touches y=64
      s += `<circle cx="32" cy="${f(cy)}" r="${f(r)}" fill="none" stroke="currentColor" stroke-width="${w}"/>`;
    });
    if (dot) s += `<circle cx="32" cy="${f(64 - dot)}" r="${dot}" fill="${dotColor}"/>`;
    const rot = { bottom: 0, left: 90, top: 180, right: -90 }[root];
    return rot ? `<g transform="rotate(${rot} 32 32)">${s}</g>` : s;
  }
  // Solid small-size master: disc, a paper ring, a disc: reads at 16px.
  function tangentSolid({ ratios = [1, 0.7, 0.42], gap = 0, dot = 0 } = {}) {
    const R = 32; const [a, b, c] = ratios.map((x) => R * x);
    return `<circle cx="32" cy="${64 - a}" r="${a}" fill="currentColor"/><circle cx="32" cy="${64 - b}" r="${b}" fill="var(--bg)"/><circle cx="32" cy="${64 - c}" r="${c}" fill="currentColor"/>` + (dot ? `<circle cx="32" cy="${64 - dot}" r="${dot}" fill="var(--clay)"/>` : '');
  }
  // Corner: squares nested, all sharing the bottom-left corner.
  function corner({ strokes = [4.4, 3.6, 2.8], ratios = [1, 0.64, 0.32], dot = 0 } = {}) {
    let s = '';
    strokes.forEach((w, i) => {
      const side = 64 * ratios[i];
      s += `<rect x="${w / 2}" y="${f(64 - side + w / 2)}" width="${f(side - w)}" height="${f(side - w)}" fill="none" stroke="currentColor" stroke-width="${w}"/>`;
    });
    if (dot) s += `<rect x="0" y="${64 - dot * 2}" width="${dot * 2}" height="${dot * 2}" fill="var(--clay)"/>`;
    return s;
  }
  const svg = (inner, size, fg, bg, extra = '') => `<svg viewBox="0 0 64 64" width="${size}" height="${size}" style="color:${fg};--bg:${bg};overflow:visible;${extra}">${inner}</svg>`;
  // The recommended mark at each optical size.
  const mark = {
    // optical masters: strokes thicken and circles thin out as the size drops
    large: () => tangent({ strokes: [4.6, 3.8, 3.2], ratios: [1, 0.635, 0.31] }),
    mid: () => tangent({ strokes: [5.8, 5.0, 4.4], ratios: [1, 0.625, 0.32] }),
    small: () => tangent({ strokes: [6.4, 5.6], ratios: [1, 0.6] }) + `<circle cx="32" cy="${64 - 0.22 * 32}" r="${0.22 * 32}" fill="currentColor"/>`,
  };
  const wm = (key = 'm500', h = 40, color = 'currentColor') => { const w = window.WM[key]; const [, , vw, vh] = w.vb.split(' ').map(Number); return `<svg viewBox="${w.vb}" height="${h}" width="${f(h * vw / vh)}" style="display:block"><path fill="${color}" d="${w.d}"/></svg>`; };
  // Lockup: the mark's root sits on the wordmark's baseline; its top at the ascender. H = wordmark box height.
  const lockup = (H, opt = {}) => { const { key = 'm500', master, gap = 0.3 } = opt; const ms = H * 0.80; const m = master || (ms < 22 ? mark.small : ms < 60 ? mark.mid : mark.large);
    return `<span style="display:inline-flex;align-items:flex-start;gap:${f(H * gap)}px;line-height:0">${svg(m(), f(ms), 'currentColor', 'var(--bg)', `margin-top:${f(H * 0.749 - ms + H * 0.008)}px;flex:none`)}${wm(key, H)}</span>`; };
  return { tangent, tangentSolid, corner, svg, mark, wm, lockup };
})();

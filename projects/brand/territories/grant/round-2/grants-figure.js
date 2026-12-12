// The grants figure, in the record's language. Returns standalone SVG strings (text stays text).
// Circles: each grant, inside the one it came from, all tangent at one point on the record's rule.
// The seal (the record's clay square) stands on the rule at that point: the person every grant ends at.
window.GF = (() => {
  const T = {
    light: { ground: '#fbfaf7', ink: '#1c1916', muted: '#625c55', rule: '#dcd8d0', seal: '#c13d26' },
    dark: { ground: '#151311', ink: '#eee8de', muted: '#a59c90', rule: '#36312c', seal: '#ef6b52' },
  };
  const f = (n) => +n.toFixed(2);
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const SANS = "'Red Hat Text', system-ui, sans-serif", MONO = "'JetBrains Mono', ui-monospace, monospace", SERIF = "Newsreader, Georgia, serif";

  // chain: [{name, sub, scope}] outermost first (the person first).
  // opts: D outer diameter; ratios; stroke; revokedFrom: index whose circle (and everything inside) is revoked;
  // labels: 'inside' | 'side'; caption; theme; pad; ruleExt (how far the rule runs past the circles)
  function figure(chain, o = {}) {
    const { D = 480, ratios = [1, 0.64, 0.31], stroke = 1, rw = 2, revokedFrom = -1, labels = 'inside', caption = '', theme = 'light',
      nameSize = 15, monoSize = 12.5, seal = 12, ruleExt = 40, sideW = 0, title = 'Grants', bg = true, revokedNote = '' } = o;
    const c = T[theme];
    const padTop = 8, capH = caption ? 46 : 14;
    const W = D + ruleExt * 2 + sideW, cx = ruleExt + D / 2, ruleY = padTop + D;
    const H = ruleY + seal * 0 + capH + 6;
    let s = '';
    if (bg) s += `<rect width="${W}" height="${H}" fill="${c.ground}"/>`;
    // the record's rule
    s += `<line x1="0" y1="${f(ruleY + rw / 2)}" x2="${W - sideW}" y2="${f(ruleY + rw / 2)}" stroke="${c.ink}" stroke-width="${rw}"/>`;
    chain.forEach((g, i) => {
      const d = D * ratios[i], r = d / 2 - stroke / 2, cy = ruleY - d / 2;
      const gone = revokedFrom >= 0 && i >= revokedFrom;
      const col = gone ? c.muted : c.ink;
      s += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="none" stroke="${col}" stroke-width="${stroke}"${gone ? '' : ' stroke-opacity="0.7"'}${gone ? ` stroke-dasharray="${f(stroke * 0.01 + 0.1)} ${f(stroke * 4)}" stroke-linecap="round" stroke-width="${f(stroke * 1.9)}"` : ''}/>`;
      const top = ruleY - d;
      const nameW = g.name.length * nameSize * 0.53;
      if (labels === 'inside') {
        const ny = top + (i === chain.length - 1 ? 0.30 : 0.105) * d * (i === 0 ? 1 : 1.25) + nameSize;
        s += `<text x="${f(cx)}" y="${f(ny)}" text-anchor="middle" font-family="${SANS}" font-size="${nameSize}" font-weight="500" fill="${col}">${esc(g.name)}${g.sub ? `<tspan font-weight="400" fill="${c.muted}"> ${esc(g.sub)}</tspan>` : ''}</text>`;
        if (g.scope) s += `<text x="${f(cx)}" y="${f(ny + monoSize + 6)}" text-anchor="middle" font-family="${MONO}" font-size="${monoSize}" fill="${c.muted}">${esc(g.scope)}</text>`;
        if (gone) { const sw = (g.name.length + (g.sub ? g.sub.length + 1 : 0)) * nameSize * 0.43; s += `<line x1="${f(cx - sw / 2 - 3)}" y1="${f(ny - nameSize * 0.32)}" x2="${f(cx + sw / 2 + 3)}" y2="${f(ny - nameSize * 0.32)}" stroke="${c.muted}" stroke-width="1.2"/>`; }
      } else {
        // side labels: a hairline leader from each circle's top to a list on the right
        const lx = ruleExt + D + ruleExt * 0.4, ly = top + 1;
        s += `<line x1="${f(cx)}" y1="${f(ly)}" x2="${f(lx - 6)}" y2="${f(ly)}" stroke="${c.rule}" stroke-width="1"/>`;
        s += `<text x="${f(lx)}" y="${f(ly + nameSize * 0.36)}" font-family="${SANS}" font-size="${nameSize}" font-weight="500" fill="${col}">${esc(g.name)}${g.sub ? `<tspan font-weight="400" fill="${c.muted}"> ${esc(g.sub)}</tspan>` : ''}${g.scope ? `<tspan font-family="${MONO}" font-weight="400" font-size="${monoSize}" fill="${c.muted}">  ${esc(g.scope)}</tspan>` : ''}</text>`;
      }
    });
    // the seal: the person, standing on the rule where every circle meets
    const sd = 5.2 * rw; s += `<circle cx="${f(cx)}" cy="${f(ruleY - sd / 2)}" r="${f(sd / 2)}" fill="${c.seal}"/>`;
    if (caption) s += `<text x="${f(cx)}" y="${f(ruleY + 32)}" text-anchor="middle" font-family="${SERIF}" font-weight="500" font-size="${f(nameSize * 1.15)}" fill="${c.ink}">${esc(caption)}</text>`;
    const desc = chain.map((g, i) => `${g.name}${g.scope ? ' (' + g.scope + ')' : ''}${revokedFrom >= 0 && i >= revokedFrom ? ', revoked' : ''}`).join(', inside ');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${f(W)} ${f(H)}" width="${f(W)}" height="${f(H)}" role="img" aria-label="${esc(title)}: ${esc(desc)}"><title>${esc(title)}</title><desc>${esc(desc)}. Every grant ends at ${esc(chain[0].name)}.</desc>${s}</svg>`;
  }
  const chain = [
    { name: 'ines', scope: 'may push to atlas' },
    { name: 'planner', sub: 'for ines', scope: 'docs/*' },
    { name: 'docs-writer', scope: 'docs/api' },
  ];
  return {
    T, figure, chain,
    hero: (theme = 'light', bg = false) => figure(chain, { bg, D: 500, theme, caption: 'Every grant ends at ines.', nameSize: 14, monoSize: 12.5, seal: 13, ruleExt: 70, title: 'Grants on githost' }),
    docsBefore: (theme = 'light', bg = false) => figure(chain, { bg, D: 380, theme, caption: 'Before: three grants, one chain.', nameSize: 13.5, monoSize: 12, seal: 11, ruleExt: 44, title: 'A chain of grants' }),
    docsAfter: (theme = 'light', bg = false) => figure(chain, { bg, D: 380, theme, revokedFrom: 1, caption: 'ines revokes planner. docs-writer goes with it.', nameSize: 13.5, monoSize: 12, seal: 11, ruleExt: 44, title: 'A revoked grant' }),
    inline: (theme = 'light', bg = true) => figure(chain, { D: 92, theme, labels: 'side', nameSize: 13, monoSize: 12, rw: 1.5, ruleExt: 14, sideW: 300, bg, title: 'Where this grant comes from' }),
  };
})();

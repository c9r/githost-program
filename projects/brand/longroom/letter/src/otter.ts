// The otter: a sea otter floating on its back, a stone held on its chest.
// Drawn in a 200×100 box, y down; the waterline is at y = 66.
export type OtterColors = { body: string; face: string; stone: string; eye: string };

export function otter(c: OtterColors, o: { water?: string } = {}) {
  const body = `M48,42 C70,31 118,30 146,40 C158,44 165,52 167,58 C150,71 120,75 96,74 C74,73 58,70 48,62 Z`;
  const tail = `M160,54 C176,54 190,57 199,61 C190,65 175,67 160,66 Z`;
  const feet = `M137,43 C137,33 141,24 149,20 C153,26 152,35 147,44 Z M128,40 C127,31 129,23 135,18 C140,23 140,32 137,41 Z`;
  const arms = `<path d="M60,46 Q66,38 75,33" stroke="${c.body}" stroke-width="8" stroke-linecap="round" fill="none"/><path d="M68,50 Q80,42 92,32" stroke="${c.body}" stroke-width="8" stroke-linecap="round" fill="none"/>`;
  const head = `<circle cx="40" cy="49" r="18" fill="${c.face}"/><ellipse cx="24" cy="46" rx="11.5" ry="9" transform="rotate(-14 24 46)" fill="${c.face}"/>`;
  const face = `<ellipse cx="14.5" cy="42.5" rx="3.6" ry="2.7" transform="rotate(-14 14.5 42.5)" fill="${c.eye}"/><circle cx="33" cy="43" r="2.1" fill="${c.eye}"/><circle cx="51" cy="35" r="3.6" fill="${c.body}"/>`;
  const stone = `<ellipse cx="83" cy="30" rx="10.5" ry="7.5" transform="rotate(-12 83 30)" fill="${c.stone}"/>`;
  const paws = `<circle cx="74.5" cy="33" r="4.4" fill="${c.body}"/><circle cx="92" cy="31" r="4.4" fill="${c.body}"/>`;
  const water = o.water ? `<rect x="-20" y="66" width="240" height="1.2" fill="${o.water}"/>` : '';
  return `${water}<path d="${tail}" fill="${c.body}"/><path d="${feet}" fill="${c.body}"/><path d="${body}" fill="${c.body}"/>${arms}${stone}${paws}${head}${face}`;
}
export const otterSvg = (c: OtterColors, h: number, o: { water?: string; vb?: string } = {}) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${o.vb ?? '2 14 200 64'}" style="height:${h}px;width:auto;display:block;overflow:visible">${otter(c, o)}</svg>`;

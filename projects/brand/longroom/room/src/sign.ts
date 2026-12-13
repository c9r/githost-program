// The sign: the colony distilled to what you'd draw from memory. A lit float, two bells, a curl, a few lights.
export type SignStyle = { bg?: string; stem: string; bell: string; bellFill: string; float: string; lights: string[]; glow?: boolean; w?: number };
const STEM = 'M47,27 C43,48 45,68 60,76 C73,83 86,74 82,61 C79,52 68,52 67,60 C66,65 71,68 74,65';
// bells: open cups hanging either side of the stem's head, openings down and out
const bellPath = (cx: number, cy: number, rw: number, rh: number, rot: number) =>
  `<path transform="translate(${cx},${cy}) rotate(${rot})" d="M${-rw},${rh * 0.55} C${-rw * 1.05},${-rh * 0.6} ${rw * 1.05},${-rh * 0.6} ${rw},${rh * 0.55} Q0,${rh * 0.25} ${-rw},${rh * 0.55}Z"/>`;
export const SIGN_LIGHTS: [number, number][] = [[46.5, 52], [52, 67], [66, 77], [81, 69]];
export function sign(s: SignStyle, size: number | string = 100, id = 'sg') {
  const sw = s.w ?? 5.2;
  const bells = bellPath(36, 34, 10.5, 12, -28) + bellPath(58.5, 31, 10, 11.5, 26);
  const sz = typeof size === 'number' ? `width="${size}" height="${size}"` : size;
  const glow = s.glow ? `<defs><filter id="${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter></defs>
    <g filter="url(#${id})" opacity=".85"><circle cx="47" cy="17" r="9" fill="${s.float}"/>${SIGN_LIGHTS.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="5" fill="${s.lights[i % s.lights.length]}"/>`).join('')}<g fill="${s.bell}" opacity=".5">${bells}</g></g>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" ${sz}>${s.bg ? `<rect width="100" height="100" fill="${s.bg}"/>` : ''}${glow}
  <g fill="${s.bellFill}" stroke="${s.bell}" stroke-width="${sw * 0.62}" stroke-linejoin="round">${bells}</g>
  <path d="${STEM}" fill="none" stroke="${s.stem}" stroke-width="${sw}" stroke-linecap="round"/>
  <circle cx="47" cy="17" r="6.6" fill="${s.float}"/>
  ${SIGN_LIGHTS.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${3.6 - i * 0.3}" fill="${s.lights[i % s.lights.length]}" stroke="${s.bg ?? 'none'}" stroke-width="${s.bg ? 1.6 : 0}"/>`).join('')}</svg>`;
}
export const SIGN_NIGHT: SignStyle = { bg: '#03050a', stem: '#ffd9a8', bell: '#cdeeff', bellFill: 'rgba(160,220,255,.16)', float: '#fff4dc', lights: ['#ffc46b', '#8fe3ff', '#ffc46b', '#8fe3ff'], glow: true };
export const SIGN_DAY: SignStyle = { bg: '#f7f6f2', stem: '#0e1116', bell: '#0e1116', bellFill: 'rgba(14,17,22,0)', float: '#f0a030', lights: ['#0e1116'] };

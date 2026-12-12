import { B, swell, taper, ease } from './brush.mjs';
const C = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="currentColor"/>`;
const k = w => () => w;
// loop-the-loop: in from the left, up the right side, over backward, down the left, out to the right
const LOOP = 'M6 74 C28 74 48 72 58 58 C68 44 66 20 50 20 C34 20 30 44 40 58 C50 72 72 74 94 74';
const LOOP_SM = 'M4 72 C30 72 52 70 58 60 C64 50 62 34 52 34 C42 34 38 50 44 60 C50 70 70 72 96 72';
const LIFT = 'M6 78 C28 78 50 74 58 60 C66 46 64 22 48 22 C32 22 28 46 40 60 C52 74 76 70 94 46';
const RISE = 'M8 90 C20 80 46 72 58 58 C68 46 66 22 50 22 C34 22 30 44 40 58 C50 72 72 76 94 76';
const ROUND = 'M6 70 C24 70 44 72 60 60 C76 48 72 16 50 16 C28 16 24 48 40 60 C56 72 76 70 94 70';
export const groups = [
['The loop: where it sits, how it enters and leaves', [
 ['monoline', B(LOOP, k(11))],
 ['swell', B(LOOP, swell(4, 15, .5))],
 ['thin in, full out', B(LOOP, ease(3, 15))],
 ['full in, thin out', B(LOOP, ease(15, 3))],
 ['small loop, long line', B(LOOP_SM, swell(4, 12, .5))],
 ['round, heavy', B(ROUND, swell(6, 17, .5))],
 ['lift-off', B(LIFT, ease(4, 15))],
 ['rising in', B(RISE, ease(4, 15))],
 ['two ends', B(ROUND, k(14), { caps: ['round', 'butt'] })],
 ['lift-off, heavy', B(LIFT, swell(5, 18, .55))],
 ['lift-off, two ends', B(LIFT, ease(6, 15), { caps: ['round', 'butt'] })],
 ['short tails', B('M20 72 C34 72 50 70 58 58 C68 44 66 20 50 20 C34 20 30 44 40 58 C48 70 64 72 80 72', swell(6, 15, .5))],
]],
['The leap: try, then land', [
 ['thin flight, dot', B('M10 82 C20 30 62 22 74 62', taper(3, 13)) + C(80, 80, 9)],
 ['push-off, dot', B('M10 84 C20 30 62 22 72 60', taper(14, 3)) + C(80, 80, 10)],
 ['monoline, dot', B('M10 84 C18 34 60 24 70 62', k(9)) + C(80, 80, 9)],
 ['high arc', B('M14 86 C14 20 60 6 70 64', ease(3, 12)) + C(76, 82, 9)],
 ['low arc', B('M6 80 C26 40 64 38 78 68', ease(3, 12)) + C(86, 80, 8)],
 ['loop, then land', B('M6 80 C24 70 44 56 50 40 C56 24 40 18 34 30 C28 44 52 54 70 72', ease(3, 12)) + C(80, 80, 8)],
 ['swell, big landing', B('M8 84 C14 34 60 20 68 58', swell(3, 12, .55)) + C(78, 78, 13)],
 ['two hops', B('M6 84 C10 54 32 50 38 76', ease(3, 8)) + B('M44 82 C50 30 76 26 80 64', ease(3, 12)) + C(86, 82, 8)],
]],
['The return: out, and curling back', [
 ['crest', B('M8 74 C40 74 82 68 84 44 C86 24 62 22 54 38', swell(4, 18, .5))],
 ['ball terminal', B('M8 76 C40 76 84 70 84 46 C84 28 64 24 58 36', ease(14, 6)) + C(58, 36, 8)],
 ['steep', B('M14 86 C40 80 74 64 76 38 C78 18 54 16 48 32', swell(4, 18, .5))],
 ['heavy base, fine curl', B('M8 74 C40 74 84 70 84 46 C84 26 60 22 54 40', taper(20, 3))],
 ['deep curl', B('M8 80 C44 80 86 70 84 42 C82 18 50 14 46 36 C44 50 58 54 64 44', taper(18, 3))],
 ['two ends', B('M8 74 C40 74 82 68 84 44 C86 24 62 22 54 38', k(14), { caps: ['butt', 'round'] })],
]],
];

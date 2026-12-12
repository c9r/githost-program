import { B, swell, taper, ease } from './brush.mjs';
const C = (cx, cy, r, o = '') => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="currentColor" ${o}/>`;
const R = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="currentColor"/>`;
const k = (w) => () => w;
export const groups = [
['Loops with weight: the stroke that comes back', [
 ['curl, rising', B('M22 80 C20 30 80 22 80 52 C80 74 52 76 46 58', taper(3, 20))],
 ['curl, falling', B('M22 80 C20 30 80 22 80 52 C80 74 52 76 46 58', taper(20, 4))],
 ['loop, swelled', B('M12 78 C40 78 72 54 64 28 C58 10 36 18 42 44 C48 64 70 74 90 66', swell(3, 17, .45))],
 ['loop, signature', B('M8 70 C30 70 62 56 58 30 C55 14 38 18 40 38 C42 60 66 72 94 72', swell(2, 14, .6))],
 ['the unfurl', B('M52 50 C58 48 58 40 50 38 C40 36 34 46 38 56 C44 70 68 72 78 56 C88 40 82 18 60 10', taper(3, 19))],
 ['unfurl, long tail', B('M40 40 C46 38 46 30 38 30 C28 30 24 42 30 50 C38 62 60 60 70 70 C78 78 82 86 92 88', taper(3, 17))],
 ['return', B('M10 72 C40 72 82 68 84 44 C86 24 62 22 54 38', swell(4, 18, .5))],
 ['return, tight', B('M14 76 L66 76 C90 76 90 40 66 40 L46 40', taper(18, 4))],
 ['loop on a line', B('M8 74 C30 74 44 70 50 52 C56 34 42 26 36 36 C30 48 46 74 92 74', swell(3, 13, .5))],
 ['the lasso', B('M30 86 C34 70 40 60 50 54 C78 40 84 20 62 16 C40 12 26 34 50 54', taper(4, 16))],
 ['one ring, open', B('M70 20 C40 6 12 30 18 58 C24 86 66 90 80 66 C88 50 82 36 74 30', swell(4, 20, .55))],
 ['knot', B('M10 64 C34 64 62 22 46 20 C30 18 46 82 90 34', swell(3, 15, .5))],
]],
['Two ends: one round, one square', [
 ['arch, two ends', B('M22 80 C22 26 78 26 78 80', k(17), { caps: ['round', 'butt'] })],
 ['S, two ends', B('M70 18 C34 12 26 44 50 50 C74 56 66 88 30 82', k(15), { caps: ['round', 'butt'] })],
 ['loop, two ends', B('M20 82 C18 30 80 22 80 52 C80 74 52 76 46 58', k(15), { caps: ['butt', 'round'] })],
 ['wave, two ends', B('M12 60 C28 30 42 30 50 50 S74 70 88 40', k(14), { caps: ['round', 'butt'] })],
 ['hook, two ends', B('M34 14 L34 56 C34 86 70 86 70 58', k(17), { caps: ['butt', 'round'] })],
 ['swoop, two ends', B('M14 50 C30 84 64 80 86 24', k(16), { caps: ['round', 'butt'] })],
]],
['Letterforms with a hand in them', [
 ['g, fishhook', B('M72 46 C72 32 62 24 50 24 C36 24 28 34 28 46 C28 58 38 68 50 68 C50 86 58 92 76 86', swell(8, 17, .3))],
 ['g, one breath', B('M66 36 C64 16 30 18 30 40 C30 60 64 58 66 38 L64 72 C62 92 32 92 28 74', swell(6, 16, .5))],
 ['g, the loop back', B('M64 40 C64 22 32 20 32 40 C32 58 64 58 64 40 C64 66 64 84 46 86 C30 88 26 70 44 62 C56 56 70 60 86 62', swell(5, 14, .4))],
 ['h, one breath', B('M30 10 L30 70 C30 40 66 34 68 60 L70 90', swell(8, 17, .5))],
 ['lowercase a, open', B('M70 30 C50 18 26 34 30 58 C34 80 66 78 70 52 L72 82 C74 88 80 88 86 84', swell(6, 15, .5))],
 ['e, one stroke', B('M16 56 L80 56 C80 30 50 18 34 32 C14 50 28 84 56 84 C70 84 78 78 84 70', swell(6, 16, .5))],
]],
['Folds, ribbons and leaps', [
 ['ribbon, folded back', `<path d="M12 30 L58 30 C76 30 86 42 86 56 L60 56 C60 48 56 44 50 44 L12 44 Z" fill="currentColor"/><path d="M86 56 C86 72 74 84 58 84 L30 84 L30 70 L56 70 C62 70 60 56 60 56 Z" fill="currentColor" opacity=".5"/>`],
 ['ribbon loop', `<path d="M14 70 C14 30 50 18 70 30 C86 40 82 60 64 62 L50 62 C64 56 66 44 58 40 C44 34 30 46 30 70 Z" fill="currentColor"/><path d="M50 62 L64 62 C56 74 44 82 30 84 L14 84 L14 70 L30 70 C36 70 44 66 50 62 Z" fill="currentColor" opacity=".5"/>`],
 ['leap', B('M12 84 C20 40 56 24 74 54', taper(3, 15)) + C(84, 76, 8)],
 ['throw', B('M12 86 C30 72 56 46 86 16', swell(4, 20, .65))],
 ['swing', B('M20 18 C20 60 40 80 70 82', taper(4, 14)) + C(82, 82, 8)],
 ['the cup', B('M14 34 C18 80 82 80 86 34', swell(4, 22, .5))],
 ['held, not closed', B('M34 18 C10 40 14 74 40 86', swell(3, 14, .55)) + B('M66 82 C90 60 86 26 60 14', swell(3, 14, .55)) + C(50, 50, 10)],
 ['welcome', B('M10 46 C24 86 76 86 90 46', swell(3, 18, .5)) + C(50, 28, 11)],
]],
['Single brush marks', [
 ['one stroke', B('M22 84 C36 58 54 36 80 16', swell(4, 26, .4))],
 ['comma, brushed', B('M56 14 C70 22 72 46 58 64 C50 74 40 82 28 88', taper(26, 3))],
 ['smile, tilted', B('M12 44 C24 80 66 86 90 50', swell(3, 20, .45))],
 ['open eight', B('M20 50 C20 26 44 26 50 50 C56 74 80 74 80 50 C80 26 56 26 50 50', swell(4, 15, .5), { caps: ['round', 'round'] })],
 ['ensō, weighted', B('M64 16 C30 8 8 40 22 68 C36 92 76 90 84 60 C88 44 82 30 70 22', taper(22, 3))],
 ['crossed, two ends', B('M20 82 C30 50 50 28 82 18', k(14), { caps: ['round', 'round'] }) + B('M20 18 C46 30 68 54 80 84', k(14), { caps: ['butt', 'butt'] })],
 ['steps', B('M10 84 C26 84 26 64 42 64 C58 64 58 44 74 44 C84 44 88 30 90 18', swell(3, 13, .7))],
 ['double wave', B('M8 40 C22 22 36 22 50 40 S78 58 92 40', taper(16, 3)) + B('M8 66 C22 48 36 48 50 66 S78 84 92 66', taper(3, 16))],
]],
];

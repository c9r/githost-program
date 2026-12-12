// Bloom for night renders, lr-quill: the soft halo bright light has in a real
// photograph, screened back over the image. Scales with the image.
// usage: node bloom.ts <in> <out> [strength]
import { execFileSync } from 'node:child_process';

export function bloom(src: string, out: string, k = 1) {
  const w = +execFileSync('magick', ['identify', '-format', '%w', src]).toString();
  const wide = Math.max(2, (w / 3200) * 40), near = Math.max(1, (w / 3200) * 10);
  execFileSync('magick', [src,
    '(', '+clone', '-level', '48%,100%', '-blur', `0x${wide}`, '-evaluate', 'multiply', String(0.85 * k), ')', '-compose', 'screen', '-composite',
    '(', '+clone', '-level', '32%,100%', '-blur', `0x${near}`, '-evaluate', 'multiply', String(0.4 * k), ')', '-compose', 'screen', '-composite', out]);
}

if (import.meta.main) {
  const [src, out, k = '1'] = process.argv.slice(2);
  bloom(src, out, +k);
}

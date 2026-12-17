// The lockup with the G critter: githost's shipped wordmark (Host Grotesk 600, drawn; brand-lead's) with the
// G critter in place of the curl-G. Pure: lockup(wordPath, mode, o) => SVG string.
//
// The rule is the owner's ("Just use the same as the font", #142481), kept from the curl-G: the G overshoots the baseline and the ascender by the font's own
// 1.2 units, as the word's o and s do, so its body's ink runs from 1.2 below the baseline to 1.2 above the ascender
// (73.9). It reads as a solid letter, so it's set at the letter's size, not the airy colony mark's 1.15×.
import { gCritter, freeInk } from "./g-critter.ts";
import type { Mode } from "../../longroom/room/kit/colony.ts";

export const ASC = 73.9;
const OVER = 1.2;
const DESC = 31.5;
const INK = { day: "#1d1a17", night: "#ebe8e3" } as const; // the shipped word's inks (lockup.svg, lockup-on-dark.svg)

/** The word's path from the shipped lockup (the <path> inside its translate(x 0) group), and its left ink. */
export function wordOf(lockupSvg: string) {
  const m = /<g transform="translate\([-\d.]+ 0\)"><path d="([^"]+)"/.exec(lockupSvg);
  if (m === null) throw new Error("lockup: no word path");
  const d = m[1]!;
  const xs = [...d.matchAll(/(-?\d+(?:\.\d+)?)[ ,](-?\d+(?:\.\d+)?)/g)].map((p) => Number(p[1]));
  const ys = [...d.matchAll(/(-?\d+(?:\.\d+)?)[ ,](-?\d+(?:\.\d+)?)/g)].map((p) => Number(p[2]));
  return { d, left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys) };
}

export type LockupOpts = {
  stem?: boolean;
  /** The lockup's rendered height for the ascender it's set at, in CSS px: the header's is 20 (so 36.3px tall). */
  ascenderPx?: number;
  /** The gap from the G's ink to the word's, as a fraction of the ascender. */
  gap?: number;
  label?: string;
};

export function lockup(word: ReturnType<typeof wordOf>, mode: Mode, o: LockupOpts = {}) {
  const ascPx = o.ascenderPx ?? 20,
    pxPerUnit = ascPx / ASC;
  const inkH = ASC + 2 * OVER;
  // One drawing at every size the file is shown (header, front page, README): the critter's full drawing, as with
  // its stem, never the tab-size small one, and no line floors. The owner, 2026-12-14 (#225134): the two lockups should be the
  // same drawing, differing only by the stem. So it is drawn as if large, and scales.
  void pxPerUnit;
  const size = 96,
    geo = freeInk(size);
  const svgG = gCritter(mode, size, { free: true, stem: o.stem === true });
  const vb = /viewBox="([^"]+)"/.exec(svgG)![1]!.split(" ").map(Number) as [number, number, number, number];
  const [ix0, iy0, ix1, iy1] = geo.ink;
  const u = inkH / (iy1 - iy0);
  const gx = 0,
    gy = -ASC - OVER - (iy0 - vb[1]) * u,
    gw = vb[2] * u,
    gh = vb[3] * u;
  const x = gx - (ix0 - vb[0]) * u;
  const inkRight = gx + (ix1 - ix0) * u;
  const gap = (o.gap ?? 0.3) * ASC;
  const tx = inkRight + gap - word.left;
  const left = Math.min(-1, x),
    top = Math.min(-101.5, gy),
    right = tx + word.right + 1;
  const bottom = DESC;
  const inner = svgG
    .replace(/^<svg [^>]*>/, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.join(" ")}" x="${x.toFixed(2)}" y="${gy.toFixed(2)}" width="${gw.toFixed(2)}" height="${gh.toFixed(2)}" overflow="visible">`);
  const a11y = o.label ? ` role="img" aria-label="${o.label}"` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${left.toFixed(2)} ${top.toFixed(2)} ${(right - left).toFixed(2)} ${(bottom - top).toFixed(2)}"${a11y}>${inner}<g transform="translate(${tx.toFixed(2)} 0)"><path d="${word.d}" fill="${INK[mode]}"/></g></svg>`;
}

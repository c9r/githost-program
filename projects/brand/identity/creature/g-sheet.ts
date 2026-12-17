// The G told apart from Google's: the boards. NM=<node_modules with opentype.js, @fontsource/host-grotesk,
// @fontsource/roboto, @fontsource/red-hat-text> node g-sheet.ts <out-dir>; capture with shot.ts / shot-zoom.ts.
//   g-large.html    every move at 512 on the app-icon tile, day above, night below
//   g-google.html   each beside Google's G at 16, 48 and 120: the free drawing on white and on dark, and the night tile
//   g-consent.html  the account chooser mock, logo as the night tile (as the kit now uploads)
//   g-lockup.html   the lockup with lowercase githost, day and night, at a 46px ascender and the header's 20px
import fs from "node:fs";
import path from "node:path";
import { gApart, bodyInk, MOVES as ALL, GS, MOVE_NAMES, type Move } from "./g-apart.ts";
/** G=1 builds the g board (today, hang, the lowercase gs); otherwise the moves board. */
const MOVES: readonly Move[] = process.env.G === "1" ? GS : ALL.filter((m) => !(GS as readonly string[]).includes(m) || m === "master" || m === "hang");
const LETTER_G = new Set<Move>(["turn", "one", "two"]);
import { wordmark } from "../../longroom/room/kit/wordmark.ts";
import type { Mode } from "../../longroom/room/kit/colony.ts";

const out = process.argv[2] ?? ".";
const NM = process.env.NM!;
const V = process.env.G === "1" ? "g-apart v2 (the gs)" : "g-apart v1",
  DATE = "2026-12-14";
const f = (n: number) => n.toFixed(2);
const GOOGLE_G = (s: number) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="${s}" height="${s}" aria-label="Google's G"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.930-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>`;
const fonts = `<style>@font-face{font-family:Roboto;src:url(file://${NM}/@fontsource/roboto/files/roboto-latin-400-normal.woff2)}@font-face{font-family:Roboto;font-weight:500;src:url(file://${NM}/@fontsource/roboto/files/roboto-latin-500-normal.woff2)}@font-face{font-family:RHT;src:url(file://${NM}/@fontsource/red-hat-text/files/red-hat-text-latin-400-normal.woff2)}</style>`;
const page = (title: string, body: string) =>
  `<!doctype html><meta charset="utf-8"><title>${title}</title>${fonts}<body style="margin:0;font:600 15px/1.3 system-ui,sans-serif;background:#dcdcdc"><div style="padding:14px 18px;color:#222">${title}</div>${body}</body>`;
const cap = (dark: boolean, s: string) =>
  `<div style="margin-top:8px;font:500 13px system-ui;color:${dark ? "#9fb4c2" : "#3a4a55"}">${s}</div>`;
/** A square favicon-style box around the free drawing. */
function square(m: Move, mode: Mode, px: number) {
  const g = gApart(m, mode, px, { free: true, id: `sq${m}${mode[0]}${px}` });
  const vb = /viewBox="([^"]+)"/.exec(g)![1]!.split(" ").map(Number) as [number, number, number, number];
  const side = Math.max(vb[2], vb[3]),
    cx = vb[0] + vb[2] / 2,
    cy = vb[1] + vb[3] / 2;
  return g.replace(/viewBox="[^"]+"/, `viewBox="${f(cx - side / 2)} ${f(cy - side / 2)} ${f(side)} ${f(side)}"`).replace(/ width="[^"]+" height="[^"]+"/, ` width="${px}" height="${px}"`);
}

// 1. large
{
  let b = "";
  for (const mode of ["day", "night"] as const) {
    b += `<div style="display:flex;gap:20px;padding:20px;background:${mode === "day" ? "#fff" : "#03050a"}">`;
    for (const m of MOVES) b += `<div style="width:512px">${gApart(m, mode, 512, { label: "githost" })}${cap(mode === "night", `${MOVE_NAMES[m]} · ${mode} · tile · 512 (1x)`)}</div>`;
    b += `</div>`;
  }
  fs.writeFileSync(path.join(out, "g-large.html"), page(`${V} · the G critter told apart from Google's G: each move at 512, day above, night below · ${DATE}`, b));
}

// 2. beside Google's G at 16, 48, 120
{
  let b = `<div style="display:grid;grid-template-columns:repeat(${MOVES.length},auto);gap:2px;justify-content:start;padding:0 18px 18px">`;
  for (const [ground, dark] of [["#ffffff", false], ["#202124", true]] as const)
    for (const m of MOVES) {
      const mode: Mode = dark ? "night" : "day";
      b += `<div style="background:${ground};padding:16px 18px">`;
      for (const px of [16, 48, 120]) b += `<div style="display:flex;gap:${px / 4}px;align-items:center;margin-bottom:12px">${GOOGLE_G(px)}${square(m, mode, px)}</div>`;
      b += cap(dark, `${MOVE_NAMES[m].split(":")[0]} · ${mode} drawing, free · 16, 48, 120`) + `</div>`;
    }
  for (const m of MOVES) {
    b += `<div style="background:#fff;padding:16px 18px">`;
    for (const px of [16, 48, 120]) b += `<div style="display:flex;gap:${px / 4}px;align-items:center;margin-bottom:12px">${GOOGLE_G(px)}<div style="width:${px}px;height:${px}px">${gApart(m, "night", px, { ground: "tile", id: `gt${m}${px}` })}</div></div>`;
    b += cap(false, `${MOVE_NAMES[m].split(":")[0]} · night tile · 16, 48, 120`) + `</div>`;
  }
  b += `</div>`;
  fs.writeFileSync(path.join(out, "g-google.html"), page(`${V} · beside Google's G at 16, 48 and 120 CSS px: day drawing on white, night drawing on dark, night tile on white · ${DATE}`, b));
}

// 3. the consent mock, night tile
{
  const card = (m: Move) => `
  <div style="width:820px;background:#fff;border:1px solid #dadce0;border-radius:28px;font-family:Roboto;color:#1f1f1f;overflow:hidden">
    <div style="display:flex;align-items:center;gap:12px;padding:18px 28px;border-bottom:1px solid #e8eaed;font:400 14px Roboto">${GOOGLE_G(20)}<span>Sign in with Google</span></div>
    <div style="display:flex;padding:30px 36px 36px;gap:36px"><div style="flex:1">
      <div style="width:48px;height:48px;border-radius:12px;overflow:hidden">${gApart(m, "night", 48, { ground: "tile", id: `cs${m}` })}</div>
      <div style="font:400 34px/1.2 Roboto;margin-top:18px">Choose an account</div>
      <div style="font:400 16px Roboto;margin-top:12px">to continue to <span style="color:#0b57d0;font-weight:500">githost</span></div></div>
      <div style="flex:1;padding-top:6px">${["Ada Moreau|ada@example.com|#7b5", "Ines Park|ines@example.org|#c74"].map((r) => { const [n, e, c] = r.split("|"); return `<div style="display:flex;align-items:center;gap:14px;padding:12px 4px;border-bottom:1px solid #e8eaed"><div style="width:28px;height:28px;border-radius:50%;background:${c};color:#fff;font:500 14px/28px Roboto;text-align:center">${n![0]}</div><div><div style="font:500 14px Roboto">${n}</div><div style="font:400 12px Roboto;color:#444">${e}</div></div></div>`; }).join("")}</div></div></div>`;
  let b = `<div style="display:flex;flex-wrap:wrap;gap:18px;padding:0 18px 18px">`;
  for (const m of MOVES) b += `<div><div style="font:500 12px system-ui;color:#555;margin-bottom:6px">${MOVE_NAMES[m]}</div>${card(m)}</div>`;
  fs.writeFileSync(path.join(out, "g-consent.html"), page(`${V} · a mock of Google's account chooser, our logo as the night tile at 48 CSS px, Google's G above it · ${DATE}`, b + `</div>`));
}

// 4. the lockup with lowercase githost: the master's rule (the G's body overshoots the baseline and the ascender by the
// font's 1.2 units, as the o does; gap 0.3 of the ascender). A tentacle hangs below the line, as a descender does.
{
  const ASC = 73.9,
    OVER = 1.2;
  const w = await wordmark("githost");
  const XH = (w.xh * 73.9) / w.ink; // the word's x-height, in the lockup's units (the ascender is 73.9)
  const d = w.d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_m: string, x: string, y: string) => `${x} ${+(+y - w.baseline).toFixed(2)}`);
  const DESC = Math.max(...[...d.matchAll(/-?\d+(?:\.\d+)?[ ](-?\d+(?:\.\d+)?)/g)].map((q) => +q[1]!)); // the g's descender
  type Place = "cap" | "desc" | "base";
  const lock = (m: Move, mode: Mode, place: Place = LETTER_G.has(m) ? "desc" : "cap") => {
    const g = gApart(m, mode, 96, { free: true, id: `lk${m}${mode[0]}` });
    const vb = /viewBox="([^"]+)"/.exec(g)![1]!.split(" ").map(Number) as [number, number, number, number];
    const [ix0, iy0, ix1, iy1] = bodyInk(m);
    // a capital G is set as the master sets it (overshooting the ascender like the o); a lowercase g as the word's own g
    // is: from the x-height (overshooting as the o does) down to the g's descender
    // or, sitting on the baseline: the same height (x-height plus descender), its foot on the line, so it rises past
    // the x-height to about the ascender
    const [top, bottom] =
      place === "desc" ? [-XH - OVER, DESC] : place === "base" ? [-XH - DESC - OVER, OVER] : [-ASC - OVER, OVER];
    const u = (bottom - top) / (iy1 - iy0);
    const gy = top - (iy0 - vb[1]) * u,
      x = -(ix0 - vb[0]) * u;
    const tx = (ix1 - ix0) * u + 0.3 * ASC;
    const inner = g.replace(/^<svg [^>]*>/, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.join(" ")}" x="${f(x)}" y="${f(gy)}" width="${f(vb[2] * u)}" height="${f(vb[3] * u)}" overflow="visible">`);
    const W = tx + w.width + 4;
    return (asc: number) => {
      const k = asc / ASC;
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 -101.5 ${f(W + 4)} 140" width="${f((W + 4) * k)}" height="${f(140 * k)}" style="display:block;overflow:visible">${inner}<g transform="translate(${f(tx)} 0)"><path d="${d}" fill="${mode === "day" ? "#1d1a17" : "#ebe8e3"}"/></g></svg>`;
    };
  };
  let b = "";
  const rows: [Move, Place][] = MOVES.flatMap((m): [Move, Place][] =>
    LETTER_G.has(m) && m !== "turn" ? [[m, "desc"], [m, "base"]] : [[m, LETTER_G.has(m) ? "desc" : "cap"]],
  );
  for (const [m, place] of rows) {
    const where = place === "desc" ? " · descending below the baseline, like the word's g" : place === "base" ? " · sitting on the baseline" : "";
    b += `<div style="padding:6px 18px 2px;font:600 14px system-ui;color:#333">${MOVE_NAMES[m]}${where}</div><div style="display:flex;gap:2px">`;
    for (const mode of ["day", "night"] as const) {
      const L = lock(m, mode, place);
      const bg = mode === "day" ? "#fff" : "#0b0f14",
        nav = mode === "day" ? "#4a5560" : "#a9b3bc";
      b += `<div style="background:${bg};padding:16px 24px;flex:1;display:flex;gap:60px;align-items:center"><div>${L(46)}</div><div style="display:flex;align-items:center;gap:26px;font:400 14px RHT;color:${nav}">${L(20)}<span style="margin-left:10px">Home</span><span>Projects</span><span>Docs</span></div></div>`;
    }
    b += `</div>`;
  }
  // the single-story g as the word's own g: "ithost" set after it, at the word's spacing (only on the g board)
  if (process.env.G === "1") {
    const wi = await wordmark("ithost");
    const wg = await wordmark("g");
    const di = wi.d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_m: string, x: string, y: string) => `${x} ${+(+y - wi.baseline).toFixed(2)}`);
    const xsI = [...di.matchAll(/(-?\d+(?:\.\d+)?) -?\d/g)].map((q) => +q[1]!);
    const leftI = Math.min(...xsI);
    // where the word's own i starts after its g, so the creature takes the g's place and the i keeps its spacing
    const full = [...d.matchAll(/(-?\d+(?:\.\d+)?) -?\d/g)].map((q) => +q[1]!);
    void full;
    const gAdvance = wg.width; // the g's advance, near enough: the font's g plus tracking
    b += `<div style="padding:6px 18px 2px;font:600 14px system-ui;color:#333">g2 as the word's own g: the creature takes the g's place, set at the x-height and the descender</div><div style="display:flex;gap:2px">`;
    for (const mode of ["day", "night"] as const) {
      const g = gApart("one", mode, 96, { free: true, id: `asg${mode[0]}` });
      const vb = /viewBox="([^"]+)"/.exec(g)![1]!.split(" ").map(Number) as [number, number, number, number];
      const [ix0, iy0, ix1, iy1] = bodyInk("one");
      const top = -XH - OVER,
        bottom = DESC;
      const u = (bottom - top) / (iy1 - iy0);
      const gy = top - (iy0 - vb[1]) * u,
        x = 2 - (ix0 - vb[0]) * u;
      const inkW = (ix1 - ix0) * u;
      const tx = 2 + Math.max(inkW, gAdvance * 0.92) + 3 - leftI;
      const W = tx + wi.width + 4;
      const inner = g.replace(/^<svg [^>]*>/, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.join(" ")}" x="${f(x)}" y="${f(gy)}" width="${f(vb[2] * u)}" height="${f(vb[3] * u)}" overflow="visible">`);
      const L = (asc: number) => {
        const k = asc / ASC;
        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 -101.5 ${f(W + 4)} 140" width="${f((W + 4) * k)}" height="${f(140 * k)}" style="display:block;overflow:visible">${inner}<g transform="translate(${f(tx)} 0)"><path d="${di}" fill="${mode === "day" ? "#1d1a17" : "#ebe8e3"}"/></g></svg>`;
      };
      const bg = mode === "day" ? "#fff" : "#0b0f14",
        nav = mode === "day" ? "#4a5560" : "#a9b3bc";
      b += `<div style="background:${bg};padding:16px 24px;flex:1;display:flex;gap:60px;align-items:center"><div>${L(46)}</div><div style="display:flex;align-items:center;gap:26px;font:400 14px RHT;color:${nav}">${L(20)}<span style="margin-left:10px">Home</span><span>Projects</span><span>Docs</span></div></div>`;
    }
    b += `</div>`;
  }
  fs.writeFileSync(path.join(out, "g-lockup.html"), page(`${V} · the lockup with lowercase githost, day and night, at a 46px ascender and the header's 20px (the master's rule: the G's body overshoots like the o) · ${DATE}`, b));
}

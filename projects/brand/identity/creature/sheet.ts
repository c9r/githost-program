// Builds the large boards as HTML: node sheet.ts <out-dir>
//   large-<reading>.html   the reading at 1024 on the app-icon tile, day and night        (2128 × 1130 at 1x)
//   family.html            each reading at 512 beside the critters at 512, day and night  (one row per reading)
// Capture with shot.ts (a screencast frame through $PROGRAM_BROWSER).
import fs from "node:fs";
import path from "node:path";
import { creature, READINGS, READINGS2, type Reading } from "./creature.ts";
import { individual, type Kind, type Mode } from "../../longroom/room/kit/colony.ts";

const out = process.argv[2] ?? ".";
export const DATE = "2026-12-14";
/** ROUND=2 builds the second sheet (A refined, C regrown, the g); the first is kept as it was drawn. */
export const ROUND = process.env.ROUND === "2" ? 2 : 1;
export const VERSION = ROUND === 2 ? "creature v2" : "creature v1";
export const LIST: readonly Reading[] = ROUND === 2 ? READINGS2 : READINGS;
export const NAMES: Record<Reading, string> = {
  pair: "A · the pair (a diphyid: two bells, one body)",
  knot: "B · the knot (a cormidium: bract, flask, palpon)",
  cluster: "C · the cluster (the colony's buds: three glass bulbs, one still dark)",
  sailor: "D · the sailor (a raft colony with a sail)",
  pair2: "A2 · the pair, refined (level, rounded crowns, the stem curling with its buds)",
  bud: "C2 · the bud (one glass body, budded: a person, an agent, one still dark)",
  g: "G · the lowercase g (a glass bowl on the g's stem, its descender the tentacle)",
};
const page = (title: string, body: string) =>
  `<!doctype html><meta charset="utf-8"><title>${title}</title><body style="margin:0;font:600 15px/1.3 system-ui,sans-serif;background:#dcdcdc"><div style="padding:14px 18px;color:#222">${title}</div>${body}</body>`;
const cap = (mode: Mode, s: string) =>
  `<div style="margin-top:10px;font-weight:500;font-size:14px;color:${mode === "day" ? "#3a4a55" : "#9fb4c2"}">${s}</div>`;
const row = (mode: Mode, cells: string) =>
  `<div style="display:flex;gap:24px;padding:24px;background:${mode === "day" ? "#fff" : "#03050a"}">${cells}</div>`;

if (import.meta.url === `file://${process.argv[1]}` && ROUND === 2) {
  // the owner's board: the survivors side by side at 1024, day above, night below
  let b = "";
  for (const mode of ["day", "night"] as const) {
    let cells = "";
    for (const r of LIST) cells += `<div>${creature(r, mode, 1024, { label: "githost" })}${cap(mode, `${VERSION} · ${NAMES[r]} · ${mode} · app-icon tile · 1024 (1x)`)}</div>`;
    b += row(mode, cells);
  }
  fs.writeFileSync(path.join(out, "large.html"), page(`${VERSION} · the survivors at 1024, side by side, day above, night below · ${DATE}`, b));
  // beside the critters at 512, review-2 (berries) first, since the bud must read apart from it
  let fam = "";
  for (const mode of ["day", "night"] as const) {
    let cells = "";
    for (const r of LIST) cells += `<div>${creature(r, mode, 512, { ground: "round", label: "githost" })}${cap(mode, `${NAMES[r].split(" (")[0]} · ${mode} · 512`)}</div>`;
    for (const [name, kind, morph] of [["review-2", "agent", "berries"], ["ines", "person", "bell"], ["builder-7", "agent", "flask"]] as const)
      cells += `<div>${individual(name, kind, mode, 512, { morph, label: name })}${cap(mode, `${name} · ${kind} · ${morph} · ${mode} · 512`)}</div>`;
    fam += row(mode, cells);
  }
  fs.writeFileSync(path.join(out, "family.html"), page(`${VERSION} · the survivors (left) beside review-2 (berries), ines and builder-7, all at 512 (1x) · day above, night below · ${DATE}`, fam));
}
if (import.meta.url === `file://${process.argv[1]}` && ROUND === 1) {
  for (const r of READINGS) {
    let large = `<div style="display:flex">`;
    for (const mode of ["day", "night"] as const)
      large += row(mode, `<div>${creature(r, mode, 1024, { label: `githost, ${mode}` })}${cap(mode, `${VERSION} · ${NAMES[r]} · ${mode} · app-icon tile · 1024 (1x)`)}</div>`);
    large += `</div>`;
    fs.writeFileSync(path.join(out, `large-${r}.html`), page(`${VERSION} · ${NAMES[r]} · 1024, day and night · ${DATE}`, large));
  }

  const kin: [string, Kind, "flask" | "palpon" | "bell" | "berries" | "coil"][] = [
    ["ines", "person", "bell"],
    ["builder-7", "agent", "flask"],
    ["ada", "person", "coil"],
    ["review-2", "agent", "berries"],
    ["mo", "person", "palpon"],
  ];
  const S = 512;
  let family = "";
  for (const mode of ["day", "night"] as const) {
    let cells = "";
    for (const r of READINGS)
      cells += `<div>${creature(r, mode, S, { ground: "round", label: "githost" })}${cap(mode, `${NAMES[r].split(" (")[0]} · ${mode} · ${S}`)}</div>`;
    for (const [name, kind, morph] of kin)
      cells += `<div>${individual(name, kind, mode, S, { morph, label: name })}${cap(mode, `${name} · ${kind} · ${morph} · ${mode} · ${S}`)}</div>`;
    family += row(mode, cells);
  }
  fs.writeFileSync(
    path.join(out, "family.html"),
    page(`${VERSION} · the four readings (left) beside four critters, all drawn at ${S} (1x) on the critters' round · day above, night below · ${DATE}`, family),
  );
}

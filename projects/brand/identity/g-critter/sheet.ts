// Builds the sheets as HTML: node sheet.ts <out-dir>
// Then capture each with projects/brand/tools/shot.ts (a screencast frame through $PROGRAM_BROWSER).
//   large.html   the G critter at 1024, day and night side by side         (2128 × 1144 at 1x)
//   family.html  the G critter at 512 beside the five critter forms at 512  (3712 × 1240 at 1x)
import fs from "node:fs";
import path from "node:path";
import { gCritter } from "./g-critter.ts";
import { individual, type Kind, type Mode } from "../../longroom/room/kit/colony.ts";

const out = process.argv[2] ?? ".";
const DATE = "2026-12-13";
const page = (title: string, body: string) =>
  `<!doctype html><meta charset="utf-8"><title>${title}</title><body style="margin:0;font:600 15px/1.3 system-ui,sans-serif;background:#dcdcdc"><div style="padding:14px 18px;color:#222">${title}</div>${body}</body>`;
const cap = (mode: Mode, s: string) =>
  `<div style="margin-top:10px;font-weight:500;font-size:14px;color:${mode === "day" ? "#3a4a55" : "#9fb4c2"}">${s}</div>`;
const row = (mode: Mode, cells: string) =>
  `<div style="display:flex;gap:24px;padding:24px;background:${mode === "day" ? "#fff" : "#03050a"}">${cells}</div>`;

// 1. Large: the mark at 1024, as people meet it on a high-density screen
let large = `<div style="display:flex">`;
for (const mode of ["day", "night"] as const)
  large += row(mode, `<div>${gCritter(mode, 1024, { label: `githost, ${mode}` })}${cap(mode, `G critter · ${mode} · app-icon tile · 1024 (1x)`)}</div>`);
large += `</div>`;
fs.writeFileSync(path.join(out, "large.html"), page(`githost's G as a critter, at 1024, day and night. ${DATE}`, large));

// 2. Family: beside each critter form, at the same scale, so line weights and lights compare truly
const kin: [string, Kind, "flask" | "palpon" | "bell" | "berries" | "coil"][] = [
  ["ines", "person", "bell"],
  ["builder-7", "agent", "flask"],
  ["ada", "person", "coil"],
  ["review-2", "agent", "berries"],
  ["mo", "person", "palpon"],
];
let family = "";
for (const mode of ["day", "night"] as const) {
  let cells = `<div>${gCritter(mode, 512, { ground: "round", label: "githost" })}${cap(mode, `githost · G critter · ${mode} · 512`)}</div>`;
  for (const [name, kind, morph] of kin)
    cells += `<div>${individual(name, kind, mode, 512, { morph, label: name })}${cap(mode, `${name} · ${kind} · ${morph} · ${mode} · 512`)}</div>`;
  family += row(mode, cells);
}
fs.writeFileSync(
  path.join(out, "family.html"),
  page(`githost's G critter (left) beside the critters, all drawn at 512 (1x), day above, night below. ${DATE}`, family),
);

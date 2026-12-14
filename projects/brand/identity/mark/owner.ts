// The owner's sheet: the mark at 1024, day and night side by side, each beside four critters at 200.
// Usage: node owner.ts <out.html> <title>
import fs from "node:fs";
import { individual, brandMark, type Mode } from "./colony.ts";

const [out, title] = process.argv.slice(2);
const critters: [string, "person" | "agent"][] = [
  ["ines", "person"],
  ["hosting", "agent"],
  ["builder-7", "agent"],
  ["mara", "person"],
];
const panel = (mode: Mode) => {
  const day = mode === "day";
  const bg = day ? "#ffffff" : "#03050a",
    fg = day ? "#12465f" : "#cfe3ee";
  const crit = critters
    .map(([n, k]) => `<figure>${individual(n, k, mode, 200)}<figcaption>${n} · ${k} · 200</figcaption></figure>`)
    .join("");
  return `<section style="background:${bg};color:${fg}"><figure>${brandMark(mode, 1024, { label: "githost" })}<figcaption>githost's mark · brandMark() · ${mode} · 1024</figcaption></figure><div class="crit">${crit}</div></section>`;
};
fs.writeFileSync(
  out!,
  `<!doctype html><meta charset="utf-8"><style>
body{margin:0;font:17px/1.3 -apple-system,system-ui,sans-serif;background:#ddd}
h1{font-size:20px;margin:0;padding:16px 24px;color:#222}
main{display:flex}
section{display:flex;gap:28px;padding:28px;align-items:flex-start}
figure{margin:0;display:flex;flex-direction:column;gap:8px}
svg{display:block}
.crit{display:flex;flex-direction:column;gap:18px}
</style><h1>${title}</h1><main>${panel("day")}${panel("night")}</main>`,
);
console.log("wrote", out);

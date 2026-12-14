// Builds a labeled HTML sheet: marks at a size, day and night, beside the critters and the hero's colony.
// Usage: node sheet.ts <out.html> <title> <size> <module> <fn,fn,...>
import fs from "node:fs";
import { individual, hero, type Mode } from "./colony.ts";

const [out, title, sizeS, mod, fns] = process.argv.slice(2);
const size = Number(sizeS);
const m = (await import(mod!)) as Record<string, (mode: Mode, size: number) => string>;
const names = fns!.split(",");
const critters: [string, "person" | "agent"][] = process.env.CRITS
  ? process.env.CRITS.split(",").map((c) => c.split(":") as [string, "person" | "agent"])
  : [
      ["ines", "person"],
      ["hosting", "agent"],
      ["builder-7", "agent"],
      ["mara", "person"],
    ];
const CS = Number(process.env.CRITSIZE ?? 200);
const row = (mode: Mode) => {
  const day = mode === "day";
  const bg = day ? "#ffffff" : "#03050a",
    fg = day ? "#12465f" : "#cfe3ee";
  const cells = names
    .map((n) => `<figure>${m[n]!(mode, size)}<figcaption>${n} · ${mode} · ${size}</figcaption></figure>`)
    .join("");
  const crit = critters
    .map(([n, k], i) => `<figure class="c">${individual(n, k, mode, CS)}<figcaption>${n} · ${k} · ${CS}</figcaption></figure>`)
    .join("");
  const h = process.env.NOHERO ? "" : hero(mode, { width: 1100, height: 300 });
  return `<section style="background:${bg};color:${fg}"><div class="row">${cells}<div class="crit">${crit}</div></div>${h ? `<div class="hero">${h}<span>hero() · ${mode}</span></div>` : ""}</section>`;
};
fs.writeFileSync(
  out!,
  `<!doctype html><meta charset="utf-8"><style>
body{margin:0;font:15px/1.3 -apple-system,system-ui,sans-serif;background:#ddd}
h1{font-size:18px;margin:0;padding:14px 20px;background:#ddd;color:#222}
section{padding:20px}
.row{display:flex;gap:24px;align-items:flex-start}
figure{margin:0;display:flex;flex-direction:column;gap:6px}
figure svg{display:block}
.crit{display:grid;grid-template-columns:auto auto;gap:14px;align-items:end;margin-left:12px}
.hero{margin-top:18px;position:relative;width:1100px;height:300px;overflow:hidden;border-radius:12px}
.hero span{position:absolute;left:12px;bottom:8px;opacity:.7}
</style><h1>${title}</h1>${row("day")}${row("night")}`,
);
console.log("wrote", out);

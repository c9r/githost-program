// Compiles every .astro page in a githost clone, printing any diagnostic: what the compiler catches
// that tsc and oxlint don't (a stray brace in a template). Run from the clone's root:
//   node <program>/projects/product/tools/astrocheck.ts
// back-word, 2026-12-16.
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
const root = process.cwd();
const dir = root + "/node_modules/.pnpm/@astrojs+compiler-rs@0.6.0/node_modules/@astrojs/compiler-rs/";
const m = await import(createRequire(dir + "package.json").resolve("@astrojs/compiler-rs"));
let n = 0;
for (const f of execFileSync("git", ["ls-files", "apps/web/src/**/*.astro", "apps/web/src/*.astro"]).toString().trim().split("\n")) {
  const r = await m.transform(readFileSync(f, "utf8"), { filename: f });
  n++;
  for (const d of r.diagnostics ?? []) console.log(f, JSON.stringify(d).slice(0, 400));
}
console.log(n, "checked");

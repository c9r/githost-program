import { readFileSync, writeFileSync } from "node:fs";
const f = process.argv[2]!; let s = readFileSync(f, "utf8");
const rep = (a: string, b: string) => { if (!s.includes(a)) throw new Error("no match " + a.slice(0, 50)); s = s.replace(a, () => b); };
rep(`    namespace: { type: "string", default: "3001" },\n`, `    namespace: { type: "string", default: "3001" },\n    only: { type: "string" },\n`);
rep(`for (const w of WORKERS) visit(w.role, []);\n`, `for (const w of WORKERS) visit(w.role, []);\nif (flags.only !== undefined) {\n  const r = order.find((x) => x === flags.only);\n  if (r === undefined) fail(\`--only \${flags.only}: no such Worker\`);\n  order.splice(0, order.length, r);\n}\n`);
writeFileSync(f, s);

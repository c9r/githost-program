// All the re-checks in one run on githost's own seeded team, for a machine with nothing set up:
// in a githost checkout holding this folder, node scripts/look.ts --walk <path to this file>.
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
export default async function walk(w: any) {
  const dir = mkdtempSync(join(tmpdir(), "recheck-"));
  writeFileSync(join(dir, "seed.json"), JSON.stringify(w.seed));
  Object.assign(process.env, { TMPDIR: dir, SEED: join(dir, "seed.json"), BASE: w.base, OWNER: "harbor", REPO: "trials", PERSON: "mara" });
  (globalThis as any).RECHECK_WALK = w;
  for (const name of ["setup", "views", "items", "roadmap", "admin", "agent"]) {
    console.log(`\n######## ${name}`);
    try { await import(`./recheck-${name}.ts`); } catch (e) { w.check(`recheck-${name} ran to its end`, false, String(e).slice(0, 400)); if (name === "setup") return; }
  }
}

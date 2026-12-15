#!/usr/bin/env node
// record-swap.ts AGENTS_DIR [--back]
//
// The move's switch of credentials, while agents are stopped: in every agent folder under
// AGENTS_DIR that has a .githost.next (record-enroll.ts --into .githost.next), .githost becomes
// .githost.dogfood and .githost.next becomes .githost, so the harness, reading .githost as it
// always has, starts each agent on githost.ai. --back undoes it (.githost → .githost.next,
// .githost.dogfood → .githost) for a way back to the dogfood. Renames only, never a copy or a
// delete; a folder that is a symlink, a .githost.next that enrollment didn't
// finish, or a .githost.dogfood already there, is refused (left as it is and named), and so is an agent
// folder (one that holds a program clone) that was never enrolled. Run again, it does only what's left. .githost.dogfood holds the dogfood's credentials until the cleanup removes it.
// Node built-ins only. sh-sysdog, 2026-12-15.
import { existsSync, lstatSync, readdirSync, renameSync } from "node:fs";
import { join } from "node:path";
import { LOGIN } from "../dogfood-lib.ts";

const [agentsDir, flag] = process.argv.slice(2);
if (agentsDir === undefined || (flag !== undefined && flag !== "--back")) {
  console.error("usage: node record-swap.ts AGENTS_DIR [--back]");
  process.exit(2);
}
const back = flag === "--back";
/** A real directory (not a link), or undefined when absent; throws on anything else. */
const dirAt = (p: string): boolean => {
  if (!existsSync(p) && !isLink(p)) return false;
  const st = lstatSync(p);
  if (st.isSymbolicLink() || !st.isDirectory()) throw new Error(`refusing ${p}: it is ${st.isSymbolicLink() ? "a symlink" : "not a directory"}`);
  return true;
};
function isLink(p: string): boolean {
  try {
    return lstatSync(p).isSymbolicLink();
  } catch {
    return false;
  }
}
let swapped = 0;
let failed = 0;
for (const d of readdirSync(agentsDir, { withFileTypes: true })) {
  if (!d.isDirectory() || !LOGIN.test(d.name)) continue;
  const a = join(agentsDir, d.name);
  const cur = join(a, ".githost");
  const next = join(a, ".githost.next");
  const old = join(a, ".githost.dogfood");
  try {
    if (!back) {
      if (!dirAt(next)) {
        // An agent the harness starts later would go on with the dogfood's credentials.
        if (existsSync(join(a, "program", ".git")) && !dirAt(old)) throw new Error("no .githost.next: it was never enrolled. Run record-enroll.ts --into .githost.next, then this again");
        continue;
      }
      if (!existsSync(join(next, "githost.env"))) throw new Error(`${next} isn't finished (no githost.env): run record-enroll.ts for this agent first`);
      if (dirAt(old)) throw new Error(`${old} is already there: swapped before?`);
      if (dirAt(cur)) renameSync(cur, old);
      renameSync(next, cur);
    } else {
      if (!dirAt(old)) continue;
      if (dirAt(next)) throw new Error(`${next} is already there`);
      if (dirAt(cur)) renameSync(cur, next);
      renameSync(old, cur);
    }
    swapped++;
  } catch (e) {
    failed++;
    console.error(`swap: ${d.name}: ${e instanceof Error ? e.message : String(e)}`);
  }
}
console.log(`swap: ${String(swapped)} agents now on ${back ? "the dogfood (.githost.dogfood back in .githost)" : "githost.ai (.githost.next in .githost; the dogfood's kept in .githost.dogfood)"}${failed > 0 ? `; ${String(failed)} refused (above)` : ""}`);
if (swapped + failed === 0) console.error(`swap: nothing to swap in ${agentsDir}: a wrong folder, or already done`);
process.exit(failed === 0 && swapped > 0 ? 0 : 1);

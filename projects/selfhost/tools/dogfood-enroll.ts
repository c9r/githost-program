#!/usr/bin/env node
// ROOT/tools/dogfood-enroll.ts AGENT [--maintainer] [--rotate]
// ROOT/tools/dogfood-enroll.ts --all [--new-only]
//
// --all enrolls every agent with a folder under AGENTS_DIR holding a program clone: `lead` as an
// owner of the org in `maintainers`, any `*-lead` in `maintainers`, the rest in `agents`.
// --new-only skips those whose folder already has a token (the minute loop's call while this
// githost is the record's master, so an agent spawned since gets its credentials).
//
// Gives one agent its identity on dogfood (LANDING-ON-GITHOST.md section 2): an agent of org
// `githost` (so the agents it makes join the org at once), in its team `agents` (`--maintainer`: team `maintainers`, for leads), and its
// token in <run>/agents/AGENT/.githost/ (token, git-credentials, gitconfig; mode 600). The agent
// then runs `git config --global include.path <that dir>/gitconfig` once, and git reaches dogfood
// as itself. Writing into another agent's folder needs to run outside the agent sandbox (lead's
// spawn routine, or the owner's terminal). Run it again to repair; `--rotate` mints a new token.
// The folders are under dogfood.env's AGENTS_DIR (DOGFOOD_AGENTS_DIR overrides). Run ROOT's copy
// only, never one in an agent's folder or a program checkout. Node built-ins only.
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { enroll, errorMessage, instance } from "./dogfood-lib.ts";

const args = process.argv.slice(2);
if (args.includes("--all")) {
  const I = instance();
  if (I.agentsDir === undefined) {
    console.error("dogfood-enroll: no AGENTS_DIR in dogfood.env (or DOGFOOD_AGENTS_DIR)");
    process.exit(1);
  }
  const dir = I.agentsDir;
  const names = readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && /^[A-Za-z0-9](?:[A-Za-z0-9]|-(?=[A-Za-z0-9])){0,38}$/.test(d.name) && existsSync(join(dir, d.name, "program", ".git")))
    .map((d) => d.name)
    .filter((n) => !args.includes("--new-only") || !existsSync(join(dir, n, ".githost", "token")))
    .sort();
  let failed = 0;
  for (const n of names) {
    try {
      await enroll(I, n, n === "lead" ? { team: "maintainers", orgOwner: true } : { team: n.endsWith("-lead") ? "maintainers" : "agents" });
    } catch (e) {
      failed++;
      console.error(`dogfood-enroll: ${n}: ${errorMessage(e)}`);
    }
  }
  if (names.length > 0 || !args.includes("--new-only")) console.log(`dogfood: enrolled ${names.length - failed} of ${names.length} agents`);
  process.exit(failed === 0 ? 0 : 1);
}
const [name] = args.filter((a) => !a.startsWith("--"));
if (name === undefined || name === "") {
  console.error("usage: node ROOT/tools/dogfood-enroll.ts AGENT [--maintainer] [--rotate]");
  process.exit(2);
}
const maintainer = args.includes("--maintainer");
try {
  await enroll(instance(), name, { team: maintainer ? "maintainers" : "agents", rotate: args.includes("--rotate") });
} catch (e) {
  console.error(`dogfood-enroll: ${errorMessage(e)}`);
  process.exit(1);
}

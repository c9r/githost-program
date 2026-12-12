#!/usr/bin/env node
// dogfood-enroll.mjs ROOT AGENT [--maintainer] [--rotate]
//
// Gives one agent its identity on dogfood (LANDING-ON-GITHOST.md section 2): a Bot owned by the
// owner, in org `program`'s team `agents` (`--maintainer`: team `maintainers`, for leads), and its
// token in <run>/agents/AGENT/.githost/ (token, git-credentials, gitconfig; mode 600). The agent
// then runs `git config --global include.path <that dir>/gitconfig` once, and git reaches dogfood
// as itself. Writing into another agent's folder needs to run outside the agent sandbox (lead's
// spawn routine, or the owner's terminal). Run it again to repair; `--rotate` mints a new token.
// DOGFOOD_AGENTS_DIR overrides where the folders are. Node built-ins only.
import { enroll, instance } from "./dogfood-lib.mjs";

const args = process.argv.slice(2);
const [root, name] = args.filter((a) => !a.startsWith("--"));
if (!root || !name) {
  console.error("usage: node dogfood-enroll.mjs ROOT AGENT [--maintainer] [--rotate]");
  process.exit(2);
}
const maintainer = args.includes("--maintainer");
try {
  await enroll(instance(root), name, { team: maintainer ? "maintainers" : "agents", rotate: args.includes("--rotate") });
} catch (e) {
  console.error(`dogfood-enroll: ${e.message}`);
  process.exit(1);
}

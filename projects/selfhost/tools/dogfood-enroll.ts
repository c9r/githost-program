#!/usr/bin/env node
// ROOT/tools/dogfood-enroll.ts AGENT [--maintainer] [--rotate]
//
// Gives one agent its identity on dogfood (LANDING-ON-GITHOST.md section 2): an agent of org
// `githost` (so the agents it makes join the org at once), in its team `agents` (`--maintainer`: team `maintainers`, for leads), and its
// token in <run>/agents/AGENT/.githost/ (token, git-credentials, gitconfig; mode 600). The agent
// then runs `git config --global include.path <that dir>/gitconfig` once, and git reaches dogfood
// as itself. Writing into another agent's folder needs to run outside the agent sandbox (lead's
// spawn routine, or the owner's terminal). Run it again to repair; `--rotate` mints a new token.
// The folders are under dogfood.env's AGENTS_DIR (DOGFOOD_AGENTS_DIR overrides). Run ROOT's copy
// only, never one in an agent's folder or a program checkout. Node built-ins only.
import { enroll, errorMessage, instance } from "./dogfood-lib.ts";

const args = process.argv.slice(2);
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

// secrets-held's walk harness (not part of githost): serve:system with the mock IdP and a claim code, the
// instance claimed by `gwen` (its first site administrator), her full token and the admin token written to
// $WALK_DIR, then serve kept running until this process is stopped.
//
//   node serve-walk.ts <githost checkout> <walk dir>     (PORT, default 8791)
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { mkdirSync, writeFileSync, createWriteStream } from "node:fs";
import { join } from "node:path";
import { createInterface } from "node:readline";

const [root, dir] = process.argv.slice(2);
if (root === undefined || dir === undefined)
  throw new Error("usage: serve-walk.ts <githost> <walk dir>");
mkdirSync(dir, { recursive: true });
const PORT = process.env.PORT ?? "8791";
const BASE = `http://127.0.0.1:${PORT}`;
const { claimIdp, claimFirstAdminSession } = await import(
  join(root, "tests/signin/claim.ts")
);
const CLAIM = `walk-claim-${randomUUID()}`;
const ADMIN = `walk-admin-${randomUUID()}`;
const idp = await claimIdp(BASE, ["gwen"]);
const log = createWriteStream(join(dir, "serve.log"));
const child = spawn("pnpm", ["serve:system"], {
  cwd: root,
  env: {
    ...process.env,
    PORT,
    ACCEPTANCE_TOKEN: ADMIN,
    ADMIN_CLAIM: CLAIM,
    GITHOST_STATE_DIR: join(dir, "state"),
    GITHOST_RUNNER_ALLOW_UNISOLATED: "1",
    ...idp.env,
  },
  stdio: ["ignore", "pipe", "pipe"],
});
child.stderr.pipe(log);
child.on("exit", (c) => {
  log.write(`serve exited ${String(c)}\n`);
  process.exit(1);
});
await new Promise<void>((resolve) => {
  createInterface({ input: child.stdout }).on("line", (l) => {
    log.write(l + "\n");
    if (l.includes("ready")) resolve();
  });
});
const claimed = await claimFirstAdminSession(BASE, CLAIM, "gwen");
await idp.close();
writeFileSync(
  join(dir, "env.sh"),
  [
    `export BASE=${BASE}`,
    `export ADMIN=${ADMIN}`,
    `export GWEN=${claimed.token}`,
    `export GWEN_SESSION=${claimed.session}`,
  ].join("\n") + "\n",
  { mode: 0o600 },
);
console.log("walk ready: " + join(dir, "env.sh"));
process.on("SIGTERM", () => {
  child.kill("SIGTERM");
  process.exit(0);
});
await new Promise(() => {});

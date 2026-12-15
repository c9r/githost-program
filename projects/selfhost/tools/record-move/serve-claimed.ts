#!/usr/bin/env node
// serve-claimed.ts GITHOST_CHECKOUT STATE_DIR SECRETS_DIR [OWNER_LOGIN]
//
// The rehearsal's stand-in for githost.ai: the checkout's `pnpm serve:system` on 127.0.0.1:$PORT
// (default 7811), with tests/signin's mock IdP as its sign-in provider and a fresh claim code, then
// claimed by OWNER_LOGIN (default `owner`) as the owner claims githost.ai. From that session it makes
// two tokens, each in a file of its own in SECRETS_DIR, mode 600:
// - OWNER_TOKEN in githost.ai-owner.env, full access, for githost-ai-sync.ts. The owner can't make one
//   like it at <host>/settings/tokens, which makes only fine-grained tokens.
// - ENROLL_TOKEN in githost.ai-enroll.env, for record-enroll.ts: what the owner makes at
//   <host>/settings/tokens, made here through POST /api/v3/user/tokens. It is limited to RECORD_REPO,
//   so it can only be made once the org and the record exist: run githost-ai-sync.ts setup and its
//   pass, then start this again. The page itself is rehearsed by hand (notebooks/record-move.md).
// Serves until TERM or Ctrl-C, then stops serve and the IdP. STATE_DIR is
// kept: a second run on it serves the same instance (and doesn't claim again).
// The owner's session is kept in SECRETS_DIR/owner-session for that, and for the page.
// Prints "rehearsal ready" once it serves. sh-sysdog, 2026-12-15.
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { chmodSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { createInterface } from "node:readline";

const [checkoutArg, stateArg, secretsArg, ownerArg] = process.argv.slice(2);
if (checkoutArg === undefined || stateArg === undefined || secretsArg === undefined) {
  console.error("usage: node serve-claimed.ts GITHOST_CHECKOUT STATE_DIR SECRETS_DIR [OWNER_LOGIN]");
  process.exit(2);
}
const checkout = resolve(checkoutArg);
const state = resolve(stateArg);
const secrets = resolve(secretsArg);
const owner = ownerArg ?? "owner";
const port = Number(process.env.PORT ?? 7811);
const base = `http://127.0.0.1:${String(port)}`;
mkdirSync(state, { recursive: true });
mkdirSync(secrets, { recursive: true, mode: 0o700 });
const claimed = existsSync(join(state, "claimed"));

interface ClaimModule {
  claimIdp(base: string, logins: readonly string[], name?: string): Promise<{ env: Readonly<Record<string, string>>; close: () => Promise<unknown> }>;
  claimFirstAdminSession(base: string, code: string, login: string): Promise<{ token: string; session: string }>;
}
const claim = (await import(join(checkout, "tests/signin/claim.ts"))) as ClaimModule;
const idp = await claimIdp();
async function claimIdp(): Promise<{ env: Readonly<Record<string, string>>; close: () => Promise<unknown> }> {
  return await claim.claimIdp(base, [owner], "Rehearsal SSO");
}
const code = randomBytes(24).toString("base64url");
const serve = spawn(process.execPath, [join(checkout, "scripts/serve-system.ts")], {
  cwd: checkout,
  env: { ...process.env, PORT: String(port), GITHOST_STATE_DIR: state, ADMIN_CLAIM: code, ACCEPTANCE_TOKEN: "", ...idp.env },
  stdio: ["ignore", "pipe", "inherit"],
});
let stopping = false;
const stop = (c: number): void => {
  if (stopping) return;
  stopping = true;
  serve.kill("SIGTERM");
  void idp.close();
  serve.on("exit", () => process.exit(c));
  setTimeout(() => process.exit(c), 20_000).unref();
};
process.on("SIGTERM", () => stop(143));
process.on("SIGINT", () => stop(130));
serve.on("exit", (c) => {
  if (!stopping) {
    console.error(`serve:system exited (${String(c)})`);
    void idp.close();
    process.exit(1);
  }
});
await new Promise<void>((ready) => {
  createInterface({ input: serve.stdout }).on("line", (l) => {
    console.log(l);
    if (l.includes("ready")) ready();
  });
});
const secret = (name: string, text: string): string => {
  const f = join(secrets, name);
  writeFileSync(f, text, { mode: 0o600 });
  chmodSync(f, 0o600);
  return f;
};
if (!claimed) {
  const { token, session } = await claim.claimFirstAdminSession(base, code, owner);
  const f = secret("githost.ai-owner.env", `OWNER_TOKEN=${token}\n`);
  secret("owner-session", `${session}\n`);
  writeFileSync(join(state, "claimed"), `${owner}\n`);
  console.log(`claimed by ${owner}; the owner's token is in ${f}`);
}
const sessionFile = join(secrets, "owner-session");
if (existsSync(sessionFile) && !existsSync(join(secrets, "githost.ai-enroll.env"))) {
  const record = process.env.RECORD_REPO ?? "githost/program";
  const r = await fetch(`${base}/api/v3/user/tokens`, {
    method: "POST",
    headers: { authorization: `Bearer ${readFileSync(sessionFile, "utf8").trim()}`, "content-type": "application/json" },
    body: JSON.stringify({
      name: "enroll the program's agents",
      permissions: { contents: "write", issues: "write", pull_requests: "write", checks: "read", actions: "read", metadata: "read" },
      repositories: [record],
      organization: { login: record.split("/")[0], permissions: { agents: "write" } },
      expires_at: null,
    }),
  });
  const text = await r.text();
  if (r.status === 201) console.log(`the enrollment token is in ${secret("githost.ai-enroll.env", `ENROLL_TOKEN=${(JSON.parse(text) as { token: string }).token}\n`)}`);
  else console.log(`no enrollment token yet (${String(r.status)} ${text.slice(0, 200)}): it needs ${record} to exist`);
}
console.log(`rehearsal ready on ${base}`);

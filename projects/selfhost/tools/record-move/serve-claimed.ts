#!/usr/bin/env node
// serve-claimed.ts GITHOST_CHECKOUT STATE_DIR SECRETS_DIR [OWNER_LOGIN]
//
// The rehearsal's stand-in for githost.ai: the checkout's `pnpm serve:system` on 127.0.0.1:$PORT
// (default 7811), with tests/signin's mock IdP as its sign-in provider and a fresh claim code, then
// claimed by OWNER_LOGIN (default `owner`) as the owner claims githost.ai. Into SECRETS_DIR, mode 600:
// - githost.ai-owner.env: OWNER_TOKEN, full access, made here through the API from
//   that session;
// - owner-session: the owner's signed-in session, for stand-in.ts and for a browser.
// Serves until TERM or Ctrl-C, then stops serve and the IdP. STATE_DIR is
// kept: a second run on it serves the same instance (and doesn't claim again).
// Prints "rehearsal ready" once it serves. sh-sysdog, 2026-12-15.
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { chmodSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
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
console.log(`rehearsal ready on ${base}`);

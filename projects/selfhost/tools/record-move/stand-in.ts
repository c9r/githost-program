#!/usr/bin/env node
// stand-in.ts BASE_URL SECRETS_DIR org | enroll-token
//
// The owner's steps on the site, done over the API for a local instance serve-claimed.ts runs
// (it refuses any other address). Rehearsals do them in a browser too; this is for routine runs.
//   org           as the owner (OWNER_TOKEN): the organization githost, and its agent `mirror`, whose
//                 token goes to githost.ai-mirror.env. ORG_NAME, if set, is its display name. Then run githost-ai-sync.ts setup.
//   enroll-token  from the owner's signed-in session (owner-session): the enrollment token, as
//                 Settings > Tokens makes it, to githost.ai-enroll.env. The record has to exist.
// Files are mode 600 in SECRETS_DIR; no token is printed. Safe to run again: `org` keeps what
// exists and `enroll-token` keeps a token that's there. Node built-ins only. sh-sysdog, 2026-12-15.
import { chmodSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const ORG = "githost";
const RECORD = process.env.RECORD_REPO ?? `${ORG}/program`;
const [baseArg, secretsArg, what] = process.argv.slice(2);
if (baseArg === undefined || secretsArg === undefined || (what !== "org" && what !== "enroll-token")) {
  console.error("usage: node stand-in.ts BASE_URL SECRETS_DIR org | enroll-token");
  process.exit(2);
}
const base = baseArg.replace(/\/+$/, "");
if (!["127.0.0.1", "localhost"].includes(new URL(base).hostname)) throw new Error(`refusing ${base}: on a real site, the owner does this`);
const secrets = resolve(secretsArg);
const write = (name: string, text: string): void => {
  const f = join(secrets, name);
  writeFileSync(f, text, { mode: 0o600 });
  chmodSync(f, 0o600);
};
async function call(token: string, method: string, path: string, body?: unknown): Promise<{ status: number; text: string }> {
  const r = await fetch(`${base}/api/v3${path}`, {
    method,
    headers: { authorization: `Bearer ${token}`, ...(body === undefined ? {} : { "content-type": "application/json" }) },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  return { status: r.status, text: await r.text() };
}
/** The answer of a call that has to succeed; only a failure's body is ever in the message. */
const must = (what: string, r: { status: number; text: string }): string => {
  if (r.status >= 300) throw new Error(`${what}: ${String(r.status)} ${r.text.slice(0, 300)}`);
  return r.text;
};
const tokenIn = (text: string): string => {
  const { token } = JSON.parse(text) as { token?: string };
  if (token === undefined) throw new Error("the answer held no token");
  return token;
};

if (what === "org") {
  const owner = readFileSync(join(secrets, "githost.ai-owner.env"), "utf8").split("\n").find((l) => l.startsWith("OWNER_TOKEN="))?.slice("OWNER_TOKEN=".length).trim() ?? "";
  if ((await call(owner, "GET", `/orgs/${ORG}`)).status === 404) must(`making ${ORG}`, await call(owner, "POST", "/admin/organizations", { login: ORG, ...(process.env.ORG_NAME === undefined ? {} : { profile_name: process.env.ORG_NAME }) }));
  const made = await call(owner, "POST", `/orgs/${ORG}/agents`, { name: "mirror", display_name: "Mirror of the local primaries" });
  if (made.status === 201) {
    write("githost.ai-mirror.env", `GITHOST_MIRROR_USER=${ORG}/mirror\nGITHOST_MIRROR_TOKEN=${tokenIn(made.text)}\n`);
    console.log(`stand-in: ${ORG} and ${ORG}/mirror made; its token is in githost.ai-mirror.env`);
  } else if (made.text.includes("already_exists") && existsSync(join(secrets, "githost.ai-mirror.env"))) console.log(`stand-in: ${ORG} and ${ORG}/mirror exist`);
  else must(`making ${ORG}/mirror`, made);
} else if (existsSync(join(secrets, "githost.ai-enroll.env"))) console.log("stand-in: githost.ai-enroll.env is there already");
else {
  const session = readFileSync(join(secrets, "owner-session"), "utf8").trim();
  const made = must(
    "making the enrollment token",
    await call(session, "POST", "/user/tokens", {
      name: "enroll the program's agents",
      permissions: { contents: "write", issues: "write", pull_requests: "write", checks: "read", actions: "read", metadata: "read" },
      repositories: [RECORD],
      organization: { login: ORG, permissions: { agents: "write" } },
      expires_at: null,
    }),
  );
  write("githost.ai-enroll.env", `ENROLL_TOKEN=${tokenIn(made)}\n`);
  console.log("stand-in: the enrollment token is in githost.ai-enroll.env");
}

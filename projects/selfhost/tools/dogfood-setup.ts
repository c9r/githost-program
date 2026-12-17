#!/usr/bin/env node
// ROOT/tools/dogfood-setup.ts --owner LOGIN [--enroll [--lead NAME] [--maintainers a,b] [--agents c,d]]
//
// The one-time setup after `dogfood.sh install` (LANDING-ON-GITHOST.md), run by the owner,
// outside the agent sandbox, from ROOT's copy only (never an agent's folder or a program
// checkout), with the administrator token (ROOT/secrets/acceptance-token, or GITHOST_TOKEN).
// Dogfood hosts the program's record, this program repository, not githost's code (the owner,
// 2026-12-12). Every step checks first and only makes what's missing, so it is safe to run again.
//   1. The owner: a person, a site administrator (made with a token in ROOT/secrets/owner-token
//      if they don't exist yet), recorded as OWNER in dogfood.env. While no provider identity is
//      linked to them, a one-time sign-in link, opened in the browser (ROOT/secrets/signin.html).
//   2. Org `githost`, named for the program (base role read), the owner its owner; teams
//      `agents` and `maintainers`.
//   3. Repository `githost/program`, private, and refused if it isn't: program main holds the
//      owner's private work. `agents` write, `maintainers` maintain.
//   4. The mirror's identity: agent `mirror` of the org, its token in ROOT/secrets/mirror-token.
//   5. Its content: every branch and tag of the program repository from 7711 (DOGFOOD_RECORD_ORIGIN),
//      pushed as the mirror, when it has no main yet. After that, `dogfood.sh mirror` follows
//      every minute. No branch protection while dogfood mirrors 7711.
//   6. With --enroll only (dogfood-enroll.ts): lead an owner of the org and in `maintainers`, then
//      --maintainers and --agents, their tokens in their own folders (which needs this to run
//      outside the agent sandbox). Workers after that: lead's dogfood-mint.ts, from its sandbox.
// Node built-ins only. selfhost (sh-dogfood; reworked by selfhost-lead for the record), 2026-12-12.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ORG, REPO, enroll, errorMessage, importRecord, instance, mirrorAuth, nonEmpty, say, setEnv } from "./dogfood-lib.ts";
import type { Account, Me } from "./dogfood-lib.ts";

const args = process.argv.slice(2);
const opt = (k: string): string | undefined => {
  const i = args.indexOf(k);
  return i >= 0 ? args[i + 1] : undefined;
};
const list = (k: string): string[] => (opt(k) ?? "").split(",").filter((s) => s !== "");
const owner = nonEmpty(opt("--owner"));
if (owner === undefined) {
  console.error("usage: node ROOT/tools/dogfood-setup.ts --owner LOGIN [--enroll [--lead NAME] [--maintainers a,b] [--agents c,d]]");
  process.exit(2);
}
const lead = opt("--lead") ?? "lead";
// /api/repos/:repo takes the full name as one segment; /api/v3 takes owner/name.
const R = encodeURIComponent(REPO);

try {
  const I = instance();
  const { api, env, url } = I;
  const me = (await api<Me>("GET", "/api/me")).json;
  if (me.admin !== true) throw new Error(`the token is ${me.name}'s, not an administrator's`);

  // 1. The owner.
  const ownerFile = join(I.root, "secrets/owner-token");
  const o = await api<Account>("GET", `/api/admin/accounts/${owner}`, undefined, { ok: [200, 404] });
  if (o.status === 404) {
    // A person's kind is "user" in githost since 15064cff, "human" before it: try the new name first.
    let made = await api<{ token: string }>("POST", "/api/principals", { name: owner, kind: "user", admin: true }, { ok: [200, 201, 400] });
    if (made.status === 400) made = await api<{ token: string }>("POST", "/api/principals", { name: owner, kind: "human", admin: true });
    const t = made.json.token;
    writeFileSync(ownerFile, `${t}\n`, { mode: 0o600 });
    say(`${owner}: made, a site administrator; their token is in ${ownerFile} (sign in with it, then link a provider)`);
  } else {
    if (o.json.type !== "User" || o.json.siteAdmin !== true) throw new Error(`${owner} exists but isn't a person who is a site administrator`);
    // A token this script wrote that no longer works (after a restore, nobody's does): a new one.
    // An owner without the file (they claimed the instance themselves) is left alone.
    const kept = existsSync(ownerFile) ? nonEmpty(readFileSync(ownerFile, "utf8").trim()) : undefined;
    if (kept !== undefined && (await api("GET", "/api/me", undefined, { ok: [200, 401], auth: `Bearer ${kept}` })).status === 401) {
      const t = (await api<{ token: string }>("POST", `/api/principals/${owner}/token`)).json.token;
      writeFileSync(ownerFile, `${t}\n`, { mode: 0o600 });
      say(`${owner}: exists; the token in ${ownerFile} no longer worked, so it has a new one`);
    } else say(`${owner}: exists`);
  }
  setEnv(I.root, "OWNER", owner);
  env.OWNER = owner;

  // 1b. The owner's way in without a token: while no provider identity is linked to their account
  // and sign-in has a provider on, a one-time sign-in link (POST /api/admin/signin/links, githost
  // since the links landed). Following it and continuing with GitHub (or Google) links that identity
  // to this account and signs in. The link is a credential: it goes only into ROOT/secrets/signin.html
  // (0600), which redirects to it, and `open` gets that file's path, never the link.
  const linkFile = join(I.root, "secrets/signin.html");
  rmSync(linkFile, { force: true });
  const ids = (await api<{ identities?: unknown[] }>("GET", `/api/admin/accounts/${owner}`)).json.identities;
  const on = (await api<{ providers?: { id: string }[] }>("GET", "/api/instance")).json.providers ?? [];
  if (ids !== undefined && ids.length > 0) say(`${owner}: signs in with ${ids.length === 1 ? "a linked identity" : `${ids.length} linked identities`}`);
  else if (on.length === 0) say(`${owner}: no provider is on (dogfood.sh signin), so sign in with the token`);
  else {
    const l = await api<{ url?: string; expiresAt?: string }>("POST", "/api/admin/signin/links", { login: owner, hours: 1 }, { ok: [201, 404, 405] });
    if (l.status !== 201 || l.json.url === undefined) say(`${owner}: this release has no sign-in links; sign in with the token, then connect a provider under Settings → Sign-in methods`);
    else {
      const u = l.json.url.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
      writeFileSync(
        linkFile,
        `<!doctype html><meta charset="utf-8"><meta name="referrer" content="no-referrer"><meta http-equiv="refresh" content="0; url=${u}"><title>Sign in to githost</title><p><a href="${u}">Sign in as ${owner}</a></p>\n`,
        { mode: 0o600 },
      );
      const opened = process.env.DOGFOOD_NO_OPEN !== "1" && process.platform === "darwin" && spawnSync("open", [linkFile], { stdio: "ignore" }).status === 0;
      say(`${owner}: no identity linked yet; a one-time sign-in link (good for an hour) ${opened ? "is open in your browser" : "is waiting"}: ${opened ? "" : `open ${linkFile}, then `}continue with ${on.map((p) => p.id).join(" or ")} and it's yours`);
    }
  }

  // 2. The org and its teams.
  if ((await api("GET", `/api/orgs/${ORG}`, undefined, { ok: [200, 404] })).status === 404) {
    await api("POST", "/api/orgs", { login: ORG, baseRole: "read" });
    say(`org ${ORG}: made`);
  } else say(`org ${ORG}: exists`);
  await api("PUT", `/api/admin/orgs/${ORG}/members/${owner}`, { role: "owner" });
  const teams = new Set((await api<{ slug: string }[]>("GET", `/api/orgs/${ORG}/teams`)).json.map((t) => t.slug));
  for (const slug of ["agents", "maintainers"]) {
    if (!teams.has(slug)) await api("POST", `/api/orgs/${ORG}/teams`, { name: slug, slug });
    say(`team ${slug}: ${teams.has(slug) ? "exists" : "made"}`);
  }

  // 3. The repository, private (program main holds the owner's private work: never public), and
  // its team grants.
  let repo = await api<{ url: string }>("GET", `/api/repos/${R}`, undefined, { ok: [200, 404] });
  if (repo.status === 404) {
    await api("POST", "/api/repos", { name: REPO.split("/")[1], owner: ORG, visibility: "private" });
    repo = await api<{ url: string }>("GET", `/api/repos/${R}`);
    say(`${REPO}: made, private`);
  } else say(`${REPO}: exists`);
  const v3 = (await api<{ private?: boolean; visibility?: string }>("GET", `/api/v3/repos/${REPO}`)).json;
  if (v3.private !== true || (v3.visibility !== undefined && v3.visibility !== "" && v3.visibility !== "private"))
    throw new Error(`${REPO} is ${v3.visibility ?? "not private"}: it holds the owner's private work and must be private. Make it private, then rerun.`);
  await api("PUT", `/api/repos/${R}/teams/agents`, { role: "write" });
  await api("PUT", `/api/repos/${R}/teams/maintainers`, { role: "maintain" });
  say(`${REPO}: private; agents write, maintainers maintain`);

  // 4. The mirror's identity: an agent of the org, `mirror`, whose token (ROOT/secrets/mirror-token)
  // `dogfood.sh mirror` pushes with, so every mirrored push says it came from the mirror, never from
  // a person or another agent. Commits keep their authors: the agents who wrote them.
  const mirrorFile = join(I.root, "secrets/mirror-token");
  const mb = await api("GET", `/api/admin/accounts/mirror`, undefined, { ok: [200, 404] });
  let mirrorToken = existsSync(mirrorFile) ? nonEmpty(readFileSync(mirrorFile, "utf8").trim()) : undefined;
  if (mb.status === 404) {
    mirrorToken = (await api<{ token: string }>("POST", "/api/principals", { name: "mirror", kind: "agent", owner: ORG, fullName: "Mirror of the program repository" })).json.token;
    say("mirror: made, an agent of the org");
  } else if (mirrorToken === undefined || (await api("GET", "/api/me", undefined, { ok: [200, 401], auth: `Bearer ${mirrorToken}` })).status === 401) {
    mirrorToken = (await api<{ token: string }>("POST", `/api/principals/mirror/token`)).json.token;
    say("mirror: exists; new token");
  } else say("mirror: exists");
  writeFileSync(mirrorFile, `${mirrorToken}\n`, { mode: 0o600 });
  await api("PUT", `/api/admin/orgs/${ORG}/members/mirror`, { role: "member" });
  await api("PUT", `/api/orgs/${ORG}/teams/agents/members/mirror`);

  // 5. The content, once: every branch and tag of the program repository (DOGFOOD_RECORD_ORIGIN, 7711's).
  // Afterwards, `dogfood.sh mirror` keeps one side following the other (MIRROR in dogfood.env).
  const refs = (await api("GET", `/api/repos/${R}/refs`)).json;
  const hasMain = JSON.stringify(refs).includes("refs/heads/main");
  // An import a restart cut short left refs/imported/ in ROOT/mirror.git: it carries on from there.
  const unfinished = existsSync(join(I.root, "mirror.git")) && spawnSync("git", ["-C", join(I.root, "mirror.git"), "for-each-ref", "--count=1", "refs/imported"], { encoding: "utf8" }).stdout.trim() !== "";
  if (!hasMain || unfinished) {
    const origin = nonEmpty(process.env.DOGFOOD_RECORD_ORIGIN) ?? nonEmpty(env.RECORD_ORIGIN) ?? "http://127.0.0.1:7711/git/program.git";
    // The credentials (the mirror token, and the record's from ROOT/secrets/record-auth) go into
    // ROOT/mirror.git's own config, as dogfood.sh's mirror_auth keeps them; git reads them from
    // there, never from its environment or argv. As the mirror, like every later pass: no branch
    // should say a person pushed it.
    const u = new URL(repo.json.url);
    const t0 = Date.now();
    const n = importRecord(mirrorAuth(I.root, u.origin, mirrorToken, origin), origin, u.toString());
    say(`${REPO}: imported ${n} branches and tags from ${origin} in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  } else say(`${REPO}: has main already; not importing`);

  // 6. Enrollment, only when asked (--enroll): the owner's view needs none, and agents keep
  // writing to 7711 until the record's home moves. Then lead mints workers (dogfood-mint.ts).
  if (args.includes("--enroll")) {
    await enroll(I, lead, { team: "maintainers", orgOwner: true });
    for (const m of list("--maintainers")) await enroll(I, m, { team: "maintainers" });
    for (const a of list("--agents")) await enroll(I, a, { team: "agents" });
  }

  // No branch protection yet: while dogfood mirrors 7711, it is the owner's view of the record,
  // and the mirror must copy exactly, force pushes and deletions included (a deleted branch is
  // deleted). Rules come when agents write here directly, decided then from how they work.
  say(`done: ${url}/${REPO}`);
} catch (e) {
  console.error(`dogfood-setup: ${errorMessage(e)}`);
  process.exit(1);
}

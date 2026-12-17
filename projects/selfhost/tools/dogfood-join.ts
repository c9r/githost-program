#!/usr/bin/env node
// dogfood-join.ts <worker>, the token on stdin (or DOGFOOD_TOKEN): a worker sets up its own git
// credentials for dogfood, in its own sandbox, from the token lead put in its brief
// (dogfood-mint.ts). Never in argv (process lists, shell history); never echo it. Checks the token is this
// worker's, then writes <worker's folder>/.githost/{token, git-credentials, gitconfig} (mode 600)
// and prints the one git config line to run. The worker's folder: the nearest directory above
// this one named <worker>, or DOGFOOD_HOME. The instance: DOGFOOD_URL (http://127.0.0.1:7800).
// Node built-ins only. selfhost (selfhost-lead), 2026-12-12.
import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";

const [worker] = process.argv.slice(2);
const token = (process.env.DOGFOOD_TOKEN ?? (process.stdin.isTTY === true ? "" : readFileSync(0, "utf8"))).trim();
const url = (process.env.DOGFOOD_URL ?? "http://127.0.0.1:7800").replace(/\/$/, "");
function die(s: string): never {
  console.error(`dogfood-join: ${s}`);
  process.exit(1);
}
if (worker === undefined || worker === "" || token === "") die("usage: node dogfood-join.ts <worker> <<'TOKEN' … TOKEN (the token on stdin, from your brief)");

const r = await fetch(`${url}/api/me`, { headers: { authorization: `Bearer ${token}`, accept: "application/json" } });
if (r.status !== 200) die(`the token doesn't work on ${url} (${r.status}): ask lead for a new one`);
const answer: unknown = await r.json();
const me: Record<string, unknown> = typeof answer === "object" && answer !== null ? Object.fromEntries(Object.entries(answer)) : {};
// Scoped agents (githost from 9a7cfa98) are `githost/<worker>`; earlier ones, the bare name.
const login = typeof me.login === "string" ? me.login : "";
if ((login !== worker && !login.endsWith(`/${worker}`)) || me.kind !== "agent") die(`the token is ${login}'s (${String(me.kind)}), not agent ${worker}'s`);

const given = process.env.DOGFOOD_HOME;
let home = given !== undefined && given !== "" ? given : undefined;
for (let d = resolve(process.cwd()); home === undefined && d !== dirname(d); d = dirname(d)) if (basename(d) === worker) home = d;
if (home === undefined) die(`no directory named ${worker} above this one; set DOGFOOD_HOME to your own folder`);
const dir = join(home, ".githost");
mkdirSync(dir, { recursive: true, mode: 0o700 });
const put = (f: string, s: string): void => {
  writeFileSync(join(dir, f), s, { mode: 0o600 });
  chmodSync(join(dir, f), 0o600);
};
const host = new URL(url);
put("token", `${token}\n`);
// Percent-encoded, as git's credential store reads them: a token ends with its agent's login,
// which for a scoped agent (githost/w1) has a slash that would otherwise end the URL's user part.
put("git-credentials", `${host.protocol}//${encodeURIComponent(worker)}:${encodeURIComponent(token)}@${host.host}\n`);
put("gitconfig", `[credential "${url}"]\n\thelper = store --file=${join(dir, "git-credentials")}\n\tusername = ${worker}\n`);
console.log(`dogfood-join: ${worker} on ${url}; credentials in ${dir}. Now run once:`);
console.log(`  git config --global include.path ${join(dir, "gitconfig")}`);
console.log(`  (gh: GH_HOST=${host.host} GH_TOKEN=$(cat ${join(dir, "token")}))`);

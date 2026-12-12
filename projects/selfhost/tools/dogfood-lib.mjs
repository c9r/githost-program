// Shared by dogfood-setup.mjs and dogfood-enroll.mjs: the instance's address and administrator
// token from the dogfood ROOT these copies live in (ROOT/tools, put there by dogfood.sh install;
// run them from there only), a JSON API client, and enrollment.
// Node built-ins only. selfhost (sh-dogfood), 2026-12-12.
import { chmodSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const ORG = "program";
export const REPO = `${ORG}/githost`;

/** dogfood.env as an object (PORT, CACHE, OWNER, …). */
export function readEnv(root) {
  const env = {};
  for (const l of readFileSync(join(root, "dogfood.env"), "utf8").split("\n")) {
    const m = /^([A-Z_]+)=(.*)$/.exec(l.trim());
    if (m) env[m[1]] = m[2];
  }
  return env;
}

/** Sets KEY=value in dogfood.env (replacing a line, or appending one). */
export function setEnv(root, key, value) {
  const p = join(root, "dogfood.env");
  const lines = readFileSync(p, "utf8").replace(/\n$/, "").split("\n").filter((l) => !l.startsWith(`${key}=`));
  writeFileSync(p, `${[...lines, `${key}=${value}`].join("\n")}\n`);
}

/** The ROOT this copy lives in: ROOT/tools/.. (DOGFOOD_ROOT overrides, for tests). */
export function instance() {
  const root = resolve(process.env.DOGFOOD_ROOT || join(dirname(fileURLToPath(import.meta.url)), ".."));
  if (!existsSync(join(root, "dogfood.env"))) throw new Error(`${root} isn't a dogfood ROOT: run ROOT/tools/<this script>, as installed by dogfood.sh install`);
  const env = readEnv(root);
  const url = process.env.DOGFOOD_URL || `http://127.0.0.1:${env.PORT}`;
  // The administrator: ACCEPTANCE_TOKEN as serve has it, or GITHOST_TOKEN for an admin person's token.
  const token = process.env.GITHOST_TOKEN || readFileSync(join(root, "secrets/acceptance-token"), "utf8").trim();
  const api = async (method, path, body, { ok = [200, 201, 204], auth } = {}) => {
    const r = await fetch(url + path, {
      method,
      headers: { authorization: auth ?? `Bearer ${token}`, ...(body ? { "content-type": "application/json" } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    const text = await r.text();
    const json = text ? (() => { try { return JSON.parse(text); } catch { return text; } })() : null;
    if (!ok.includes(r.status)) throw new Error(`${method} ${path} → ${r.status} ${text.slice(0, 400)}`);
    return { status: r.status, json };
  };
  // Where each agent's folder is (dogfood.env AGENTS_DIR, set at install from the run it came from).
  const agentsDir = process.env.DOGFOOD_AGENTS_DIR || env.AGENTS_DIR;
  return { root, env, url, api, agentsDir };
}

export const say = (s) => console.log(`dogfood: ${s}`);

function writeSecret(path, content) {
  mkdirSync(dirname(path), { recursive: true, mode: 0o700 });
  writeFileSync(path, content, { mode: 0o600 });
  chmodSync(path, 0o600);
}

/**
 * An agent's identity on dogfood: a Bot owned by the owner, a member of org `program` (an owner of
 * it with `orgOwner`), in team `agents` (or `maintainers`), and its token in its own folder:
 * <agents>/<name>/.githost/{token, git-credentials, gitconfig}. Idempotent: an agent that exists
 * keeps its token if its folder has a working one; `rotate` (or a missing or dead token) mints a
 * new one, which ends the old.
 */
export async function enroll(I, name, { team = "agents", orgOwner = false, rotate = false } = {}) {
  const { api, env, url, agentsDir } = I;
  const owner = env.OWNER;
  if (!owner) throw new Error("dogfood.env has no OWNER: run dogfood-setup.mjs first");
  if (!agentsDir) throw new Error("no AGENTS_DIR in dogfood.env (or DOGFOOD_AGENTS_DIR): where are the agents' folders?");
  const dir = join(agentsDir, name, ".githost");
  const tokenFile = join(dir, "token");
  let token = null;
  const acct = await api("GET", `/api/admin/accounts/${name}`, null, { ok: [200, 404] });
  if (acct.status === 404) {
    token = (await api("POST", "/api/principals", { name, kind: "agent", owner })).json.token;
    say(`${name}: made (a Bot owned by ${owner})`);
  } else {
    if (acct.json.type !== "Bot") throw new Error(`${name} exists and isn't an agent (${acct.json.type})`);
    const kept = !rotate && existsSync(tokenFile) ? readFileSync(tokenFile, "utf8").trim() : null;
    const works = kept && (await api("GET", "/api/me", null, { ok: [200, 401], auth: `Bearer ${kept}` })).status === 200;
    if (works) {
      token = kept;
      say(`${name}: exists, its token works`);
    } else {
      token = (await api("POST", `/api/principals/${name}/token`)).json.token;
      say(`${name}: exists, new token${rotate ? "" : " (none in its folder, or it no longer worked)"}`);
    }
  }
  await api("PUT", `/api/admin/orgs/${ORG}/members/${name}`, { role: orgOwner ? "owner" : "member" });
  await api("PUT", `/api/orgs/${ORG}/teams/${team}/members/${name}`);
  const host = new URL(url);
  writeSecret(tokenFile, `${token}\n`);
  writeSecret(join(dir, "git-credentials"), `${host.protocol}//${name}:${token}@${host.host}\n`);
  writeSecret(
    join(dir, "gitconfig"),
    `# git config --global include.path ${join(dir, "gitconfig")}\n[credential "${url}"]\n\thelper = store --file=${join(dir, "git-credentials")}\n\tusername = ${name}\n`,
  );
  say(`${name}: ${orgOwner ? "owner of" : "member of"} ${ORG}, team ${team}; token in ${tokenFile}`);
  return token;
}

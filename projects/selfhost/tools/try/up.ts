// Stands up the program's own githost on the account githost.ai is deployed to, or brings it to the
// checkout's commit, with the same command a stranger runs (pnpm selfhost) and a sign-in provider of
// our own (./signin). From the githost checkout to deploy:
//   NODE_USE_ENV_PROXY=1 node <program>/projects/selfhost/tools/try/up.ts [signin] [deploy] [claim]
// signin: the provider. deploy: githost. claim: its administrator, `operator`, once per instance.
// With none named, signin and deploy. TRY=run is another instance, run.githost.ai, its own folder.
// VARS='{"NAME":"value"}' adds settings (never a secret) to what the instance has, kept for later deploys.
// Every credential stays in the instance's folder (mode 600), and none is printed.
import { execFileSync, spawn } from "node:child_process";
import { generateKeyPairSync, randomBytes } from "node:crypto";
import { cpSync, existsSync, mkdirSync, openSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

/** Each instance and the first of its rate limiters' ids, which are the account's. githost.ai's are 3001 on. */
const NAMES: Record<string, number> = { try: 3101, run: 3201 };
const name = process.env.TRY ?? "try", namespace = NAMES[name];
if (namespace === undefined) throw new Error(`TRY is one of ${Object.keys(NAMES).join(", ")}`);
const host = `${name}.githost.ai`, base = `https://${host}`;
/** try's folder is everyone's; run's is open only to whoever deploys it, since its administrator can spend the Claude token set there. */
const folder = join(homedir(), name === "run" ? ".config/githost-prod/run" : `.config/githost/${name}`), at = (f: string) => join(folder, f);
const steps = process.argv.slice(2).length > 0 ? process.argv.slice(2) : ["signin", "deploy"];
const save = (f: string, text: string) => writeFileSync(at(f), text, { mode: 0o600 });
const value = (f: string, k: string) => new RegExp(`^${k}=(.*)$`, "m").exec(existsSync(at(f)) ? readFileSync(at(f), "utf8") : "")?.[1];
process.umask(0o077);

mkdirSync(folder, { recursive: true, mode: 0o700 });
// The provider's values, made once and kept.
if (!existsSync(at("signin.json"))) {
  const { privateKey } = generateKeyPairSync("ec", { namedCurve: "P-256" });
  save("signin.json", JSON.stringify({ CLIENT_SECRET: randomBytes(32).toString("hex"), PASSPHRASE: randomBytes(18).toString("base64url"), SIGNING_JWK: JSON.stringify(privateKey.export({ format: "jwk" })) }));
}
const signin = JSON.parse(readFileSync(at("signin.json"), "utf8")) as { CLIENT_SECRET: string; PASSPHRASE: string };
save("githost-auth.prod.env", `OIDC_CLIENT_ID=githost\nOIDC_CLIENT_SECRET=${signin.CLIENT_SECRET}\n`);
const vars: Record<string, string> = { ...(existsSync(at("vars.json")) ? JSON.parse(readFileSync(at("vars.json"), "utf8")) : {}), ...JSON.parse(process.env.VARS ?? "{}") };
save("vars.json", JSON.stringify(vars));
save("githost.config.jsonc", `${JSON.stringify({ vars, signin: { oidc: { issuer: `https://signin.${host}`, name: "the trial's sign-in" } } }, null, 2)}\n`);

/** Run it with everything it prints in `log`; what it printed about a claim never reaches here. */
async function run(what: string, args: string[], cwd: string, env: Record<string, string>): Promise<void> {
  const log = at(`${what}.out`), fd = openSync(log, "w", 0o600);
  const code = await new Promise((r) => spawn(args[0]!, args.slice(1), { cwd, stdio: ["ignore", fd, fd], env: { ...process.env, CLOUDFLARE_AUTH_PROFILE: "githost", ...env } }).on("close", r));
  const lines = readFileSync(log, "utf8").split("\n").filter((l) => l.trim() !== "" && !/claim|code=|token|secret/i.test(l));
  console.log(lines.slice(code === 0 ? -6 : -40).join("\n"));
  if (code !== 0) throw new Error(`${what} failed (${String(code)}); all of it is in ${log.replace(homedir(), "~")}`);
}

const checkout = execFileSync("git", ["rev-parse", "--show-toplevel"], { encoding: "utf8" }).trim();
const sha = execFileSync("git", ["rev-parse", "--short=9", "HEAD"], { encoding: "utf8" }).trim();

if (steps.includes("signin")) {
  // cf's config is found through the checkout's own packages, so it's built from inside it.
  const dir = join(checkout, ".cloudflare", `${name}-signin`);
  rmSync(dir, { recursive: true, force: true });
  cpSync(join(import.meta.dirname, "signin"), dir, { recursive: true });
  // cf builds a Worker with the dev server its package.json names: the checkout's own wrangler.
  const { devDependencies = {}, dependencies = {} } = JSON.parse(readFileSync(join(checkout, "apps/hooks/package.json"), "utf8")) as { devDependencies?: object; dependencies?: object };
  writeFileSync(join(dir, "package.json"), JSON.stringify({ name: `${name}-signin`, private: true, type: "module", dependencies, devDependencies }));
  symlinkSync(join(checkout, "apps/hooks/node_modules"), join(dir, "node_modules"));
  if (existsSync(join(checkout, "apps/hooks/wrangler.config.ts"))) cpSync(join(checkout, "apps/hooks/wrangler.config.ts"), join(dir, "wrangler.config.ts"));
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
  if (accountId === undefined) throw new Error("CLOUDFLARE_ACCOUNT_ID names the account");
  await run("signin", [join(checkout, "node_modules/.bin/cf"), "deploy", "--mode", "production", "--secrets-file", at("signin.json")], dir, { TRY_NAME: name, TRY_HOST: host });
}
if (steps.includes("deploy")) {
  await run("deploy", ["pnpm", "selfhost", "--host", host, "--prefix", name, "--env", "prod", "--acceptance", "--namespace", String(namespace), "--config", at("githost.config.jsonc"), "--secrets-dir", folder], checkout, {});
  save("version", `${sha}\n`);
  console.log(`${base} runs ${sha}`);
}
if (steps.includes("claim")) {
  const jar = new Map<string, string>();
  const go = async (method: string, to: string, form?: Record<string, string>): Promise<string> => {
    const url = new URL(to, base), own = url.origin === base;
    const r = await fetch(url, { method, redirect: "manual", body: form === undefined ? null : new URLSearchParams(form), headers: { ...(own && jar.size > 0 ? { cookie: [...jar].map(([k, v]) => `${k}=${v}`).join("; ") } : {}), ...(form !== undefined ? { origin: url.origin } : {}) } });
    if (own) for (const c of r.headers.getSetCookie()) { const [k = "", ...v] = (c.split(";")[0] ?? "").split("="); jar.set(k, v.join("=")); }
    const next = r.headers.get("location");
    if (next === null) throw new Error(`${method} ${url.origin}${url.pathname}: ${r.status} ${(await r.text()).slice(0, 300)}`);
    return next;
  };
  const admin = "operator", code = value("githost-system.prod.env", "ADMIN_CLAIM") ?? "";
  const provider = new URL(await go("POST", "/signin/oidc", { intent: "claim", code }));
  const callback = await go("POST", `${provider.origin}${provider.pathname}`, { ...Object.fromEntries(provider.searchParams), login: admin, passphrase: signin.PASSPHRASE });
  await go("GET", callback);
  await go("POST", "/signin/join", { login: admin });
  const claimed = await go("POST", "/signin/claim", {});
  if (!claimed.includes("claimed=1")) throw new Error(`the claim went to ${new URL(claimed, base).pathname}`);
  const session = [...jar].find(([k]) => k.endsWith("githost_session"))?.[1];
  if (session === undefined) throw new Error(`no session among ${[...jar.keys()].join(", ")}`);
  const r = await fetch(`https://api.${host}/api/v3/admin/users/${admin}/authorizations`, { method: "POST", headers: { authorization: `Bearer ${session}`, "content-type": "application/json" }, body: JSON.stringify({ scopes: ["repo"], note: "the trial's operator" }) });
  if (r.status !== 201) throw new Error(`the operator's token: ${r.status} ${(await r.text()).slice(0, 300)}`);
  save("operator.env", `OPERATOR_TOKEN=${((await r.json()) as { token: string }).token}\nOPERATOR_SESSION=${session}\n`);
  const me = (await (await fetch(`https://api.${host}/api/v3/users/${admin}`, { headers: { authorization: `Bearer ${session}` } })).json()) as { id: number };
  console.log(`${admin} (account id ${me.id}) administers ${base}; the token is in operator.env`);
}

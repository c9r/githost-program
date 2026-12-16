// Save a real key on a githost repository, and give one agent its use, without the key's value ever being printed,
// written or passed on a command line (keys-door, 2026-12-16; keys-lead's constraints).
//
//   node save-key.ts --api <https://api.host> --repo <owner/name> --name <NAME> (--agent <login> | --workflows)
//     --hosts <h1,h2> --how <bearer,basic> --owner-env <file>:<VAR> <source>
//
// <source> is where the value comes from, read in this process only:
//   --from-env <file>:<VAR>   a line VAR=value in a mode-600 file (try.githost.ai's get.ts writes one)
//   --from-cf-token           a test-named Cloudflare account token, made here by spawning
//                             `cf accounts tokens create` (needs CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_AUTH_PROFILE and
//                             CF_PERMISSION_GROUP in the environment, and CF_BIN for cf's path): one read permission, a day's expiry
//
// --hosts and --how say where it may go (any call): each host, with an authorization header in each form named.
// --owner-env names the file and variable holding the token the save is made with: a person's own, made while signed
// in, with secrets:write on the repository (keys-store's rule). Every answer is
// printed as its status and, at most, its body with both values replaced, so a service echoing either shows nothing.
//
// The route is keys-store's, shaped like GitHub's Actions secrets: PUT /api/repos/{owner}/{repo}/keys/{name}, then the
// agent's use. `saveBody` and `usePath` are where its exact shape goes.
import { spawnSync } from "node:child_process";
import { readFileSync, statSync } from "node:fs";


function arg(name: string): string | undefined {
  const at = process.argv.indexOf(name);
  return at === -1 ? undefined : process.argv[at + 1];
}
function need(name: string): string {
  const v = arg(name);
  if (v === undefined || v === "") throw new Error(`save-key: ${name} is required`);
  return v;
}

/** VAR's value in a private env file; the file must be readable by its owner alone. */
function fromEnvFile(file: string, name: string): string {
  if ((statSync(file).mode & 0o077) !== 0) throw new Error(`save-key: ${file} is readable by others`);
  const line = readFileSync(file, "utf8")
    .split("\n")
    .find((l) => l.startsWith(name + "="));
  const value = line?.slice(name.length + 1).trim();
  if (value === undefined || value === "") throw new Error(`save-key: no ${name} in ${file}`);
  return value;
}

/** A test-named Cloudflare token, one read permission on one account, for a day. Its id is printed; its value never. */
function fromCloudflare(): { value: string; id: string } {
  const account = process.env.CLOUDFLARE_ACCOUNT_ID ?? "";
  const group = process.env.CF_PERMISSION_GROUP ?? "";
  if (account === "" || group === "")
    throw new Error("save-key: CLOUDFLARE_ACCOUNT_ID and CF_PERMISSION_GROUP are required");
  const body = {
    name: "githost-keys-door-test",
    policies: [
      {
        effect: "allow",
        resources: { [`com.cloudflare.api.account.${account}`]: "*" },
        permission_groups: [{ id: group }],
      },
    ],
    expires_on: new Date(Date.now() + 24 * 3600_000).toISOString().replace(/\.\d+Z$/, "Z"),
  };
  // cf comes from a githost checkout (CF_BIN, e.g. githost/node_modules/.bin/cf); it prints the API's result object.
  const r = spawnSync(process.env.CF_BIN ?? "cf", ["accounts", "tokens", "create", "--body", JSON.stringify(body), "--profile", process.env.CLOUDFLARE_AUTH_PROFILE ?? "githost"], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
  let parsed: unknown;
  try {
    parsed = JSON.parse(r.stdout);
  } catch {
    // Its output isn't shown: it may hold the value.
    throw new Error(`save-key: cf exited ${String(r.status)} without JSON`);
  }
  const result: unknown = Reflect.get(Object(parsed), "result") ?? parsed;
  const value: unknown = Reflect.get(Object(result), "value");
  const id: unknown = Reflect.get(Object(result), "id");
  if (typeof value !== "string" || value === "" || typeof id !== "string")
    throw new Error(`save-key: cf exited ${String(r.status)} with no token in its answer`);
  return { value, id };
}

/** What the save sends: the value, and where it may go (keys-store's KeyPlace shape; no calls: any call). */
function saveBody(value: string): unknown {
  return {
    value,
    where: {
      hosts: need("--hosts").split(","),
      headers: need("--how")
        .split(",")
        .map((how) => ({ header: "authorization", how })),
      calls: null, // any call; the route wants it said
    },
    about: "Test key (keys-door): delete after the test",
    ...(process.argv.includes("--workflows") ? { workflows: true } : {}),
  };
}
const usePath = (repo: string, name: string, agent: string): string =>
  `/api/repos/${repo}/keys/${encodeURIComponent(name)}/agents/${encodeURIComponent(agent)}`;

/** A call to githost.ai, said as its status and a body with every secret replaced. */
async function call(
  method: string,
  path: string,
  token: string,
  hidden: readonly string[],
  body?: unknown,
): Promise<boolean> {
  const r = await fetch(need("--api") + path, {
    method,
    headers: {
      authorization: "Bearer " + token,
      accept: "application/json",
      ...(body === undefined ? {} : { "content-type": "application/json" }),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  let text = (await r.text()).slice(0, 600);
  for (const h of hidden) text = text.replaceAll(h, "[hidden]");
  console.log(`${method} ${path}: ${String(r.status)} ${text.replace(/\s+/g, " ")}`);
  return r.ok;
}

const repo = need("--repo");
const name = need("--name");
// --workflows gives the key to the repository's workflows in the save itself; --agent is then optional.
const agent = arg("--agent");
const ownerAt = need("--owner-env").lastIndexOf(":");
const owner = fromEnvFile(need("--owner-env").slice(0, ownerAt), need("--owner-env").slice(ownerAt + 1));
const fromEnv = arg("--from-env");
const made = fromEnv !== undefined
  ? (() => {
      const at = fromEnv.lastIndexOf(":");
      return { value: fromEnvFile(fromEnv.slice(0, at), fromEnv.slice(at + 1)), id: undefined };
    })()
  : process.argv.includes("--from-cf-token")
    ? fromCloudflare()
    : (() => {
        throw new Error("save-key: --from-env <file>:<VAR> or --from-cf-token");
      })();
if (made.id !== undefined) console.log(`Cloudflare token made: id ${made.id} (delete it after the test)`);
const hidden = [made.value, owner];
const saved = await call("PUT", `/api/repos/${repo}/keys/${encodeURIComponent(name)}`, owner, hidden, saveBody(made.value));
const given =
  saved && (agent === undefined || (await call("PUT", usePath(repo, name, agent), owner, hidden, { until: null })));
if (!given && made.id !== undefined) {
  // Its value is gone with this process, so the token is no use to anyone: delete it.
  const d = spawnSync(process.env.CF_BIN ?? "cf", ["accounts", "tokens", "delete", made.id, "--force", "--profile", process.env.CLOUDFLARE_AUTH_PROFILE ?? "githost"], { stdio: "ignore" });
  console.log(`Cloudflare token ${made.id}: deleted after the failed save (cf exited ${String(d.status)})`);
}
process.exit(given ? 0 : 1);

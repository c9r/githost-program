// An agent and a private repository of your own on the program's githost, in one command:
//   NODE_USE_ENV_PROXY=1 node projects/selfhost/tools/try/get.ts <name>
// Writes $TMPDIR/githost-<instance>-<name>.{env,gitconfig}, mode 600, and prints how to use them; never the token.
// Run it again with another name for another. TRY=<instance> picks the instance (default try).
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";

const name = process.argv[2] ?? "", on = process.env.TRY ?? "try", host = `${on}.githost.ai`;
if (!/^[a-z][a-z0-9-]{1,38}$/.test(name)) throw new Error("get.ts <name>: lowercase letters, digits and dashes");
const file = join(tmpdir(), `githost-${on}-${name}`);
if (existsSync(`${file}.env`)) throw new Error(`${file}.env is there already: use it, or take another name`);
const env = join(homedir(), ".config/githost", on, "githost-system.prod.env");
const acceptance = /^ACCEPTANCE_TOKEN=(.+)$/m.exec(readFileSync(env, "utf8"))?.[1]?.trim();
if (acceptance === undefined) throw new Error(`${on} has no acceptance interface`);
const post = async (path: string, body: object): Promise<string> => {
  const r = await fetch(`https://api.${host}${path}`, { method: "POST", headers: { authorization: `Bearer ${acceptance}`, "content-type": "application/json" }, body: JSON.stringify(body) });
  const text = await r.text();
  if (!r.ok) throw new Error(`POST ${path}: ${r.status} ${text.slice(0, 200)}`);
  return text;
};
const { token } = JSON.parse(await post("/acceptance/agents", { name })) as { token: string };
writeFileSync(`${file}.env`, `GITHOST_URL=https://${host}\nGITHOST_API=https://api.${host}/api/v3\nGITHOST_REPO=acceptance/${name}\nGITHOST_TOKEN=${token}\n`, { mode: 0o600 });
writeFileSync(`${file}.gitconfig`, `[http "https://${host}/"]\n\textraHeader = Authorization: Basic ${Buffer.from(`acceptance-agents/${name}:${token}`).toString("base64")}\n`, { mode: 0o600 });
await post("/acceptance/repos", { name, admins: [name], writers: [], readers: [] });
console.log(`agent acceptance-agents/${name}, an administrator of the empty private repository acceptance/${name}
  git:  git -c include.path=${file}.gitconfig clone https://${host}/acceptance/${name}.git
  API:  (set -a; . ${file}.env; curl -H @<(echo "authorization: Bearer $GITHOST_TOKEN") $GITHOST_API/repos/$GITHOST_REPO)
Nothing private goes there, and it's wiped without much warning: projects/selfhost/notebooks/second-githost.md.`);

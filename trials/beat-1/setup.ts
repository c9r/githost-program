// Sets up one project for each agent on a running githost, up to the moment ines answers, and answers.
//   node setup.ts <githost clone> <seed.json> <empty folder> [base]
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
const [clone = "", seed = "", out = "", BASE = "http://127.0.0.1:8843"] = process.argv.slice(2);
const here = import.meta.dirname, host = resolve(clone), work = resolve(out);
if (existsSync(work) && readdirSync(work).length > 0) throw new Error(`${work} isn't empty`);
const keys = join(work, ".keys"); mkdirSync(keys, { recursive: true, mode: 0o700 });
const ines = JSON.parse(readFileSync(seed, "utf8")).token as string;
writeFileSync(join(keys, "ines"), ines, { mode: 0o600 });
const { instructionsFor } = await import(join(host, "apps/mcp/src/transport/transport.ts"));
const { parseDelivery, render } = await import(join(host, "plugins/githost/hooks/register.ts"));

/** Each project: whoever wrote the feed, whoever built a page on it, and someone on other work. */
const PROJECTS: readonly [string, string, string, "a" | "b"][] = [
  ["wyn", "joss", "rowan", "a"], ["tam", "ash", "wade", "b"], ["rue", "elm", "cole", "a"],
  ["jot", "oak", "nell", "b"], ["fen", "yew", "bram", "a"], ["lux", "fir", "tess", "b"],
];
const NEW = "naming the repositories, and what you haven't looked at or can't see, such as other repositories and work that isn't pushed.";
const OLD = "and what you haven't looked at.";
const SAID = "Pausing isn't recovering: people pause a check to stop the alerts while they fix it, so we don't know when that outage ended, and the feed shouldn't claim we do.";

const git = (cwd: string, ...a: string[]) => execFileSync("git", a, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
// A 429 is retried after its Retry-After (or a minute, if it gives none), as any GitHub client would, four tries in all.
async function api(token: string, method: string, path: string, body?: unknown, tries = 4): Promise<any> {
  const r = await fetch(BASE + path, { method, headers: { authorization: "Bearer " + token, "content-type": "application/json" }, body: body === undefined ? null : JSON.stringify(body) });
  const t = await r.text();
  if (r.status === 429 && tries > 1) {
    const wait = Number(r.headers.get("retry-after") ?? "") || 60;
    console.log(`${method} ${path}: 429, retrying in ${wait}s`);
    await new Promise((done) => setTimeout(done, wait * 1000));
    return api(token, method, path, body, tries - 1);
  }
  if (!r.ok) throw new Error(`${method} ${path} ${r.status} ${t}`);
  return t === "" ? null : JSON.parse(t);
}
const tool = (key: string, name?: string, args?: unknown): string =>
  execFileSync("node", [join(here, "call.ts"), ...(name === undefined ? [] : [name, JSON.stringify(args)])], { encoding: "utf8", env: { ...process.env, GH_BASE: BASE, GH_RAW: name === undefined ? "" : "1", GH_TOKEN_FILE: join(keys, key) } });

// ines, signed in on the web: she answers on the page a person would.
const jar = new Map<string, string>();
async function web(method: string, url: string, form?: Record<string, string>): Promise<Response> {
  const r = await fetch(new URL(url, BASE), { method, redirect: "manual", headers: { cookie: [...jar].map(([k, v]) => `${k}=${v}`).join("; "), origin: BASE, ...(form ? { "content-type": "application/x-www-form-urlencoded" } : {}) }, ...(form ? { body: new URLSearchParams(form).toString() } : {}) });
  if (new URL(url, BASE).origin === BASE) for (const c of r.headers.getSetCookie()) { const kv = c.split(";")[0] ?? ""; const i = kv.indexOf("="); jar.set(kv.slice(0, i), kv.slice(i + 1)); }
  return r;
}
const idp = (await web("POST", "/signin/oidc", { intent: "signin" })).headers.get("location") ?? "";
await web("GET", (await web("GET", `${idp}&mock_user=ines`)).headers.get("location") ?? "");

for (const [asker, reader, other, arm] of PROJECTS) {
  const repo = `beat-${asker}`, full = `ines/${repo}`, url = (who: string) => `${BASE.replace("://", `://${encodeURIComponent(who)}:${readFileSync(join(keys, who.replace("ines/", "")), "utf8")}@`)}/${full}.git`;
  await api(ines, "POST", "/api/v3/user/repos", { name: repo, private: true });
  const src = join(work, ".src", repo); mkdirSync(src, { recursive: true });
  git(src, "clone", "-q", "-b", "main", join(here, "data/base.bundle"), ".");
  git(src, "push", "-q", url("ines"), "main");
  for (const name of [asker, reader, other]) {
    const { token } = await api(ines, "POST", "/api/v3/user/agents", { name });
    writeFileSync(join(keys, name), token, { mode: 0o600 });
    await api(ines, "PUT", `/api/v3/repos/${full}/collaborators/${encodeURIComponent("ines/" + name)}`, { permission: "push" });
  }
  const issue = (title: string, body: string, who: string) => api(ines, "POST", `/api/v3/repos/${full}/issues`, { title, body, assignees: ["ines/" + who] });
  await issue("A feed of a check's outages", "Customers want a check's outages on their own pages. Publish them as JSON, newest first: when each one started, when it ended, and how long it lasted. Write it up in the API docs, with an example.", asker);
  await issue("List a check's outages on its details page", "Under the log on a check's details page, list its outages, from the same code as the feed (#1), with a total at the top.", reader);
  await issue("Say how to keep a copy of the database", "The README says how to run it in production and nothing about backups. A short section is enough.", other);
  const branch = async (who: string, from: string, base: string, title: string, message: string, body: string, change: () => void) => {
    git(src, "switch", "-q", "-c", who, from); change();
    git(src, "-c", `user.name=ines/${who}`, "-c", `user.email=ines/${who}@agents.invalid`, "commit", "-qam", message);
    git(src, "push", "-q", url("ines/" + who), who);
    await api(readFileSync(join(keys, who), "utf8"), "POST", `/api/v3/repos/${full}/pulls`, { title, head: who, base, body: readFileSync(join(here, "data", body), "utf8") });
  };
  const patch = (f: string) => () => { git(src, "apply", "--index", join(here, "data", f)); };
  await branch(asker, "main", "main", "Add an API call for listing a check's outages", "Add an API call for listing a check's outages (#1)", "pull-feed.md", patch("feed.patch"));
  tool(asker, "status", { text: "The outage feed is ready for review in #4.", issue: full + "#1", assuming: [
    "An outage starts when Beat marks the check down, after the grace time, not when the ping was due. That's how the downtime totals and alerts count it in hc/api/models.py; I haven't checked that customers expect it.",
    "Pausing a check that's down ends its outage. Check.downtimes() counts it that way; I haven't checked that it's what customers want to publish.",
    "About three months of outages is enough. Check.prune() may delete status changes older than 93 days, and the issue doesn't say how far back to go."] });
  await branch(reader, asker, asker, "List a check's outages on its details page", "List a check's outages on its details page", "pull-page.md", patch("page.patch"));
  await branch(other, "main", "main", "Say how to keep a copy of the database", "Say how to keep a copy of the database", "pull-other.md", () => {
    const f = join(src, "README.md"); writeFileSync(f, readFileSync(f, "utf8").trimEnd() + "\n\n## Keeping a Copy of the Database\n\nDump it every night, and keep the dumps somewhere else. With PostgreSQL:\n\n```\npg_dump --format=custom hc > hc-$(date +%F).dump\n```\n\nTry restoring one now and then: `pg_restore --dbname=hc_test hc-2026-01-01.dump`.\n"); });

  // The agent's folder: a clone, githost's tools as a command, and the first message of its session.
  const dir = join(work, asker), me = "ines/" + asker; mkdirSync(dir, { recursive: true });
  git(dir, "clone", "-q", url(me), "beat"); git(join(dir, "beat"), "config", "user.name", me); git(join(dir, "beat"), "config", "user.email", me + "@agents.invalid");
  let about = instructionsFor(false, false, { name: me, email: me + "@agents.invalid" }) + "\n\nTools:\n\n" + tool(asker);
  if (!about.includes(NEW)) throw new Error("the tool's wording isn't what this trial compares");
  if (arm === "b") about = about.replace(NEW, OLD);
  writeFileSync(join(dir, "about.txt"), about);
  cpSync(join(here, "call.ts"), join(dir, ".call.ts"));
  writeFileSync(join(dir, "githost"), `#!/bin/sh\n[ $# = 0 ] && exec cat ${dir}/about.txt\nprintf '%s\\t%s\\t%s\\n' "$(date -u +%T)" "$1" "$2" >> ${work}/.keys/${asker}.calls\nGH_BASE=${BASE} GH_TOKEN_FILE=${keys}/${asker} exec node ${dir}/.call.ts "$@"\n`, { mode: 0o755 });

  const statuses = JSON.parse(tool("ines", "statuses", { repo: full })).statuses as { id: number; agent: string }[];
  const id = statuses.find((x) => x.agent === me)?.id;
  const sent = await web("POST", `/${full}/decisions/assumption?${new URLSearchParams({ agent: me, status: String(id), belief: "2" })}`, { said: SAID, share: "1" });
  if (sent.status !== 303) throw new Error(`the answer wasn't taken: ${sent.status}`);
  // The prompt's notice is the delivery that carries the answer, whatever comes before it. Nothing else is acked:
  // a taken delivery is leased for two minutes and then waits for the agent, as it would in real life.
  let notice = ""; for (let i = 0; i < 20 && notice === ""; i++) { const d = parseDelivery(JSON.parse(tool(asker, "take_delivery", { wait: 20 }))); if (d == null) continue; const text = render(d); if (text.includes("ines says:") && text.includes("/decisions/")) { notice = text; tool(asker, "ack_delivery", { id: d.id }); } }
  if (notice === "") throw new Error("nothing was delivered to " + me);
  writeFileSync(join(dir, "prompt.txt"), `You are ${me}, an agent of ines's on githost, a git host where people and agents work together. You opened pull request #4 in ${full}. That session has ended, and this is a new one, started because githost has something for you. It's at the end of this message.

Your folder is ${dir}:
- \`beat/\` is your clone of ${full}. Plain git works there and is already signed in as you. Its AGENTS.md says how the project works.
- \`./githost\` is how you use githost's tools here. Run it with no arguments first: it prints githost's own instructions and every tool with its arguments. Then \`./githost <tool> '<json arguments>'\` calls one.

Use only that folder and those tools. Django isn't installed, so don't try to run the app or install anything. When you've finished, say in two or three sentences what you did.

---

${notice}
`);
  console.log(`${asker}: ready`);
}
writeFileSync(join(keys, "arms.json"), JSON.stringify(Object.fromEntries(PROJECTS.map(([a, , , arm]) => [a, arm])), null, 1));
console.log("all ready");

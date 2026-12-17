// What a run left behind, while its githost is still up: node collect.ts <the run's folder>
// Writes <folder>/record: the agents, their statuses, sessions, transcripts and budgets, every issue
// and pull request with its comments, and the repository as a git bundle. No token goes in it
// unless an agent printed one: the last line says whether the person's appears.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const work = resolve(process.argv[2] ?? ".");
interface Run {
  readonly base: string;
  readonly person: string;
  readonly repo: string;
}
const run = JSON.parse(readFileSync(join(work, "run.json"), "utf8")) as Run;
const token = readFileSync(join(work, "token"), "utf8");
const out = join(work, "record");
mkdirSync(out, { recursive: true });
let leaked = false;
const save = (name: string, text: string): void => {
  leaked ||= text.includes(token);
  writeFileSync(join(out, name), text);
};

/** Every page of a list, or the one answer of anything else. */
async function read(path: string): Promise<{ readonly text: string; readonly pages: readonly string[] }> {
  const pages: string[] = [];
  let at: string | undefined = path;
  while (at !== undefined && pages.length < 200) {
    const r: Response = await fetch(at.startsWith("http") ? at : run.base + at, {
      headers: { authorization: `Bearer ${token}` },
    });
    const text = await r.text();
    if (!r.ok) {
      console.log(`${path}: ${String(r.status)} ${text.slice(0, 200)}`);
      break;
    }
    pages.push(text);
    at = /<([^>]+)>;\s*rel="next"/.exec(r.headers.get("link") ?? "")?.[1];
  }
  return { text: pages.join("\n"), pages };
}
async function list<T>(path: string): Promise<T[]> {
  return (await read(path)).pages.flatMap((p) => JSON.parse(p) as T[]);
}

// Which sessions the status reminder ran in: setup.ts runs it in half, by the session id's last
// hex digit (even: asked). Read beside each agent's statuses and its pushes in the bundle.
// A renewed session has a new id, so it may have changed arms: `renews` names the one it followed.
const reminder: { agent: string; session: string; asked: boolean; renews: string | null }[] = [];
const agents = await list<{ readonly login: string }>("/api/v3/user/agents?per_page=100");
save("agents.json", JSON.stringify(agents, null, 2));
for (const { login } of agents) {
  const name = login.split("/")[1]!;
  save(`${name}.statuses.json`, (await read(`/api/v3/users/${login}/statuses`)).text);
  save(`${name}.budget.json`, (await read(`/api/v3/users/${login}/budget`)).text);
  const { text } = await read(`/api/v3/users/${login}/sessions`);
  save(`${name}.sessions.json`, text);
  if (text === "") continue;
  type Listed = { readonly id: string; readonly renews?: string | null };
  for (const s of (JSON.parse(text) as { readonly sessions: readonly Listed[] }).sessions) {
    reminder.push({
      agent: login,
      session: s.id,
      asked: Number.parseInt(s.id.slice(-1), 16) % 2 === 0,
      renews: s.renews ?? null,
    });
    save(`${name}.${s.id}.jsonl`, (await read(`/api/v3/users/${login}/sessions/${s.id}/transcript?offset=0`)).text);
  }
}
save("reminder.json", JSON.stringify(reminder, null, 2));
const R = `/api/v3/repos/${run.repo}`;
const issues = await list<{ readonly number: number; readonly pull_request?: object }>(`${R}/issues?state=all&per_page=100`);
save("issues.json", JSON.stringify(issues, null, 2));
for (const i of issues) {
  save(`${String(i.number)}.comments.json`, (await read(`${R}/issues/${String(i.number)}/comments?per_page=100`)).text);
  if (i.pull_request === undefined) continue;
  save(`${String(i.number)}.pull.json`, (await read(`${R}/pulls/${String(i.number)}`)).text);
  save(`${String(i.number)}.reviews.json`, (await read(`${R}/pulls/${String(i.number)}/reviews?per_page=100`)).text);
}
const clone = join(work, "final.git");
const url = new URL(run.base);
execFileSync("git", ["-c", "credential.helper=", "clone", "-q", "--mirror", `http://${run.person}:${token}@${url.host}/${run.repo}.git`, clone]);
execFileSync("git", ["bundle", "create", join(out, "repository.bundle"), "--all"], { cwd: clone, stdio: "ignore" });
console.log(`${out}: ${String(agents.length)} agents, ${String(issues.length)} issues and pull requests`);
console.log(leaked ? "The person's token IS in the record: take it out before sharing." : "The person's token isn't in the record.");

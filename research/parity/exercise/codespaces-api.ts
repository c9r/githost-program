// GitHub's Codespaces REST and `gh codespace` over agents' machines (main 4829581567 or later), on a
// running githost. A codespace is an agent's container, which only an agent that has run in githost's own
// container has. ines plays a runner of her own computer, as remote-control-walk.ts does, and starts an agent
// on it: that agent has no codespace. So this uses what a server with no containers can answer: the lists,
// one codespace's read, start and stop by name, the machine types, who may read them, and gh's list and view.
// Tokens for ines and rhea come first (agent-kit.ts); gh through $TMPDIR/use/gh.sh. `NAME=` names the run.
import { execFileSync } from "node:child_process";
import { B, check, done, part, rest, say, short, tool } from "./agent-kit.ts";

const N = process.env.NAME ?? `pf-cs-${Math.floor(Date.now() / 1000) % 100000}`;
const R = `ines/${N}`, A = `ines/${N}-agent`;
const gh = (...args: string[]) => {
  try {
    const out = execFileSync("bash", ["-c", `export GITHUB_API_URL=${B}/api/v3 GITHUB_SERVER_URL=${B}; . $TMPDIR/use/gh.sh ines "$@"`, "gh", "gh", ...args], { encoding: "utf8", timeout: 60_000, stdio: ["ignore", "pipe", "pipe"] });
    return { ok: true, out };
  } catch (e: any) {
    return { ok: false, out: `${e.stdout ?? ""}${e.stderr ?? ""}` };
  }
};
let runnerToken = "", runner = "", name = "";

await part("setup: a repository, an agent, and a runner of ines's own computer", async () => {
  check("made the repository", (await rest("ines", "POST", "/api/v3/user/repos", { name: N, private: true, auto_init: true })).status === 201);
  const a = await rest("ines", "POST", "/api/v3/user/agents", { name: `${N}-agent`, grant: { permissions: { contents: "write", issues: "write" }, repositories: [R] } });
  check("made the agent", a.status === 201, a.status);
  await rest("ines", "PUT", `/api/v3/repos/${R}/collaborators/${A}`, { permission: "push" });
  const reg = await rest("ines", "POST", "/api/v3/user/runners", { name: N, capacity: 1 });
  runnerToken = String(reg.json.token?.token ?? reg.json.token);
  runner = String(reg.json.runner?.id ?? reg.json.id);
  check("registered a runner", reg.status === 201, reg.status);
  const run = (path: string, body: unknown) => fetch(`${B}/api/runner${path}`, { method: "POST", headers: { authorization: `Bearer ${runnerToken}`, "content-type": "application/json" }, body: JSON.stringify(body) }).then(async (r) => ({ status: r.status, json: await r.json().catch(() => null) }));
  await run("/report", { sessions: [], folders: [], disk_free: 100_000_000_000, budgets: true });
  const s = await tool("ines", "start_agent", { agent: A, runner, goal: { text: "Wait" } }, 200);
  check("started the agent on it", !s.error, short(s.text, 200));
  const job = (await run("/jobs/take", { wait: 8 })).json?.job;
  if (job) {
    await run(`/jobs/${job.id}/ack`, { ok: true, native_id: "cs-1" });
    await run("/report", { sessions: [{ session: job.session, agent: A, state: "asleep", native_id: "cs-1" }], folders: [], disk_free: 100_000_000_000, budgets: true });
  }
  check("its runner took the start", job?.kind === "start", job?.kind);
  // An agent's codespace name, as the docs give it: <owner>-<agent name>-<agent id in base36>.
  const id = Number((await rest("ines", "GET", `/api/v3/users/${A}`)).json?.id);
  name = `ines-${N}-agent-${id.toString(36)}`.toLowerCase();
  say("  its codespace would be named", name);
});

await part("REST", async () => {
  const mine = await rest("ines", "GET", "/api/v3/user/codespaces");
  const listed = (mine.json?.codespaces ?? []).map((c: any) => c.name);
  check("GET /user/codespaces answers GitHub's shape", mine.status === 200 && typeof mine.json?.total_count === "number" && Array.isArray(mine.json?.codespaces), short(mine.json, 300));
  check("an agent on ines's own computer has no codespace in it", !listed.includes(name), listed);
  const repo = await rest("ines", "GET", `/api/v3/repos/${R}/codespaces`);
  check("GET /repos/:o/:r/codespaces answers the same shape", repo.status === 200 && Array.isArray(repo.json?.codespaces), short(repo.json, 200));
  const rid = (await rest("ines", "GET", `/api/v3/repos/${R}`)).json?.id;
  const byId = await rest("ines", "GET", `/api/v3/user/codespaces?repository_id=${rid}`);
  check("?repository_id= is taken", byId.status === 200, byId.status);
  const bad = await rest("ines", "GET", "/api/v3/user/codespaces?repository_id=nope");
  check("a repository_id that isn't one is refused (422)", bad.status === 422, short(bad.json, 200));
  const one = await rest("ines", "GET", `/api/v3/user/codespaces/${name}`);
  check("its name reads as no codespace (404)", one.status === 404, short(one.json, 200));
  const wrong = await rest("ines", "GET", `/api/v3/user/codespaces/ines-someone-else-${name.split("-").pop()}`);
  check("a name whose words don't match its id is 404", wrong.status === 404, wrong.status);
  for (const op of ["start", "stop"]) {
    const r = await rest("ines", "POST", `/api/v3/user/codespaces/${name}/${op}`);
    check(`POST …/${op} on it says why it can't`, r.status === 404 || r.status === 409, { status: r.status, body: short(r.json, 200) });
  }
  const m = await rest("ines", "GET", `/api/v3/repos/${R}/codespaces/machines`);
  const names = (m.json?.machines ?? []).map((x: any) => x.name);
  check("the repository's machine types are standard-1 to standard-4", m.status === 200 && JSON.stringify(names) === JSON.stringify(["standard-1", "standard-2", "standard-3", "standard-4"]), { status: m.status, names, first: short(m.json?.machines?.[0], 200) });
  const rm = await rest("rhea", "GET", `/api/v3/repos/${R}/codespaces/machines`);
  check("rhea, who can't read the repository, gets 404 for its machine types", rm.status === 404, rm.status);
  const rl = await rest("rhea", "GET", "/api/v3/user/codespaces");
  check("rhea's own list doesn't hold ines's agents", rl.status === 200 && !JSON.stringify(rl.json).includes(N), short(rl.json, 200));
});

await part("gh codespace", async () => {
  const l = gh("codespace", "list");
  check("gh codespace list runs", l.ok, short(l.out, 300));
  const j = gh("codespace", "list", "--json", "name,state");
  check("gh codespace list --json gives a list", j.ok && /^\s*\[/.test(j.out), short(j.out, 300));
  const v = gh("codespace", "view", "-c", name);
  check("gh codespace view -c <a name with no machine> fails, saying so", !v.ok, short(v.out, 300));
  const s = gh("codespace", "stop", "-c", name);
  check("gh codespace stop -c <it> fails, saying so", !s.ok, short(s.out, 300));
  const a = gh("api", "-X", "POST", `user/codespaces/${name}/start`);
  check("gh api …/start on it fails, saying so", !a.ok, short(a.out, 300));
});

await part("cleanup", async () => {
  await tool("ines", "retire_agent", { agent: A }, 100);
  check("removed the runner", (await rest("ines", "DELETE", `/api/v3/user/runners/${runner}`)).status === 204);
});
done();

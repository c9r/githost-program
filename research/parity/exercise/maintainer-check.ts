// A parity check by use, not for main: a team maintainer who isn't an owner of the organization. The owner makes an
// organization, a team and a repository the team may push to, and makes the other person a member of the
// organization and a maintainer of the team. The maintainer then adds a member, changes a role, renames the team,
// tries to delete it and to change its repository grant, and tries to make an agent a maintainer. Prints what each
// answers; githost main acbc0ad4ef or later.
//   OWNER_SEED=<seed.json of the owner> MAINT_SEED=<seed.json of the other person> BASE=http://127.0.0.1:8811
import { readFileSync } from "node:fs";

const B = process.env.BASE ?? "http://127.0.0.1:8811";
const owner = JSON.parse(readFileSync(process.env.OWNER_SEED!, "utf8")).token as string;
const maint = JSON.parse(readFileSync(process.env.MAINT_SEED!, "utf8")).token as string;
const t = Date.now().toString(36);
const pause = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));
const call = async (token: string, method: string, path: string, body?: unknown): Promise<{ status: number; json: any }> => {
  if (method !== "GET") await pause(1200);
  const r = await fetch(B + path, { method, headers: { authorization: `Bearer ${token}`, "content-type": "application/json" }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
  const text = await r.text();
  try { return { status: r.status, json: JSON.parse(text) }; } catch { return { status: r.status, json: text.slice(0, 200) }; }
};
let bad = 0;
const check = (what: string, ok: boolean, saw?: unknown): void => {
  if (!ok) bad++;
  console.log(`${ok ? "ok  " : "FAIL"} ${what}${saw === undefined ? "" : `  ${JSON.stringify(saw).slice(0, 300)}`}`);
};
const login = async (token: string): Promise<string> => String((await call(token, "GET", "/api/v3/user")).json.login);
const me = await login(owner), them = await login(maint);
const org = `mt-${t}`, T = `/api/v3/orgs/${org}/teams`;
check("the owner made an organization", (await call(owner, "POST", "/api/orgs", { login: org, fullName: "Maintainers" })).status === 201);
await call(owner, "PUT", `/api/v3/orgs/${org}/memberships/${them}`, { role: "member" });
const joined = await call(maint, "PATCH", `/api/v3/user/memberships/orgs/${org}`, { state: "active" });
console.log("  .. the other person joins:", joined.status, joined.json?.state ?? joined.json);
check("the owner made a team", (await call(owner, "POST", T, { name: "core" })).status === 201);
await call(owner, "POST", `/api/v3/orgs/${org}/repos`, { name: "thing", private: true, auto_init: true });
await call(owner, "PUT", `${T}/core/repos/${org}/thing`, { permission: "push" });
const made = await call(owner, "PUT", `${T}/core/memberships/${them}`, { role: "maintainer" });
check("the owner makes the other person a maintainer", made.status === 200 && made.json?.role === "maintainer", made);
const listed = await call(owner, "GET", `${T}/core/members?role=maintainer`);
check("?role=maintainer lists them", Array.isArray(listed.json) && listed.json.some((m: any) => m.login === them), listed.json);

// As the maintainer.
const added = await call(maint, "PUT", `${T}/core/memberships/${me}`, { role: "member" });
check("the maintainer adds a member", added.status === 200, added);
const role = await call(maint, "PUT", `${T}/core/memberships/${me}`, { role: "maintainer" });
check("the maintainer changes a member's role", role.status === 200 && role.json?.role === "maintainer", role);
await call(maint, "PUT", `${T}/core/memberships/${me}`, { role: "member" });
const renamed = await call(maint, "PATCH", `${T}/core`, { name: "core-renamed" });
check("the maintainer renames the team", renamed.status === 200 && renamed.json?.slug === "core-renamed", renamed);
const S = `${T}/core-renamed`;
const removed = await call(maint, "DELETE", `${S}/memberships/${me}`);
check("the maintainer removes a member", removed.status === 204, removed);
const del = await call(maint, "DELETE", S);
check("the maintainer can't delete the team", del.status === 403 || del.status === 404, del);
const grant = await call(maint, "PUT", `${S}/repos/${org}/thing`, { permission: "admin" });
check("nor change its repository grant", grant.status === 403 || grant.status === 404, grant);
const agent = await call(owner, "POST", "/api/v3/user/agents", { name: `mt-agent-${t}` });
await call(owner, "PUT", `/api/v3/orgs/${org}/memberships/${encodeURIComponent(String(agent.json?.login))}`, { role: "member" });
const agentMaint = await call(owner, "PUT", `${S}/memberships/${encodeURIComponent(String(agent.json?.login))}`, { role: "maintainer" });
check("an agent can't be a maintainer (422)", agentMaint.status === 422, agentMaint);
const still = await call(owner, "GET", S);
check("the team is still there", still.status === 200, still.status);
console.log(`failed: ${bad}`);

// A hosted agent on one of the program's githosts, driven as its administrator. No value is printed.
//   node agent-run.ts make <name> | start <name> <message> | say <name> <message> | stop <name> | show <name> | budget <name> | agents | log <name>
// REPO (scratch), FOLDER (~/.config/githost-prod/run) and HOST (run.githost.ai).
import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
const folder = process.env.FOLDER ?? join(homedir(), ".config/githost-prod/run"), host = process.env.HOST ?? "run.githost.ai";
const token = /^OPERATOR_TOKEN=(.+)$/m.exec(readFileSync(join(folder, "operator.env"), "utf8"))![1]!;
const [what = "", name = "", ...words] = process.argv.slice(2), message = words.join(" ").replaceAll("\\n", "\n");
const call = async (method: string, path: string, body?: unknown) => { const r = await fetch(`https://api.${host}/api/v3${path}`, { method, headers: { authorization: `Bearer ${token}`, "content-type": "application/json" }, body: body === undefined ? null : JSON.stringify(body) }); const text = await r.text(); let json: any; try { json = JSON.parse(text); } catch { json = undefined; } return { status: r.status, text, json }; };
const say = (s: string) => console.log(`${new Date().toISOString().slice(11, 19)} ${s}`);
const agent = `/users/operator%2F${name}`, repo = `operator/${process.env.REPO ?? "scratch"}`;
const live = async () => (await call("GET", `${agent}/sessions`)).json;
if (what === "make") {
  const r = await call("POST", "/user/repos", { name: repo.split("/")[1], private: true }); say(`repository ${repo}: ${r.status}${r.status > 299 ? ` ${r.text.slice(0, 200)}` : ""}`);
  const a = await call("POST", "/user/agents", { name, grant: { permissions: { metadata: "read", contents: "write", issues: "write", pull_requests: "write" }, repositories: [repo], ...(process.env.BUDGET === undefined ? {} : { budget_usd: Number(process.env.BUDGET) }) } }); say(`agent operator/${name}: ${a.status}${a.status > 299 ? ` ${a.text.slice(0, 300)}` : ""}`);
  const c = await call("PUT", `/repos/${repo}/collaborators/operator%2F${name}`, { permission: "push" }); say(`its access: ${c.status}${c.status > 299 ? ` ${c.text.slice(0, 200)}` : ""}`);
} else if (what === "start") { const r = await call("POST", `${agent}/sessions`, { message }); say(`${r.status} ${r.text.slice(0, 600)}`); }
else if (what === "stop") { const s = await live(); const r = await call("POST", `${agent}/sessions/${s.session?.id ?? s.sessions[0].id}/stop`); say(`stop: ${r.status} ${r.text.slice(0, 200)}`); }
else if (what === "say") { const r = await call("POST", `${agent}/messages`, { text: message }); say(`${r.status} ${r.text.slice(0, 300)}`); }
else if (what === "budget") { const r = await call("GET", `${agent}/budget`); say(`budget: ${r.status} ${r.text.slice(0, 400)}`); }
else if (what === "agents") { const r = await call("GET", "/user/agents"); say(`agents: ${r.status} ${(Array.isArray(r.json) ? r.json : r.json?.agents ?? []).map((x: any) => x.login ?? x.name).join(", ")}`); }
else if (what === "log") { const s = await live(); let all = ""; for (let at = 0; ; ) { const r = await fetch(`https://api.${host}/api/v3${agent}/sessions/${s.sessions[Number(process.env.NTH ?? 0)].id}/transcript?offset=${at}`, { headers: { authorization: `Bearer ${token}` } }); const b = Buffer.from(await r.arrayBuffer()); if (r.status !== 200 && r.status !== 206 || b.length === 0) { if (at === 0) say(`transcript: ${r.status} ${b.toString().slice(0, 200)}`); break; } all += b.toString(); at += b.length; } for (const l of all.split("\n")) { try { const j = JSON.parse(l); const c = j.message?.content; const t = typeof c === "string" ? c : (c ?? []).map((b: any) => b.text ?? (b.type === "tool_use" ? `$ ${b.input?.command}` : b.type === "tool_result" ? `> ${typeof b.content === "string" ? b.content : JSON.stringify(b.content)}` : b.type)).join(" | "); if (t) console.log(`${(j.timestamp ?? "").slice(11, 19)} ${j.type}: ${t.replaceAll("\n", " ⏎ ").slice(0, 400)}`); } catch {} } }
else { const s = await live(); say(`${s.state} since ${s.since}; ${(s.sessions ?? []).slice(0, 4).map((x: any) => `${x.id.slice(0, 6)} ${x.state}${x.resumed ? " resumed" : ""}${x.fresh_why ? ` fresh: ${x.fresh_why}` : ""}${x.ended_why ? ` ended: ${x.ended_why}` : ""}${x.unheard_since ? ` unheard since ${x.unheard_since}` : ""}`).join("; ")}`); }

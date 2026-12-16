// One push with no workflow file, to a new scratch repository: does a runner's Container start for it?
// Read the answer in the telemetry (a "runner listening" line, or POST runner/dispatch, after the time printed).
import { readFileSync } from "node:fs"; import { homedir } from "node:os"; import { join } from "node:path";
const API = "https://api.githost.ai", key = /^ACCEPTANCE_TOKEN=(.+)$/m.exec(readFileSync(join(homedir(), ".config/githost-prod/githost.ai/githost-system.prod.env"), "utf8"))![1]!.trim();
const call = async (m: string, u: string, t: string, b: unknown) => { const r = await fetch(API + u, { method: m, headers: { authorization: `Bearer ${t}`, "content-type": "application/json" }, body: JSON.stringify(b) }); return { status: r.status, json: await r.json() as any }; };
const tag = Date.now().toString(36), { json: a } = await call("POST", "/acceptance/agents", key, { name: `noci-${tag}` }); await call("POST", "/acceptance/repos", key, { name: `live-noci-${tag}`, admins: [`noci-${tag}`], writers: [], readers: [] });
console.log(new Date().toISOString(), (await call("PUT", `/api/v3/repos/acceptance/live-noci-${tag}/contents/README.md`, a.token, { message: "no workflow here", content: Buffer.from("hi\n").toString("base64") })).status);
await new Promise((r) => setTimeout(r, 25_000)); console.log(new Date().toISOString()); await call("PATCH", `/api/v3/repos/acceptance/live-noci-${tag}`, a.token, { archived: true });

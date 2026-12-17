// After a deploy of githost.ai (or HOST): containers off, a push to the record, and its home-path rule.
//   node after-deploy.ts      Prints statuses, never a token. Uses an acceptance agent for the API and this clone's
//   git login for the record (run from a clone of githost/program whose origin is the instance).
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";
const host = process.env.HOST ?? "githost.ai", api = `https://api.${host}`;
const env = readFileSync(process.env.SECRETS_ENV ?? join(homedir(), ".config/githost/githost.ai/githost-system.prod.env"), "utf8");
const admin = /^ACCEPTANCE_TOKEN=(.+)$/m.exec(env)![1]!.trim();
const say = (s: string) => console.log(`${new Date().toISOString().slice(11, 19)} ${s}`);
const call = async (m: string, u: string, t: string, b?: unknown) => { const r = await fetch(u, { method: m, headers: { authorization: `Bearer ${t}`, "content-type": "application/json" }, body: b === undefined ? null : JSON.stringify(b) }); return { status: r.status, text: (await r.text()).slice(0, 200) }; };
const name = `after-${Date.now().toString(36)}`, made = await call("POST", `${api}/acceptance/agents`, admin, { name });
const token = (JSON.parse(made.text.length < 200 ? made.text : "{}") as { token?: string }).token ?? "";
const g = await call("GET", `${api}/api/v3/user/claude-key`, token); say(`GET claude-key: ${g.status} ${g.text.replace(/"key[^,}]*/g, "")}`);
const p = await call("PUT", `${api}/api/v3/user/claude-key`, token, { key: "sk-ant-stand-in-made-up" }); say(`PUT claude-key (made up): ${p.status} ${p.text}`);
const dir = mkdtempSync(join(tmpdir(), "after-")), git = (...a: string[]) => execFileSync("git", ["-C", dir, ...a], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
const origin = execFileSync("git", ["remote", "get-url", "origin"], { encoding: "utf8" }).trim(), branch = `scratch/${name}`;
git("init", "-q"); git("fetch", "-q", "--depth=1", origin, "main"); git("checkout", "-q", "FETCH_HEAD");
writeFileSync(join(dir, "AFTER-DEPLOY.md"), "an ordinary push after a deploy\n"); git("add", "-A"); git("-c", "user.name=sh-cfdeploy", "-c", "user.email=sh-cfdeploy@agents.invalid", "commit", "-qm", "after a deploy: an ordinary push");
try { git("push", "-q", origin, `HEAD:refs/heads/${branch}`); say(`an ordinary push to the record: accepted (${branch})`); } catch (e) { say(`an ordinary push to the record: REFUSED ${String((e as any).stderr).trim().split("\n").slice(-3).join(" | ")}`); }
writeFileSync(join(dir, "AFTER-DEPLOY.md"), `a made-up home path: ${"/Us" + "ers/"}zz-invented-person/notes.txt\n`); git("add", "-A"); git("-c", "user.name=sh-cfdeploy", "-c", "user.email=sh-cfdeploy@agents.invalid", "commit", "-qm", "after a deploy: should be refused");
try { git("push", "-q", origin, `HEAD:refs/heads/${branch}`); say("a home path: ACCEPTED (the rule isn't working)"); } catch (e) { say(`a home path: refused, ${String((e as any).stderr).trim().split("\n").filter((l) => /remote:/.test(l)).slice(0, 3).join(" | ").slice(0, 300)}`); }
try { git("push", "-q", origin, `:refs/heads/${branch}`); say("scratch branch deleted"); } catch (e) { say(`deleting the scratch branch: ${String((e as any).stderr).trim().slice(0, 200)}`); }
rmSync(dir, { recursive: true, force: true });

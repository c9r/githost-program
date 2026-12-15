// What saved views' walk adds to projects-ux's miniseed (views-ux, 2026-12-15): a repository ines/plain with
// no views.yaml (the built-in Board), and a reader pat with pull access to ines/orbit. Run it after miniseed:
//   node seed-extras.ts <base> <ines's token>
// ines's token is on demo.log's "SEEDED ines <token>" line. It prints pat's githost_session; send it as the
// cookie `githost_session=<it>`. pat's access can take a few seconds to reach the web after accepting (404 until then).
import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";

const base = process.argv[2]!;
const token = process.argv[3]!;
const api = async (method: string, path: string, body?: unknown) => {
  const r = await fetch(base + path, { method, headers: { authorization: `Bearer ${token}`, "content-type": "application/json" }, body: body === undefined ? null : JSON.stringify(body) });
  const t = await r.text();
  if (!r.ok) throw new Error(`${method} ${path} -> ${r.status} ${t}`);
  return (t === "" ? {} : JSON.parse(t)) as { clone_url?: string };
};

// ines/plain: one issue, no views.yaml anywhere.
const made = await api("POST", "/api/v3/user/repos", { name: "plain", private: true });
const dir = mkdtempSync(join(tmpdir(), "plain-"));
mkdirSync(join(dir, "issues")); mkdirSync(join(dir, ".githost"));
writeFileSync(join(dir, ".githost/config"), "issues: issues/\n");
writeFileSync(join(dir, "issues/one.md"), "---\nstate: todo\nlabels: [bug]\n---\n\n# A plain bug\n");
const git = (...a: string[]) => execFileSync("git", ["-C", dir, "-c", "user.name=ines", "-c", "user.email=ines@claim.test", ...a], { stdio: "pipe" });
git("init", "-q", "-b", "main"); git("add", "."); git("commit", "-qm", "Start plain");
const u = new URL(made.clone_url!, base); u.username = "ines"; u.password = token;
git("push", "-q", u.toString(), "HEAD:main");

// pat: invited to the instance, signs in through the mock IdP, joins, and is given pull on ines/orbit.
await api("POST", "/api/admin/signin/invites", { email: "pat@claim.test" });
const jar = new Map<string, string>();
const go = async (url: string, init: RequestInit = {}) => {
  const r = await fetch(url, { ...init, redirect: "manual", headers: { ...(init.headers as Record<string, string>), cookie: [...jar].map(([k, v]) => `${k}=${v}`).join("; ") } });
  for (const c of r.headers.getSetCookie()) { const [kv] = c.split(";"); const i = kv!.indexOf("="); jar.set(kv!.slice(0, i), kv!.slice(i + 1)); }
  return new URL(r.headers.get("location") ?? "", url).toString();
};
const form = (o: Record<string, string>) => ({ method: "POST", body: new URLSearchParams(o), headers: { origin: base, "content-type": "application/x-www-form-urlencoded" } });
const idp = await go(`${base}/signin/oidc`, form({ intent: "signin" }));
const callback = await go(`${idp}&mock_user=pat`);
await go(callback);
await go(`${base}/signin/join`, form({ login: "pat" }));
await api("PUT", "/api/v3/repos/ines/orbit/collaborators/pat", { permission: "pull" });
// The grant is an invitation; pat accepts it on the repository's invitations page (the first invitation is id 1).
const page = await (await fetch(`${base}/ines/orbit/invitations`, { headers: { cookie: `githost_session=${jar.get("githost_session")}` } })).text();
const id = /name="id" value="(\d+)"/.exec(page)?.[1] ?? "1";
await go(`${base}/ines/orbit/invitations`, form({ action: "accept", invitee: "pat", id }));
console.log("PAT", jar.get("githost_session"));

// A parity check by use, not for main: a public repository's pull requests read signed out, the everyday gh
// commands (gh 2.107.0, the pin in tests/gh), search by owner, teams, a thread's subscription, a ruleset's link
// and who an `overlaps` check names. Only on repositories and teams it makes. For scripts/look.ts, on githost
// main 00e1d4eadc or later; it uses no browser page, so it also runs against a server with a stand-in Walk.
// ORG names an organization the signed-in person owns (harbor in the seeded team).
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Walk } from "./look.ts";

export default async function walk(w: Walk): Promise<void> {
  const { base: B, check } = w;
  const t = Date.now().toString(36);
  const org = process.env.ORG ?? "harbor";
  const pause = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));
  // What the server answers is printed as it came, so it stays unknown-shaped here.
  const call = async (method: string, path: string, body?: unknown, token: string | null = w.seed.token): Promise<{ status: number; json: any }> => {
    if (method !== "GET") await pause(1200);
    const r = await fetch(B + path, {
      method,
      redirect: "manual",
      headers: { accept: "application/json", "content-type": "application/json", ...(token === null ? {} : { authorization: `Bearer ${token}` }) },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
    const text = await r.text();
    try { return { status: r.status, json: JSON.parse(text) }; } catch { return { status: r.status, json: text.slice(0, 200) }; }
  };
  const part = async (name: string, f: () => Promise<void>): Promise<void> => {
    console.log(`\n## ${name}`);
    try { await f(); } catch (e) { check(`${name}: ran to its end`, false, String(e).slice(0, 300)); }
  };
  const b64 = (s: string): string => Buffer.from(s).toString("base64");
  const me = String((await call("GET", "/api/v3/user")).json.login);
  const name = `gh-${t}`, own = `${me}/${name}`, R = `/api/v3/repos/${own}`;
  const made = await call("POST", "/api/v3/user/repos", { name, auto_init: true, private: false });
  check("made a public repository", made.status === 201, made.status);
  const head = (await call("GET", `${R}/git/ref/heads/main`)).json?.object?.sha;
  const pull = async (branch: string, title: string): Promise<number> => {
    await call("POST", `${R}/git/refs`, { ref: `refs/heads/${branch}`, sha: head });
    await call("PUT", `${R}/contents/shared.txt`, { message: title, content: b64(`${branch}\n`), branch });
    return Number((await call("POST", `${R}/pulls`, { title, head: branch, base: "main", body: "Made by the parity walk" })).json?.number);
  };
  const n = await pull("side", "Pelican change");
  check("opened a pull request", n > 0, n);

  await part("a public repository's pull requests, signed out", async () => {
    await call("POST", `${R}/issues/${n}/comments`, { body: "A comment" });
    await call("POST", `${R}/pulls/${n}/reviews`, { event: "COMMENT", body: "A review" });
    for (const p of ["/pulls", `/pulls/${n}`, `/pulls/${n}/files`, `/pulls/${n}/commits`, `/pulls/${n}/reviews`, `/pulls/${n}/comments`, `/issues/${n}/comments`]) {
      const r = await call("GET", R + p, undefined, null);
      check(`signed out, GET ${p} answers`, r.status === 200, r.status === 200 ? (Array.isArray(r.json) ? `${r.json.length} items` : r.json?.title) : r.json);
    }
    for (const p of ["/pulls", `/pull/${n}`, `/pull/${n}/files`]) {
      const r = await fetch(`${B}/${own}${p}`, { redirect: "manual" });
      check(`signed out, the page ${p} shows the pull request`, r.status === 200 && (await r.text()).includes("Pelican change"), r.status);
    }
    const hidden = await call("POST", "/api/v3/user/repos", { name: `${name}-private`, private: true });
    const r = await call("GET", `/api/v3/repos/${hidden.json?.full_name}/pulls`, undefined, null);
    check("signed out, a private repository's pull requests are 404", r.status === 404, r.status);
  });

  await part("a push to a pull request's head on its timeline", async () => {
    const now = await call("GET", `${R}/contents/shared.txt?ref=side`);
    const pushed = await call("PUT", `${R}/contents/shared.txt`, { message: "Second push", content: b64("side, again\n"), sha: now.json?.sha, branch: "side" });
    await pause(3000);
    const tl = await call("GET", `${R}/issues/${n}/timeline?per_page=100`);
    const ev = Array.isArray(tl.json) ? tl.json.filter((e: any) => /head_ref/.test(String(e.event))) : [];
    check("the timeline has a head_ref_pushed event naming the new head", ev.some((e: any) => e.event === "head_ref_pushed" && e.commit_id === pushed.json?.commit?.sha), [pushed.status, ev.map((e: any) => [e.event, e.commit_id])]);
  });

  await part("gh", async () => {
    // githost's checkout: the first folder up from here that has tests/gh, wherever the walk was copied.
    let root = import.meta.dirname;
    while (!existsSync(join(root, "tests/gh/fetch-gh.ts")) && root !== "/") root = join(root, "..");
    const gh = process.env.GH_BIN ?? execFileSync(process.execPath, [join(root, "tests/gh/fetch-gh.ts")], { encoding: "utf8" }).trim().split("\n").pop()!;
    const port = new URL(B).port;
    const env = {
      ...process.env,
      GH_HOST: "github.localhost", GH_TOKEN: w.seed.token, GH_ENTERPRISE_TOKEN: w.seed.token,
      HTTP_PROXY: `http://127.0.0.1:${port}`, HTTPS_PROXY: `http://127.0.0.1:${port}`, NO_PROXY: "", no_proxy: "",
      GH_TELEMETRY: "false", GH_CONFIG_DIR: mkdtempSync(join(tmpdir(), "gh-")), GH_PROMPT_DISABLED: "1", GH_NO_UPDATE_NOTIFIER: "1",
    };
    const run = async (args: string[], want?: RegExp): Promise<string> => {
      await pause(1200);
      let out = "", ok = true;
      try { out = execFileSync(gh, args, { env, encoding: "utf8", timeout: 60_000, stdio: ["ignore", "pipe", "pipe"] }); } catch (e: any) { ok = false; out = `${e.stdout ?? ""}${e.stderr ?? ""}`; }
      const held = ok && (want === undefined || want.test(out));
      check(`gh ${args.join(" ")}`, held, out.trim().split("\n").slice(0, 4).join(" | ").slice(0, 300));
      return out;
    };
    await call("POST", `${R}/labels`, { name: "parity-bug", color: "d73a4a" });
    await call("POST", `${R}/releases`, { tag_name: "v0.1", name: "First", body: "Notes" });
    await call("POST", `${R}/issues`, { title: "Pelican issue", body: "pelican" });
    await run(["release", "list", "-R", own], /v0\.1/);
    await run(["release", "view", "v0.1", "-R", own], /First/);
    await run(["release", "create", "v0.2", "-R", own, "--notes", "Second"]);
    await run(["label", "list", "-R", own], /parity-bug/);
    await run(["label", "list", "-R", own, "--search", "parity"], /parity-bug/);
    await run(["repo", "list"], new RegExp(name));
    await run(["repo", "list", org]);
    await run(["pr", "status", "-R", own]);
    await run(["pr", "view", String(n), "-R", own], /Pelican change/);
    await run(["pr", "view", String(n), "-R", own, "--json", "files,commits"], /shared\.txt/);
    await pause(5000);
    await run(["search", "issues", "Pelican", "--owner", me], /Pelican issue/);
    await run(["search", "prs", "Pelican", "--owner", me], /Pelican change/);
    await run(["search", "repos", name, "--owner", me], new RegExp(name));
    await run(["repo", "create", `${org}/gh-made-${t}`, "--private"]);
    await run(["repo", "view", `${org}/gh-made-${t}`, "--json", "name,owner,visibility"], /PRIVATE/);
    await run(["repo", "edit", own, "--description", "Edited by gh"]);
    await run(["issue", "edit", "2", "-R", own, "--add-label", "parity-bug", "--add-assignee", "@me"]);
  });

  await part("teams", async () => {
    const T = `/api/v3/orgs/${org}/teams`, slug = `parity-${t}`;
    const m = await call("POST", T, { name: slug });
    check("made a team", m.status === 201, m.status);
    const e = await call("PATCH", `${T}/${slug}`, { name: `${slug}-renamed` });
    check("PATCH renames a team, its slug from the new name", e.status === 200 && e.json?.slug === `${slug}-renamed`, [e.status, e.json?.slug ?? e.json]);
    const old = await call("GET", `${T}/${slug}`);
    check("the old slug is gone", old.status === 404, old.status);
    const kept = await call("PATCH", `${T}/${slug}-renamed`, { description: "Kept?" });
    check("a setting githost doesn't keep is 422", kept.status === 422, [kept.status, kept.json?.message]);
    const mt = await call("PUT", `${T}/${slug}-renamed/memberships/${me}`, { role: "maintainer" });
    check("asking for maintainer is 422 and says why", mt.status === 422, [mt.status, mt.json?.message]);
    const r = await call("GET", `${T}/${slug}-renamed/memberships/${me}`);
    console.log("membership after:", JSON.stringify(r.json));
    await call("DELETE", `${T}/${slug}-renamed`);
  });

  await part("a thread's subscription, a ruleset's link", async () => {
    const th = await call("GET", "/api/v3/notifications?all=true&per_page=1");
    const id = th.json?.[0]?.id;
    if (id === undefined) check("a notification to read", false, th.json);
    else {
      const s = await call("GET", `/api/v3/notifications/threads/${id}/subscription`);
      check("GET a thread's subscription", s.status === 200 || s.status === 404, [s.status, s.json]);
    }
    const rs = await call("POST", `${R}/rulesets`, { name: "main", target: "branch", enforcement: "active", conditions: { ref_name: { include: ["refs/heads/main"], exclude: [] } }, rules: [{ type: "deletion" }] });
    const link = String(rs.json?._links?.html?.href ?? "");
    const opened = link === "" ? 0 : (await fetch(link.replace(/^https?:\/\/[^/]+/, B), { headers: { cookie: `githost_session=${w.seed.session}` } })).status;
    check("a ruleset's html link opens", opened === 200, [rs.status, link.replace(/^https?:\/\/[^/]+/, ""), opened]);
  });

  await part("who an overlaps check names", async () => {
    const m = await pull("other", "Same file");
    await pause(8000);
    const sha = (await call("GET", `${R}/pulls/${m}`)).json?.head?.sha;
    const runs = (await call("GET", `${R}/commits/${sha}/check-runs`)).json?.check_runs ?? [];
    const o = runs.find((x: any) => x.name === "overlaps");
    check("the overlaps check names githost's own app", o !== undefined && /githost/.test(String(o.app?.slug ?? o.app?.name)), o === undefined ? runs.map((x: any) => x.name) : [o.app?.slug, o.app?.name, o.output?.title]);
    const page = await (await fetch(`${B}/${own}/pull/${m}`, { headers: { cookie: `githost_session=${w.seed.session}` } })).text();
    check("the pull request's page names the check's author githost[bot], not -2", o !== undefined && /githost\[bot\]/.test(page) && !/>\s*-2\s*</.test(page), o === undefined ? "no overlaps check" : /githost\[bot\]/.test(page) ? "githost[bot] shown" : "githost[bot] not found");
  });
}

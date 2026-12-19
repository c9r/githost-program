// What someone's lists of watches and mutes say once they can't read a repository: rhea and an agent watch
// and mute a private one of ines's, lose access, and it's renamed. Read over REST, MCP and the settings
// pages. Tokens for ines and rhea come first: see agent-kit.ts.
import { B, check, done, has, keep, part, rest, say, short, tokenOf, tool } from "./agent-kit.ts";

const N = process.env.NAME ?? `pf-watch-${Math.floor(Date.now() / 1000) % 100000}`;
const R = `ines/${N}`, NEW = `ines/${N}-renamed`;
const ag = `${N}-agent`;
const pages = ["/settings/notifications", "/settings/watching"];

const text = async (who: string, path: string) => {
  const r = await fetch(B + path, { headers: { cookie: `githost_session=${tokenOf(who)}` } });
  const t = (await r.text()).replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  return { status: r.status, t };
};
const lists = async (who: string) => {
  const out: Record<string, string> = {};
  for (const p of ["/api/v3/user/watches", "/api/v3/user/mutes", `/api/v3/repos/${R}/subscription`, `/api/v3/repos/${NEW}/subscription`]) {
    const r = await rest(who, "GET", p);
    out[p] = `${r.status} ${short(r.json, 400)}`;
  }
  out["MCP watches"] = (await tool(who, "watches", {}, 10)).text.replace(/\s+/g, " ").slice(0, 600);
  for (const p of pages) { const r = await text(who, p); if (r.status === 200) { const i = r.t.indexOf(N); out[`page ${p}`] = i < 0 ? "doesn't name it" : `…${r.t.slice(Math.max(0, i - 160), i + 120)}…`; } else out[`page ${p}`] = String(r.status); }
  for (const [k, v] of Object.entries(out)) say(`    ${k}: ${v}`);
  return out;
};
const names = (o: Record<string, string>, n: string) => Object.entries(o).filter(([, v]) => v.includes(n)).map(([k]) => k);

await part("setup", async () => {
  const r = await rest("ines", "POST", "/api/v3/user/repos", { name: N, private: true, auto_init: true });
  check("made the repository", r.status === 201, r.status);
  const i = await rest("ines", "PUT", `/api/v3/repos/${R}/collaborators/rhea`, { permission: "pull" });
  if (i.json?.id !== undefined) await rest("rhea", "PATCH", `/api/v3/user/repository_invitations/${i.json.id}`);
  if (!has(ag)) {
    const m = await rest("ines", "POST", "/api/v3/user/agents", { name: ag, grant: { permissions: { contents: "read", issues: "read" }, repositories: [R] } });
    keep(ag, m.json.token?.token ?? m.json.token);
  }
  await rest("ines", "PUT", `/api/v3/repos/${R}/collaborators/ines/${ag}`, { permission: "pull" });
});
for (const who of ["rhea", ag])
  await part(`${who} watches and mutes`, async () => {
    check("watches", !(await tool(who, "watch", { repo: R, id: "readme", paths: ["README.md"] }, 300)).error);
    const m = await rest(who, "PUT", `/api/v3/repos/${R}/subscription`, { ignored: true });
    check("mutes", m.status === 200, m.json);
    const l = await lists(who);
    check("both are listed", names(l, N).length >= 2, names(l, N));
  });
await part("access ends, and it's renamed", async () => {
  for (const who of ["rhea", `ines/${ag}`]) { const d = await rest("ines", "DELETE", `/api/v3/repos/${R}/collaborators/${who}`); check(`${who}'s role is taken away`, d.status === 204, d.status); }
  const r = await rest("ines", "PATCH", `/api/v3/repos/${R}`, { name: `${N}-renamed` });
  check("renamed", r.status === 200, r.status);
  await new Promise((ok) => setTimeout(ok, 8000));
});
for (const who of ["rhea", ag])
  await part(`${who}'s lists now`, async () => {
    const l = await lists(who);
    check("nothing has the new name", names(l, `${N}-renamed`).length === 0, names(l, `${N}-renamed`));
    check("the watch isn't listed", !l["MCP watches"]!.includes(N) && !l["/api/v3/user/watches"]!.includes(N), l["MCP watches"]);
    say("  still names it, by the old name:", names(l, N));
    const m = (await rest(who, "GET", "/api/v3/user/mutes")).json.find((x: any) => x.label === R);
    const d = await rest(who, "DELETE", `/api/v3/user/mutes?kind=${m.kind}&target=${m.target}`);
    check("the mute can still be lifted", d.status === 204, d.status);
    const after = await lists(who);
    check("and then nothing names it", names(after, N).length === 0, names(after, N));
    check("the page says nothing is muted", who !== "rhea" || after["page /settings/notifications"] === "doesn't name it");
  });
done();

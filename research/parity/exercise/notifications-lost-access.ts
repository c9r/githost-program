// A notification thread whose repository its reader can no longer read (main 1b94dca9fa or later): ines
// mentions rhea on an issue in a private repository rhea can read, then takes rhea's access away. As rhea,
// REST's list and the thread's GET, MCP's `notifications`, the web's /notifications and its header's unread
// count each leave the thread out; given access again, it stays gone until the next change on the issue brings it back, unread. Tokens for ines and rhea come first
// (agent-kit.ts); both are web sessions too. `NAME=` names the run.
import { B, check, done, part, rest, say, short, tokenOf, tool } from "./agent-kit.ts";

const N = process.env.NAME ?? `pf-nl-${Math.floor(Date.now() / 1000) % 100000}`;
const R = `ines/${N}`;
const title = `Check the ${N} figures`;
let thread = "";

const list = async () => {
  const r = await rest("rhea", "GET", "/api/v3/notifications?all=true&per_page=100");
  const mine = Array.isArray(r.json) ? r.json.filter((t: any) => t.repository?.full_name === R || JSON.stringify(t).includes(N)) : [];
  return { status: r.status, mine };
};
const page = async (path: string) => {
  const r = await fetch(B + path, { headers: { cookie: `githost_session=${tokenOf("rhea")}` } });
  return { status: r.status, html: await r.text() };
};
const text = (html: string) => html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>/g, " ").replace(/\s+/g, " ");
/** The header's unread count, as the page draws it beside the bell; 0 when it draws none. */
const unread = (html: string) => {
  const m = /aria-label="[^"]*?(\d+) unread[^"]*"/i.exec(html) ?? /notifications[^<]{0,40}<[^>]*>\s*(\d+)\s*</i.exec(html);
  return m ? Number(m[1]) : 0;
};
const everywhere = async (when: string, expectThere: boolean) => {
  const l = await list();
  check(`${when}: REST's list ${expectThere ? "has" : "leaves out"} the thread`, expectThere ? l.mine.length > 0 : l.mine.length === 0, l.mine.map((t: any) => short({ id: t.id, title: t.subject?.title, repo: t.repository?.full_name }, 160)));
  if (expectThere && l.mine[0]) thread = String(l.mine[0].id);
  if (thread !== "") {
    const g = await rest("rhea", "GET", `/api/v3/notifications/threads/${thread}`);
    check(`${when}: the thread's GET answers ${expectThere ? 200 : 404}`, g.status === (expectThere ? 200 : 404), { status: g.status, body: short(g.json, 200) });
    if (!expectThere) check(`${when}: and says nothing of it`, !JSON.stringify(g.json).includes(N), short(g.json, 200));
  }
  const m = await tool("rhea", "notifications", {}, 300);
  const said = JSON.stringify(m.data) + m.text;
  check(`${when}: MCP's notifications ${expectThere ? "has" : "leaves out"} it`, expectThere ? said.includes(N) : !said.includes(N), short(m.text, 200));
  const p = await page("/notifications");
  const t = text(p.html);
  check(`${when}: the web's /notifications ${expectThere ? "has" : "leaves out"} it`, expectThere ? t.includes(title) : !t.includes(title) && !t.includes(N), { status: p.status, near: short(t.match(new RegExp(`.{0,80}${N}.{0,80}`))?.[0] ?? "", 200) });
  say(`  ${when}: the header's unread count on /notifications:`, unread(p.html));
  return unread(p.html);
};

await part("setup", async () => {
  // rhea starts with nothing unread from earlier runs.
  await rest("rhea", "PUT", "/api/v3/notifications", { read: true });
  const r = await rest("ines", "POST", "/api/v3/user/repos", { name: N, private: true, auto_init: true });
  check("made the private repository", r.status === 201, r.status);
  const c = await rest("ines", "PUT", `/api/v3/repos/${R}/collaborators/rhea`, { permission: "pull" });
  const inv = (await rest("rhea", "GET", "/api/v3/user/repository_invitations")).json;
  const mine = Array.isArray(inv) ? inv.find((i: any) => i.repository?.full_name === R) : undefined;
  if (mine !== undefined) await rest("rhea", "PATCH", `/api/v3/user/repository_invitations/${mine.id}`);
  check("rhea can read it", (await rest("rhea", "GET", `/api/v3/repos/${R}`)).status === 200, { invited: c.status, accepted: mine !== undefined });
  const i = await rest("ines", "POST", `/api/v3/repos/${R}/issues`, { title, body: "@rhea can you look at these?" });
  check("ines mentions rhea on an issue", i.status === 201, i.status);
  // A mention reaches its reader's notifications in about 20 s here: waited for, up to two minutes.
  let waited = 0;
  while (waited < 120 && (await list()).mine.length === 0) { await new Promise((r) => setTimeout(r, 5000)); waited += 5; }
  check("the mention reaches rhea", (await list()).mine.length > 0, `${waited} s`);
});

let before = 0;
await part("while rhea can read it", async () => {
  before = await everywhere("before", true);
});

await part("after rhea's access is taken away", async () => {
  const d = await rest("ines", "DELETE", `/api/v3/repos/${R}/collaborators/rhea`);
  check("ines removes rhea", d.status === 204, d.status);
  check("rhea can't read it", (await rest("rhea", "GET", `/api/v3/repos/${R}`)).status === 404);
  const after = await everywhere("after", false);
  const again = unread((await page("/notifications")).html);
  check("the unread count drops by this thread", again <= Math.max(before - 1, 0), { before, first: after, second: again });
});

await part("given access again", async () => {
  await rest("ines", "PUT", `/api/v3/repos/${R}/collaborators/rhea`, { permission: "pull" });
  const inv = (await rest("rhea", "GET", "/api/v3/user/repository_invitations")).json;
  const mine = Array.isArray(inv) ? inv.find((i: any) => i.repository?.full_name === R) : undefined;
  if (mine !== undefined) await rest("rhea", "PATCH", `/api/v3/user/repository_invitations/${mine.id}`);
  check("rhea can read it again", (await rest("rhea", "GET", `/api/v3/repos/${R}`)).status === 200);
  const l = await list();
  check("the thread stays gone from REST's list", l.mine.length === 0, l.mine.length);
  const g = await rest("rhea", "GET", `/api/v3/notifications/threads/${thread}`);
  say("  the thread's GET now:", g.status);
  // It was marked done, as a delivery is; the next change on the issue reopens it, unread, with what's new.
  await rest("ines", "POST", `/api/v3/repos/${R}/issues/1/comments`, { body: "One more figure to check." });
  let back: any[] = [];
  for (let i = 0; i < 24 && back.length === 0; i++) { await new Promise((r) => setTimeout(r, 5000)); back = (await list()).mine; }
  check("a new comment brings the thread back, unread", back.length === 1 && back[0].unread === true, back.map((t: any) => short({ id: t.id, unread: t.unread, reason: t.reason, title: t.subject?.title }, 200)));
  const p = await page("/notifications");
  check("and the web's /notifications shows it again", text(p.html).includes(title), p.status);
});

done();

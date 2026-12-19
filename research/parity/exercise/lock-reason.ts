// A lock's reason (main 1474a8b77c or later; GraphQL's Lockable, 2075472996 or later): an issue and a pull request carry active_lock_reason while
// locked and null once unlocked, over REST; and whether GraphQL's activeLockReason and gh's lock and unlock
// work, and what MCP's `issue` says of it. ines owns a public repository. Tokens for ines come first (agent-kit.ts); gh through
// $TMPDIR/use/gh.sh. `NAME=` names the run.
import { execFileSync } from "node:child_process";
import { check, done, gql, part, rest, say, short, tool } from "./agent-kit.ts";

const N = process.env.NAME ?? `pf-lock-${Math.floor(Date.now() / 1000) % 100000}`;
const R = `ines/${N}`;
const gh = (...args: string[]) => {
  try {
    return { ok: true, out: execFileSync("bash", [`${process.env.TMPDIR}/use/gh.sh`, "ines", "gh", ...args, "-R", `github.localhost/${R}`], { encoding: "utf8", timeout: 60_000, stdio: ["ignore", "pipe", "pipe"] }) };
  } catch (e: any) {
    return { ok: false, out: `${e.stdout ?? ""}${e.stderr ?? ""}` };
  }
};
let pull = 0;

await part("setup", async () => {
  check("made the repository", (await rest("ines", "POST", "/api/v3/user/repos", { name: N, private: false, auto_init: true })).status === 201);
  await rest("ines", "POST", `/api/v3/repos/${R}/issues`, { title: "Settled already" });
  const main = (await rest("ines", "GET", `/api/v3/repos/${R}/git/ref/heads/main`)).json?.object?.sha;
  await rest("ines", "POST", `/api/v3/repos/${R}/git/refs`, { ref: "refs/heads/change", sha: main });
  await rest("ines", "PUT", `/api/v3/repos/${R}/contents/NOTE.md`, { message: "A note", content: Buffer.from("A note.\n").toString("base64"), branch: "change" });
  const p = await rest("ines", "POST", `/api/v3/repos/${R}/pulls`, { title: "A heated change", head: "change", base: "main" });
  pull = p.json?.number;
  check("opened a pull request", p.status === 201, p.status);
});

await part("REST", async () => {
  for (const [n, reason, what] of [[1, "resolved", "an issue"], [pull, "too heated", "a pull request"]] as const) {
    const l = await rest("ines", "PUT", `/api/v3/repos/${R}/issues/${n}/lock`, { lock_reason: reason });
    const i = (await rest("ines", "GET", `/api/v3/repos/${R}/issues/${n}`)).json;
    check(`${what}, locked as "${reason}": the issue's JSON says so`, l.status === 204 && i.locked === true && i.active_lock_reason === reason, { status: l.status, locked: i.locked, reason: i.active_lock_reason });
    if (n === pull) {
      const p = (await rest("ines", "GET", `/api/v3/repos/${R}/pulls/${n}`)).json;
      check("and the pull request's JSON too", p.locked === true && p.active_lock_reason === reason, { locked: p.locked, reason: p.active_lock_reason });
    }
    const u = await rest("ines", "DELETE", `/api/v3/repos/${R}/issues/${n}/lock`);
    const j = (await rest("ines", "GET", `/api/v3/repos/${R}/issues/${n}`)).json;
    check(`${what}, unlocked: null again`, u.status === 204 && j.locked === false && j.active_lock_reason === null, { status: u.status, locked: j.locked, reason: j.active_lock_reason });
  }
  // Each of GitHub's four reasons, on the issue, read over REST and MCP.
  for (const reason of ["off-topic", "too heated", "resolved", "spam"]) {
    await rest("ines", "PUT", `/api/v3/repos/${R}/issues/1/lock`, { lock_reason: reason });
    const i = (await rest("ines", "GET", `/api/v3/repos/${R}/issues/1`)).json;
    const m = await tool("ines", "issue", { repo: R, number: 1 }, 10);
    const d = JSON.stringify(m.data);
    const fields = d.match(/"(locked|active_lock_reason|lock_reason|lock)":[^,}]*/g) ?? [];
    check(`"${reason}": REST says it`, i.active_lock_reason === reason, i.active_lock_reason);
    check(`"${reason}": MCP's issue says it`, d.includes(`"${reason}"`), fields);
    await rest("ines", "DELETE", `/api/v3/repos/${R}/issues/1/lock`);
  }
  const bad = await rest("ines", "PUT", `/api/v3/repos/${R}/issues/1/lock`, { lock_reason: "boring" });
  check("a reason that isn't one of GitHub's four is refused (422)", bad.status === 422, short(bad.json, 200));
  const none = await rest("ines", "PUT", `/api/v3/repos/${R}/issues/1/lock`, {});
  const k = (await rest("ines", "GET", `/api/v3/repos/${R}/issues/1`)).json;
  check("locked with no reason: locked, and the reason null", none.status === 204 && k.locked === true && k.active_lock_reason === null, { status: none.status, locked: k.locked, reason: k.active_lock_reason });
  await rest("ines", "DELETE", `/api/v3/repos/${R}/issues/1/lock`);
});

await part("GraphQL and gh", async () => {
  const q = await gql("ines", `query{repository(owner:"ines",name:"${N}"){issue(number:1){locked activeLockReason}}}`);
  check("GraphQL: Issue.activeLockReason answers", q?.data?.repository?.issue !== undefined && !q?.errors, short(q, 300));
  const l = gh("issue", "lock", "1", "--reason", "spam");
  const after = (await rest("ines", "GET", `/api/v3/repos/${R}/issues/1`)).json;
  check("gh issue lock --reason spam", l.ok && after.locked === true && after.active_lock_reason === "spam", { said: short(l.out, 200), locked: after.locked, reason: after.active_lock_reason });
  const u = gh("issue", "unlock", "1");
  const back = (await rest("ines", "GET", `/api/v3/repos/${R}/issues/1`)).json;
  check("gh issue unlock", u.ok && back.locked === false, { said: short(u.out, 200), locked: back.locked });
  // GraphQL reads gh's lock back as GitHub's enum, and gh locks a pull request the same way.
  gh("issue", "lock", "1", "--reason", "resolved");
  const g = await gql("ines", `query{repository(owner:"ines",name:"${N}"){issue(number:1){locked activeLockReason}}}`);
  check("GraphQL: after gh locks as resolved, activeLockReason is RESOLVED", g?.data?.repository?.issue?.locked === true && g?.data?.repository?.issue?.activeLockReason === "RESOLVED", short(g, 300));
  gh("issue", "unlock", "1");
  const g2 = await gql("ines", `query{repository(owner:"ines",name:"${N}"){issue(number:1){locked activeLockReason}}}`);
  check("GraphQL: unlocked, activeLockReason is null", g2?.data?.repository?.issue?.locked === false && g2?.data?.repository?.issue?.activeLockReason === null, short(g2, 300));
  const pr = (await rest("ines", "GET", `/api/v3/repos/${R}/pulls?state=all`)).json?.[0]?.number;
  const pl = gh("pr", "lock", String(pr), "--reason", "too_heated");
  const pa = (await rest("ines", "GET", `/api/v3/repos/${R}/issues/${pr}`)).json;
  check("gh pr lock --reason too_heated", pl.ok && pa.locked === true && pa.active_lock_reason === "too heated", { said: short(pl.out, 200), locked: pa.locked, reason: pa.active_lock_reason });
  const pg = await gql("ines", `query{repository(owner:"ines",name:"${N}"){pullRequest(number:${pr}){locked activeLockReason}}}`);
  check("GraphQL: the pull request's activeLockReason is TOO_HEATED", pg?.data?.repository?.pullRequest?.activeLockReason === "TOO_HEATED", short(pg, 300));
  const pu = gh("pr", "unlock", String(pr));
  check("gh pr unlock", pu.ok && (await rest("ines", "GET", `/api/v3/repos/${R}/issues/${pr}`)).json?.locked === false, short(pu.out, 200));
});

done();

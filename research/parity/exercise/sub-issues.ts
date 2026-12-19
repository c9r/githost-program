// Sub-issue writes over REST, GraphQL, MCP and gh, on a running githost with main f44d1535a1 or later (issue
// ids as GitHub gives them). ines owns a public repository with five issues; rhea has no role there. Tokens for
// ines and rhea come first: agent-kit.ts; gh through $TMPDIR/use/gh.sh. `NAME=` names the run.
import { execFileSync } from "node:child_process";
import { check, done, gql, part, rest, say, short, tool } from "./agent-kit.ts";

const N = process.env.NAME ?? `pf-sub-${Math.floor(Date.now() / 1000) % 100000}`;
const R = `ines/${N}`;
const at = (n: number, p = "") => `/api/v3/repos/${R}/issues/${n}${p}`;
const issue: Record<number, { id: number; node_id: string }> = {};
const subs = async (n: number) => {
  const r = await rest("ines", "GET", at(n, "/sub_issues"));
  return Array.isArray(r.json) ? r.json.map((i: any) => i.number) : r.status;
};
const parentOf = async (n: number) => {
  const r = await rest("ines", "GET", at(n, "/parent"));
  return r.status === 200 ? r.json.number : r.status;
};
const gh = (...args: string[]) => {
  try {
    return { ok: true, out: execFileSync("bash", [`${process.env.TMPDIR}/use/gh.sh`, "ines", "gh", ...args, "-R", `github.localhost/${R}`], { encoding: "utf8", timeout: 60_000, stdio: ["ignore", "pipe", "pipe"] }) };
  } catch (e: any) {
    return { ok: false, out: `${e.stdout ?? ""}${e.stderr ?? ""}` };
  }
};

await part("setup", async () => {
  const r = await rest("ines", "POST", "/api/v3/user/repos", { name: N, private: false, auto_init: true });
  check("made the repository", r.status === 201, r.status);
  const repoId = r.json.id;
  for (const title of ["Move house", "Pack the books", "Book the van", "Clean the old flat", "Return the keys"]) {
    const i = (await rest("ines", "POST", `/api/v3/repos/${R}/issues`, { title })).json;
    issue[i.number] = { id: i.id, node_id: i.node_id };
  }
  check("an issue's id is its repository's id × 2^22 + its number", issue[2].id === repoId * 2 ** 22 + 2, { repoId, id: issue[2].id });
});

await part("REST", async () => {
  const add = await rest("ines", "POST", at(1, "/sub_issues"), { sub_issue_id: issue[2].id });
  check("adds #2 under #1 by its id (201)", add.status === 201, add.status);
  const bare = await rest("ines", "POST", at(1, "/sub_issues"), { sub_issue_id: 3 });
  check("a bare number as sub_issue_id is refused (422)", bare.status === 422, short(bare.json, 200));
  await rest("ines", "POST", at(1, "/sub_issues"), { sub_issue_id: issue[3].id });
  check("lists #2 and #3, in that order", JSON.stringify(await subs(1)) === "[2,3]", await subs(1));
  check("#2's parent is #1", (await parentOf(2)) === 1, await parentOf(2));
  const move = await rest("ines", "PATCH", at(1, "/sub_issues/priority"), { sub_issue_id: issue[3].id, before_id: issue[2].id });
  check("reprioritized #3 before #2", move.status === 200 && JSON.stringify(await subs(1)) === "[3,2]", { status: move.status, now: await subs(1) });
  const summary = (await rest("ines", "GET", at(1))).json.sub_issues_summary;
  check("#1's summary counts two", summary?.total === 2, summary);
  const again = await rest("ines", "POST", at(4, "/sub_issues"), { sub_issue_id: issue[2].id });
  check("#2 already has a parent: refused unless replace_parent", again.status === 422, again.status);
  const replace = await rest("ines", "POST", at(4, "/sub_issues"), { sub_issue_id: issue[2].id, replace_parent: true });
  check("with replace_parent, #2 moves under #4", replace.status === 201 && (await parentOf(2)) === 4, { status: replace.status, parent: await parentOf(2) });
  const del = await rest("ines", "DELETE", at(4, "/sub_issue"), { sub_issue_id: issue[2].id });
  check("removes #2 from #4", del.status === 200 && (await parentOf(2)) === 404, { status: del.status, parent: await parentOf(2) });
  const rhea = await rest("rhea", "POST", at(1, "/sub_issues"), { sub_issue_id: issue[5].id });
  check("rhea, with no role, can't add one", rhea.status === 403 || rhea.status === 404, rhea.status);
});

await part("GraphQL", async () => {
  const add = await gql("ines", "mutation($p:ID!,$c:ID!){addSubIssue(input:{issueId:$p,subIssueId:$c}){issue{number} subIssue{number}}}", { p: issue[1].node_id, c: issue[4].node_id });
  check("addSubIssue puts #4 under #1", add.json?.data?.addSubIssue?.subIssue?.number === 4, short(add.json, 300));
  const read = await gql("ines", `query{repository(owner:"ines",name:"${N}"){issue(number:1){subIssues(first:10){nodes{number}} subIssuesSummary{total completed}} child:issue(number:4){parent{number}}}}`);
  const d = read.json?.data?.repository;
  check("subIssues, subIssuesSummary and parent agree", JSON.stringify(d?.issue?.subIssues?.nodes?.map((x: any) => x.number)) === "[3,4]" && d?.issue?.subIssuesSummary?.total === 2 && d?.child?.parent?.number === 1, short(d, 300));
  const rm = await gql("ines", "mutation($p:ID!,$c:ID!){removeSubIssue(input:{issueId:$p,subIssueId:$c}){issue{number}}}", { p: issue[1].node_id, c: issue[4].node_id });
  check("removeSubIssue takes it off", rm.json?.data?.removeSubIssue?.issue?.number === 1 && JSON.stringify(await subs(1)) === "[3]", { said: short(rm.json, 200), now: await subs(1) });
});

await part("MCP", async () => {
  const u = await tool("ines", "update_issue", { repo: R, number: 5, parent: 1 }, 300);
  check("update_issue parent: 1 puts #5 under #1", !u.error && (await parentOf(5)) === 1, { said: short(u.text, 200), parent: await parentOf(5) });
  const i = await tool("ines", "issue", { repo: R, number: 5 }, 300);
  check("issue names its parent", JSON.stringify(i.data).includes('"parent"') && /"parent":\{?[^}]*1/.test(JSON.stringify(i.data)), short((i.data as any).issue?.parent ?? (i.data as any).parent, 200));
  const off = await tool("ines", "update_issue", { repo: R, number: 5, parent: null }, 300);
  check("parent: null takes it off", !off.error && (await parentOf(5)) === 404, { said: short(off.text, 200), parent: await parentOf(5) });
});

await part("gh", async () => {
  say("  gh:", gh("--version").out.split("\n")[0]);
  const a = gh("issue", "edit", "4", "--parent", "1");
  check("gh issue edit --parent", a.ok && (await parentOf(4)) === 1, short(a.out, 200));
  const b = gh("issue", "edit", "1", "--add-sub-issue", "2");
  check("gh issue edit --add-sub-issue", b.ok && (await parentOf(2)) === 1, short(b.out, 200));
  const c = gh("issue", "edit", "1", "--remove-sub-issue", "2");
  check("gh issue edit --remove-sub-issue", c.ok && (await parentOf(2)) === 404, short(c.out, 200));
  const e = gh("issue", "edit", "4", "--remove-parent");
  check("gh issue edit --remove-parent", e.ok && (await parentOf(4)) === 404, short(e.out, 200));
  const v = gh("issue", "view", "1");
  say("  gh issue view 1:", short(v.out, 400));
});

done();

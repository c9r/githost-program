// "Update branch" and "Rebase instead" used by someone who may push but isn't an administrator (collab.md's
// pull request row; work-pages' a291aecc73): a walk for githost's scripts/look.ts. mara makes a repository whose
// main must be up to date to merge, wren (push) opens two pull requests, main moves on, and wren updates one by
// merge and the other by rebase, from the merge box. Needs wren in the demo's sign-in list.
//
//   node scripts/look.ts --walk <this file>
import { join } from "node:path";
import { pathToFileURL } from "node:url";

export default async function walk(w: any): Promise<void> {
  const { base, check, seed } = w;
  // On a shared server (update-branch-shared.ts), its owner and a writer it already has.
  const R = `${w.owner ?? "mara"}/${w.repo ?? "update-check"}`;
  const rest = async (method: string, path: string, body?: unknown, token: string = seed.token): Promise<any> => {
    const r = await fetch(base + path, {
      method,
      headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
    const t = await r.text();
    if (!r.ok) throw new Error(`${method} ${path}: ${r.status} ${t.slice(0, 300)}`);
    return t === "" ? null : JSON.parse(t);
  };
  const put = (path: string, text: string, branch: string, token?: string) =>
    rest("PUT", `/api/v3/repos/${R}/contents/${path}`, { message: `Write ${path}`, branch, content: Buffer.from(text).toString("base64") }, token);

  await rest("POST", "/api/v3/user/repos", { name: R.split("/")[1], private: false, auto_init: true });
  const writer: string = w.writer?.login ?? "wren";
  let wren: { token: string; session: string };
  if (w.writer !== undefined) wren = w.writer;
  else {
    await rest("POST", "/api/v3/admin/users", { login: "wren", name: "Wren" });
    const { url } = await rest("POST", "/api/admin/signin/links", { login: "wren" }, seed.session);
    const { signInByLink } = await import(pathToFileURL(join(process.cwd(), "tests/signin/claim.ts")).href);
    wren = await signInByLink(base, url, "wren", "wren");
  }
  const invitation = await rest("PUT", `/api/v3/repos/${R}/collaborators/${writer}`, { permission: "push" });
  if (invitation?.id !== undefined) await rest("PATCH", `/api/v3/user/repository_invitations/${invitation.id}`, undefined, wren.token);
  await rest("PUT", `/api/v3/repos/${R}/branches/main/protection`, {
    required_status_checks: { strict: true, contexts: [] },
    enforce_admins: false,
    required_pull_request_reviews: null,
    restrictions: null,
  });

  const main = await rest("GET", `/api/v3/repos/${R}/git/ref/heads/main`);
  const pulls: number[] = [];
  for (const name of ["notes", "plans"]) {
    await rest("POST", `/api/v3/repos/${R}/git/refs`, { ref: `refs/heads/${name}`, sha: main.object.sha }, wren.token);
    await put(`${name}.md`, `# ${name}\n`, name, wren.token);
    pulls.push((await rest("POST", `/api/v3/repos/${R}/pulls`, { title: `Add ${name}`, head: name, base: "main" }, wren.token)).number);
  }
  await put("CHANGELOG.md", "# Changes\n", "main");

  const context = await w.context.browser().newContext({ viewport: { width: 1440, height: 900 } });
  await context.addCookies([{ name: "githost_session", value: wren.session, url: base }]);
  const page = await context.newPage();
  w.opened?.(page);
  page.setDefaultTimeout(30_000);
  const box = async () => (await page.locator("main").first().innerText()).replace(/\s+/g, " ");
  const head = async (n: number) => (await rest("GET", `/api/v3/repos/${R}/pulls/${n}`)).head.sha as string;
  const has = async (n: number, path: string) => (await rest("GET", `/api/v3/repos/${R}/compare/main...${(await rest("GET", `/api/v3/repos/${R}/pulls/${n}`)).head.ref}`)).behind_by === 0 && path !== "";

  for (const [n, method] of [[pulls[0]!, "Update branch"], [pulls[1]!, "Rebase instead"]] as const) {
    const at = `${writer}, #${n}, ${method}`;
    try {
      await page.goto(`${base}/${R}/pull/${n}`);
      const before = await box();
      check(`${at}: the merge box says it's behind main`, /Behind main|behind/i.test(before), before.slice(before.search(/Behind|behind/), before.search(/Behind|behind/) + 200));
      const button = page.getByRole("button", { name: method });
      check(`${at}: offered to someone who may push and isn't an administrator`, (await button.count()) > 0);
      if (method === "Update branch") await w.shot("update-branch-offered");
      const was = await head(n);
      await Promise.all([page.waitForLoadState("load"), button.first().click()]);
      await page.waitForTimeout(1500);
      await page.reload();
      const after = await box();
      const now = await head(n);
      check(`${at}: the head moved and the branch has main's change`, now !== was && (await has(n, "CHANGELOG.md")), { was: was.slice(0, 10), now: now.slice(0, 10) });
      check(`${at}: the box no longer says it's behind`, !/Behind main/.test(after), after.slice(0, 400));
      const commits = await rest("GET", `/api/v3/repos/${R}/pulls/${n}/commits`);
      const merged = commits.some((c: any) => c.parents.length > 1);
      check(`${at}: ${method === "Update branch" ? `by a merge commit by ${writer}` : "replayed, with no merge commit"}`, method === "Update branch" ? merged && commits.some((c: any) => c.parents.length > 1 && new RegExp(writer, "i").test(`${c.author?.login ?? ""} ${c.commit.author.name}`)) : !merged, commits.map((c: any) => [c.commit.message.split("\n")[0], c.parents.length, c.author?.login ?? c.commit.author.name]));
      await w.shot(`${method === "Update branch" ? "update" : "rebase"}-done`);
    } catch (e) {
      check(`${at}: stopped`, false, { at: page.url().replace(base, ""), why: e instanceof Error ? e.message.slice(0, 300) : "no reason given" });
    }
  }
  await context.close();
}

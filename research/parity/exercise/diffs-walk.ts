// Hiding whitespace in a pull request's files (githost/githost#294 part 1, main 3e0b07a19f…e5706abfef), and a
// pull request whose fork was deleted (020dd99a17, 6c3fb6a4a2, d4e4387440). A walk for walk-here.ts, as ines.
//
// Whitespace: rhea/gw-back pull request 3, a whitespace-only change, read as rhea (it's private, so
// tokenOf("rhea") signs in a second browser), and a public pull request of mara's own with a spacing-only
// change beside a real one, read as mara and signed out. ?w=1 and the page's control: signed in it's a
// checkbox that posts to /-/diff-view and is remembered; signed out it's a link that flips ?w.
// The header's words for a deleted fork's pull request are 9c818a4f62's.
// Deleted fork: rhea forks mara's public repository, changes a file on a branch and opens a pull request to
// mara's; rhea deletes the fork. Then the pull request's REST (head.repo, head_not_copied), its timeline's
// head_ref_deleted, its files and commits, and the page's header, merge box and timeline, as mara.
export default async function walk(w: any): Promise<void> {
  const { base, check, seed, page } = w;
  const mara = seed.token as string;
  const rhea = w.tokenOf("rhea") as string;
  const R = "mara/diffs-walk", F = "rhea/diffs-walk";
  const short = (x: unknown, n = 300) => (typeof x === "string" ? x : JSON.stringify(x) ?? "").replace(/\s+/g, " ").slice(0, n);
  const pause = () => new Promise((r) => setTimeout(r, 700));
  const call = async (token: string | null, method: string, path: string, body?: unknown) => {
    await pause();
    const r = await fetch(`${base}${path}`, { method, headers: { ...(token ? { authorization: `Bearer ${token}` } : {}), accept: "application/json", "content-type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body) });
    const t = await r.text();
    let json: any = t;
    try { json = JSON.parse(t); } catch { /* text */ }
    return { status: r.status, json };
  };
  const put = (token: string, repo: string, path: string, content: string, branch: string, sha?: string) =>
    call(token, "PUT", `/api/v3/repos/${repo}/contents/${path}`, { message: `Change ${path}`, content: Buffer.from(content).toString("base64"), branch, ...(sha ? { sha } : {}) });
  const shaOf = async (token: string, repo: string, path: string, ref: string) => (await call(token, "GET", `/api/v3/repos/${repo}/contents/${path}?ref=${ref}`)).json?.sha;
  const body = async (p: any) => (await p.locator("main").innerText().catch(async () => p.locator("body").innerText())).replace(/\s+/g, " ");
  const ONLY = "Only whitespace changed in this file.";

  // A public repository of mara's with two files, and a pull request changing one's spacing and the other's words.
  check("made the repository", (await call(mara, "POST", "/api/v3/user/repos", { name: "diffs-walk", private: false, auto_init: true })).status === 201);
  await put(mara, R, "spacing.ts", "export const a = 1;\nexport const b = 2;\n", "main");
  await put(mara, R, "words.md", "The first draft.\n", "main");
  const main = (await call(mara, "GET", `/api/v3/repos/${R}/git/ref/heads/main`)).json?.object?.sha;
  await call(mara, "POST", `/api/v3/repos/${R}/git/refs`, { ref: "refs/heads/tidy", sha: main });
  await put(mara, R, "spacing.ts", "export const a  =  1;\n\texport const b = 2;\n", "tidy", await shaOf(mara, R, "spacing.ts", "tidy"));
  await put(mara, R, "words.md", "The second draft.\n", "tidy", await shaOf(mara, R, "words.md", "tidy"));
  const pr = await call(mara, "POST", `/api/v3/repos/${R}/pulls`, { title: "Tidy the spacing", head: "tidy", base: "main" });
  check("opened the pull request", pr.status === 201, pr.status);
  const n = pr.json?.number;

  // As mara, signed in: the checkbox, and ?w=1.
  await page.goto(`${base}/${R}/pull/${n}/files`);
  let t = await body(page);
  check("signed in: both files show, with the spacing's lines", t.includes("spacing.ts") && t.includes("words.md") && !t.includes(ONLY), short(t.match(/spacing\.ts.{0,120}/)?.[0]));
  const box = page.getByLabel("Hide whitespace");
  check("signed in: Hide whitespace is a checkbox, unticked", (await box.count()) === 1 && !(await box.isChecked()), await box.count());
  await w.shot("diffs-shown", true);
  await Promise.all([page.waitForURL(/[?&]w=1/), box.check()]);
  t = await body(page);
  check("ticked: the address says ?w=1, the spacing-only file says so, and words.md keeps its change", t.includes(ONLY) && t.includes("second draft"), { url: page.url(), near: short(t.match(/spacing\.ts.{0,120}/)?.[0]) });
  await w.shot("diffs-hidden", true);
  await page.goto(`${base}/${R}/pull/${n}/files`);
  check("remembered: the same page without ?w still hides it", (await body(page)).includes(ONLY) && (await page.getByLabel("Hide whitespace").isChecked()));
  await Promise.all([page.waitForLoadState("load"), page.getByLabel("Hide whitespace").uncheck()]);
  await page.waitForTimeout(800);
  check("unticked: the spacing's lines are back", !(await body(page)).includes(ONLY), page.url());
  await page.goto(`${base}/${R}/pull/${n}/files?w=1`);
  check("?w=1 in the address alone hides it", (await body(page)).includes(ONLY));
  await page.goto(`${base}/${R}/pull/${n}/files`);
  check("and wasn't remembered from the address", !(await body(page)).includes(ONLY));

  // Signed out: a link that flips ?w.
  const out = await w.context.browser().newContext({ viewport: { width: 1440, height: 900 } });
  const op = await out.newPage();
  await op.goto(`${base}/${R}/pull/${n}/files`);
  const link = op.getByRole("link", { name: "Hide whitespace" });
  check("signed out: Hide whitespace is a link, with no checkbox", (await link.count()) === 1 && (await op.getByLabel("Hide whitespace").count()) === 0, { links: await link.count() });
  await Promise.all([op.waitForURL(/[?&]w=1/), link.click()]);
  check("signed out: following it hides the spacing", (await body(op)).includes(ONLY), op.url());
  const back = op.getByRole("link", { name: "Show whitespace" });
  check("and offers Show whitespace back", (await back.count()) === 1);
  await out.close();

  // rhea/gw-back pull request 3, whitespace only, as rhea.
  const rc = await w.context.browser().newContext({ viewport: { width: 1440, height: 900 } });
  await rc.addCookies([{ name: "githost_session", value: rhea, url: base }]);
  const rp = await rc.newPage();
  const g = await rp.goto(`${base}/rhea/gw-back/pull/3/files`);
  const before = await body(rp);
  await rp.goto(`${base}/rhea/gw-back/pull/3/files?w=1`);
  const after = await body(rp);
  // #3 re-indents a file inside a new `if (ready) { … }` and changes one call: hidden, the re-indented lines
  // stay as context and only the real changes are marked.
  const counts = (t: string) => (/steps\.ts\s*\+(\d+)\s*−(\d+)/.exec(t) ?? []).slice(1).map(Number);
  check("rhea/gw-back #3, as rhea: ?w=1 marks only the real changes, so its counts drop", g?.status() === 200 && counts(after).length === 2 && counts(after)[0] < counts(before)[0] && counts(after)[1] < counts(before)[1] && /if \(ready\)/.test(after), { status: g?.status(), before: counts(before), after: counts(after) });
  await rp.screenshot({ path: `${process.env.TMPDIR}/walks/gw-back-3-hidden.png`, fullPage: true }).catch(() => {});
  await rc.close();

  // A pull request from a fork that's then deleted.
  const fork = await call(rhea, "POST", `/api/v3/repos/${R}/forks`, {});
  check("rhea forks it", fork.status === 202 || fork.status === 201, fork.status);
  for (let i = 0; i < 10 && (await call(rhea, "GET", `/api/v3/repos/${F}`)).status !== 200; i++) await new Promise((r) => setTimeout(r, 2000));
  const fmain = (await call(rhea, "GET", `/api/v3/repos/${F}/git/ref/heads/main`)).json?.object?.sha;
  await call(rhea, "POST", `/api/v3/repos/${F}/git/refs`, { ref: "refs/heads/rhea-note", sha: fmain });
  await put(rhea, F, "words.md", "rhea's draft.\n", "rhea-note", await shaOf(rhea, F, "words.md", "rhea-note"));
  const fp = await call(rhea, "POST", `/api/v3/repos/${R}/pulls`, { title: "rhea's draft", head: "rhea:rhea-note", base: "main" });
  check("rhea opens a pull request from the fork", fp.status === 201, short(fp.json, 200));
  const m = fp.json?.number;
  const del = await call(rhea, "DELETE", `/api/v3/repos/${F}`);
  check("rhea deletes the fork", del.status === 204, del.status);
  await new Promise((r) => setTimeout(r, 3000));
  const got = (await call(mara, "GET", `/api/v3/repos/${R}/pulls/${m}`)).json;
  check("REST: head.repo is null, the ref kept", got?.head?.repo === null && got?.head?.ref === "rhea-note", { repo: got?.head?.repo, ref: got?.head?.ref, not_copied: got?.head_not_copied, gone: got?.head?.gone });
  const tl = (await call(mara, "GET", `/api/v3/repos/${R}/issues/${m}/timeline`)).json;
  const events = Array.isArray(tl) ? tl.map((e: any) => e.event) : tl;
  check("the timeline has head_ref_deleted", Array.isArray(events) && events.includes("head_ref_deleted"), events);
  const files = await call(mara, "GET", `/api/v3/repos/${R}/pulls/${m}/files`);
  const commits = await call(mara, "GET", `/api/v3/repos/${R}/pulls/${m}/commits`);
  check("its files and commits answer, or say why not (200 or 409)", [200, 409].includes(files.status) && [200, 409].includes(commits.status), { files: files.status, commits: commits.status, said: short(files.status === 409 ? files.json : "", 200) });
  await page.goto(`${base}/${R}/pull/${m}`);
  t = await body(page);
  check("the header says it's from an unknown repository", /from an unknown repository/.test(t), short(t.slice(0, 300)));
  check("the timeline says the head's repository was deleted, and its commits are kept", /deleted the repository this pull request's head came from/.test(t), short(t.match(/.{0,80}deleted the repository.{0,80}/)?.[0]));
  const mb = await page.locator("[data-head-not-copied]").innerText().catch(() => "");
  say(`  the merge box's row about the fork: ${short(mb, 200) || "none (its commits were copied)"}`);
  await w.shot("deleted-fork", true);

  function say(...a: unknown[]) { console.log(...a); }
}

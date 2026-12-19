// A parity check by use, not for main: the merge box as a repository's administrator sees it when the rule doesn't
// include administrators (`enforce_admins: false`), with a required check missing, a review missing and the branch
// behind. It should say what isn't met, offer Update branch, refuse a plain merge, merge only past a checkbox, and
// say on the page and the timeline who skipped what. Then a rule with no reviews shouldn't ask for an approver.
// Only on repositories it makes. For scripts/look.ts, on githost main a291aecc73 or later.
import type { Walk } from "./look.ts";

export default async function walk(w: Walk): Promise<void> {
  const { page, base: B, check, shot } = w;
  const t = Date.now().toString(36);
  const pause = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));
  // What the server answers is printed as it came, so it stays unknown-shaped here.
  const api = async (method: string, path: string, body?: unknown): Promise<{ status: number; json: any }> => {
    if (method !== "GET") await pause(900);
    const r = await fetch(B + path, { method, headers: { authorization: `Bearer ${w.seed.token}`, "content-type": "application/json" }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
    const text = await r.text();
    try { return { status: r.status, json: JSON.parse(text) }; } catch { return { status: r.status, json: text.slice(0, 200) }; }
  };
  const box = async (): Promise<string> => (await page.locator("#merge").innerText()).replace(/\s+/g, " ");
  const part = async (name: string, f: () => Promise<void>): Promise<void> => {
    console.log(`\n## ${name}`);
    try { await f(); } catch (e) { check(`${name}: ran to its end`, false, String(e).slice(0, 300)); await shot(`stopped-${name.replace(/\W+/g, "-")}`).catch(() => undefined); }
  };
  page.setDefaultTimeout(30_000);
  const b64 = (s: string): string => Buffer.from(s).toString("base64");
  /** A repository with a pull request from `side`, which main has moved past. */
  const setup = async (name: string, rule: unknown): Promise<{ own: string; R: string; n: number }> => {
    const made = await api("POST", "/api/v3/user/repos", { name, auto_init: true });
    const own = String(made.json.full_name), R = `/api/v3/repos/${own}`;
    const head = (await api("GET", `${R}/git/ref/heads/main`)).json.object.sha;
    await api("POST", `${R}/git/refs`, { ref: "refs/heads/side", sha: head });
    await api("PUT", `${R}/contents/side.txt`, { message: "On the side", content: b64("side\n"), branch: "side" });
    await api("PUT", `${R}/contents/main.txt`, { message: "Main moves on", content: b64("main\n") });
    const set = await api("PUT", `${R}/branches/main/protection`, rule);
    check(`${name}: the rule is set`, set.status === 200, set.status);
    const p = await api("POST", `${R}/pulls`, { title: "Side change", head: "side", base: "main" });
    await pause(4000);
    return { own, R, n: Number(p.json?.number) };
  };

  await part("an administrator the rule doesn't include", async () => {
    const { own, R, n } = await setup(`bypass-${t}`, {
      required_status_checks: { strict: true, contexts: ["build"] },
      enforce_admins: false,
      required_pull_request_reviews: { required_approving_review_count: 1 },
      restrictions: null,
    });
    const rest = (await api("GET", `${R}/pulls/${n}`)).json;
    console.log("REST says:", rest.mergeable_state, JSON.stringify(rest.merge_blockers ?? []).slice(0, 400));
    await page.goto(`${B}/${own}/pull/${n}`);
    await page.locator("#merge").waitFor();
    await shot("admin-before");
    const said = await box();
    console.log("merge box:", said.slice(0, 900));
    check("the headline isn't Ready to merge", !/Ready to merge|All requirements are met/.test(said), said.slice(0, 160));
    check("it names the missing check", /build/.test(said), said.slice(0, 300));
    check("it names the missing approval", /approv|review/i.test(said), said.slice(0, 300));
    check("it offers Update branch", await page.getByRole("button", { name: "Update branch" }).isVisible());
    const tick = page.locator('input[name="bypass"]');
    const go = page.getByRole("button", { name: "Bypass the rule and merge" });
    check("merging past the rule needs a checkbox and its own button", (await tick.count()) === 1 && (await go.count()) === 1, [await tick.count(), await go.count()]);
    check("no plain Merge button stands beside it", (await page.locator("#merge").getByRole("button", { name: /^(Merge pull request|Confirm merge|Create a merge commit)$/ }).count()) === 0);

    // The checkbox is required: take that away, as a form posted by hand would, and press without it.
    await tick.evaluate((el: HTMLInputElement) => { el.required = false; });
    await go.click();
    await page.waitForLoadState("load");
    await shot("admin-unticked");
    const after = (await api("GET", `${R}/pulls/${n}`)).json;
    check("pressed without the checkbox, nothing merges", after.merged !== true, [after.state, after.merged]);
    console.log("the page then says:", (await box()).slice(0, 400));

    await page.goto(`${B}/${own}/pull/${n}`);
    const before = (await api("GET", `${R}/pulls/${n}`)).json.head.sha;
    await page.getByRole("button", { name: "Update branch" }).click();
    await page.waitForLoadState("load");
    await pause(3000);
    const moved = (await api("GET", `${R}/pulls/${n}`)).json.head.sha;
    check("Update branch moves the head", moved !== before, [String(before).slice(0, 8), String(moved).slice(0, 8)]);
    await shot("admin-updated");

    await page.goto(`${B}/${own}/pull/${n}`);
    await page.locator('input[name="bypass"]').check();
    await shot("admin-ticked");
    await page.getByRole("button", { name: "Bypass the rule and merge" }).click();
    await page.waitForLoadState("load");
    await pause(2000);
    const done = (await api("GET", `${R}/pulls/${n}`)).json;
    check("ticked, it merges", done.merged === true, [done.state, done.merged]);
    await page.goto(`${B}/${own}/pull/${n}`);
    await shot("admin-merged", true);
    const merged = await box();
    console.log("merged box:", merged.slice(0, 500));
    check("the merged box says the rule was bypassed and what was skipped", /bypass/i.test(merged) && /build|approv|review/i.test(merged), merged.slice(0, 300));
    const ev = (await api("GET", `${R}/issues/${n}/events`)).json;
    const m = Array.isArray(ev) ? ev.find((e: any) => e.event === "merged") : undefined;
    check("the merged event names what was skipped", m?.bypass?.skipped?.length > 0, m?.bypass ?? ev);
    // Activity, not the timeline, carries it after the merge (with the merged box above).
    await page.goto(`${B}/activity`);
    await shot("activity");
    const act = (await page.locator("main").innerText()).replace(/\s+/g, " ");
    check("Activity says the rule was skipped", /bypass|rule skipped|skipp/i.test(act), act.match(/[^.]{0,80}(bypass|skipp)[^.]{0,120}/i)?.[0] ?? act.slice(0, 200));
  });

  await part("a rule with no reviews", async () => {
    const { own, n } = await setup(`noreview-${t}`, {
      required_status_checks: { strict: false, contexts: ["build"] },
      enforce_admins: true,
      required_pull_request_reviews: null,
      restrictions: null,
    });
    await page.goto(`${B}/${own}/pull/${n}`);
    await page.locator("#merge").waitFor();
    await shot("no-review-rule");
    const said = await box();
    console.log("merge box:", said.slice(0, 600));
    check("it doesn't ask for someone other than the author", !/other than the author/i.test(said), said.match(/[^.]{0,60}other than the author[^.]{0,80}/i)?.[0]);
    check("it names the missing check", /build/.test(said));
    check("nothing offers to skip a rule that includes administrators", (await page.locator('input[name="bypass"]').count()) === 0);
  });

  await page.setViewportSize({ width: 390, height: 844 });
  await shot("no-review-rule-390", true);
}

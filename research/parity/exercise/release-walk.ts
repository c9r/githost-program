// A parity check by use, not for main: releases from their pages, as a person would. The empty list, a new release
// with Preview, a draft a stranger can't see, a second person's save refused with both texts shown, publishing with
// a new tag, editing, deleting with the tag kept; then a new file's Preview as its name ends in `.md` or doesn't.
// Only on a repository it makes. For scripts/look.ts or a stand-in, on githost main 30c0596262 or later.
import type { Walk } from "./look.ts";

export default async function walk(w: Walk): Promise<void> {
  const { page, base: B, check, shot } = w;
  const t = Date.now().toString(36);
  const pause = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));
  // What the server answers is printed as it came, so it stays unknown-shaped here.
  const api = async (method: string, path: string, body?: unknown, token: string | null = w.seed.token): Promise<{ status: number; json: any }> => {
    if (method !== "GET") await pause(900);
    const r = await fetch(B + path, { method, headers: { "content-type": "application/json", ...(token === null ? {} : { authorization: `Bearer ${token}` }) }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
    const text = await r.text();
    try { return { status: r.status, json: JSON.parse(text) }; } catch { return { status: r.status, json: text.slice(0, 200) }; }
  };
  const says = async (): Promise<string> => (await page.locator("main").innerText()).replace(/\s+/g, " ");
  const part = async (name: string, f: () => Promise<void>): Promise<void> => {
    console.log(`\n## ${name}`);
    try { await f(); } catch (e) { check(`${name}: ran to its end`, false, String(e).slice(0, 300)); await shot(`stopped-${name.replace(/\W+/g, "-")}`).catch(() => undefined); }
  };
  const press = async (name: string, value: string): Promise<void> => {
    await Promise.all([page.waitForLoadState("load"), page.locator(`button[name="${name}"][value="${value}"]:not([aria-hidden="true"])`).first().click()]);
    await page.waitForLoadState("load");
  };
  page.setDefaultTimeout(30_000);
  const made = await api("POST", "/api/v3/user/repos", { name: `releases-${t}`, auto_init: true, private: false });
  const own = String(made.json.full_name), R = `/api/v3/repos/${own}`;
  const other = await api("POST", "/api/v3/user/agents", { name: `releaser-${t}` });
  const theirs = String(other.json.token);
  await api("PUT", `${R}/collaborators/${encodeURIComponent(String(other.json.login))}`, { permission: "push" });
  const byTag = async (tag: string): Promise<any> => ((await api("GET", `${R}/releases?per_page=50`)).json as any[]).find((r) => r.tag_name === tag);

  await part("the empty list, and a draft", async () => {
    await page.goto(`${B}/${own}/releases`);
    await shot("empty");
    check("the empty list offers Draft a new release", /Draft a new release/.test(await says()), (await says()).slice(0, 200));
    await page.getByText("Draft a new release").first().click();
    await page.locator("#rel-tag").waitFor();
    await page.locator("#rel-tag").fill(`v1.0-${t}`);
    await page.locator("#rel-name").fill("First release");
    await page.locator('textarea[name="body"]').fill("## What's in it\n\nThe **first** one.\n");
    await press("view", "preview");
    await shot("preview", true);
    check("Preview renders the notes", (await page.locator("main strong").filter({ hasText: "first" }).count()) > 0);
    await press("view", "edit");
    check("and Edit brings the text back", (await page.locator('textarea[name="body"]').inputValue()).includes("The **first** one."));
    await press("do", "draft");
    await shot("draft-saved");
    const d = await byTag(`v1.0-${t}`);
    check("Save draft made a draft", d?.draft === true, d === undefined ? "none" : [d.draft, d.name]);
    const signedOut = await api("GET", `${R}/releases`, undefined, null);
    check("a stranger doesn't see the draft", Array.isArray(signedOut.json) && !signedOut.json.some((r: any) => r.tag_name === `v1.0-${t}`), signedOut.json);
    const page2 = await fetch(`${B}/${own}/releases`);
    check("nor on the page, signed out", !(await page2.text()).includes("First release"), page2.status);
  });

  await part("two people edit the same release", async () => {
    const d = await byTag(`v1.0-${t}`);
    await page.goto(`${B}/${own}/releases`);
    await page.getByRole("link", { name: /Edit/ }).first().click();
    await page.locator('textarea[name="body"]').waitFor();
    await page.locator('textarea[name="body"]').fill("Mine: the first one, by the page.\n");
    const their = await api("PATCH", `${R}/releases/${d.id}`, { body: "Theirs: changed meanwhile.\n" }, theirs);
    check("the other's change is taken meanwhile", their.status === 200, their.status);
    await press("do", "draft");
    await shot("two-edits", true);
    const words = await says();
    const now = await byTag(`v1.0-${t}`);
    check("the second save is refused, and nobody's text is lost", String(now.body).startsWith("Theirs") && (await page.locator('textarea[name="body"]').inputValue()).startsWith("Mine"), [String(now.body).slice(0, 30)]);
    check("the page shows the other's text beside mine", words.includes("Theirs: changed meanwhile"), words.match(/[^.]{0,80}Theirs[^.]{0,80}/)?.[0]);
  });

  await part("publish, with a new tag", async () => {
    await page.goto(`${B}/${own}/releases`);
    await page.getByRole("link", { name: /Edit/ }).first().click();
    await page.locator('textarea[name="body"]').waitFor();
    await page.locator('textarea[name="body"]').fill("Published from the page.\n");
    await press("do", "publish");
    await shot("published", true);
    const p = await byTag(`v1.0-${t}`);
    check("it's published", p?.draft === false, p === undefined ? "none" : [p.draft, p.body]);
    const tag = await api("GET", `${R}/git/ref/tags/v1.0-${t}`);
    check("its tag was made", tag.status === 200, tag.status);
    const shown = await (await fetch(`${B}/${own}/releases`)).text();
    check("a stranger sees it now", shown.includes("First release"));
    const target = (await says()).match(/refs\/heads\/main/);
    console.log("  .. the page shows refs/heads/main:", target !== null);
  });

  await part("edit, then delete keeping the tag", async () => {
    await page.goto(`${B}/${own}/releases`);
    await page.getByRole("link", { name: /Edit/ }).first().click();
    await page.locator("#rel-name").fill("First release, renamed");
    await press("do", "update");
    check("Update release saved the name", (await byTag(`v1.0-${t}`))?.name === "First release, renamed");
    await page.goto(`${B}/${own}/releases/tag/v1.0-${t}`);
    await page.getByRole("link", { name: "Delete" }).click();
    await page.waitForLoadState("load");
    await shot("delete-asks");
    check("Delete asks first", (await byTag(`v1.0-${t}`)) !== undefined && /Delete the release/.test(await says()), (await says()).match(/Delete[^.]{0,80}\?/)?.[0]);
    await page.getByRole("button", { name: /Delete release/ }).click();
    await page.waitForLoadState("load");
    check("it's gone", (await byTag(`v1.0-${t}`)) === undefined);
    check("and its tag is kept", (await api("GET", `${R}/git/ref/tags/v1.0-${t}`)).status === 200);
    await shot("deleted");
  });

  await part("a reader is offered nothing", async () => {
    await api("POST", `${R}/releases`, { tag_name: `v2-${t}`, name: "Second" });
    const html = await (await fetch(`${B}/${own}/releases`)).text();
    check("signed out, no Draft or Edit", !/Draft a new release|aria-label="Edit /.test(html));
  });

  await part("a new file's Preview", async () => {
    await page.goto(`${B}/${own}/edit?ref=main&path=&new=1`);
    const tabs = page.locator('button[name="view"][value="preview"]');
    await page.locator("#fe-name").fill("docs/rota.md");
    await pause(400);
    const md = await tabs.isVisible();
    await page.locator("#fe-name").fill("docs/rota.txt");
    await pause(400);
    const txt = await tabs.isVisible();
    await page.locator("#fe-name").fill("docs/rota.md");
    await pause(400);
    check("Preview shows for .md and not for .txt", md && !txt, [md, txt]);
    const message = await page.locator('input[name="message"], #fe-message').first().getAttribute("placeholder").catch(() => null);
    console.log("  .. the message offered:", message);
    await shot("new-md", true);
  });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${B}/${own}/releases/new`);
  await shot("new-390", true);
}

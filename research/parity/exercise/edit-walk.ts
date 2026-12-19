// A parity check by use, not for main: editing, creating and uploading files from a repository's pages, as a
// person would, on a repository this run makes. Needs githost main 4a6091c89d or later. For scripts/look.ts.
import type { Page } from "playwright-core";
import type { Walk } from "./look.ts";

export default async function walk(w: Walk): Promise<void> {
  const { page, context, base: B, check, shot } = w;
  const t = Date.now().toString(36);
  const pause = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));
  // What the server answers is printed as it came, so it stays unknown-shaped here.
  const api = async (method: string, path: string, body?: unknown, token = w.seed.token): Promise<{ status: number; json: any }> => {
    if (method !== "GET") await pause(900);
    const r = await fetch(B + path, { method, headers: { authorization: `Bearer ${token}`, "content-type": "application/json" }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
    const text = await r.text();
    try { return { status: r.status, json: JSON.parse(text) }; } catch { return { status: r.status, json: text.slice(0, 200) }; }
  };
  const part = async (name: string, f: () => Promise<void>): Promise<void> => {
    console.log(`\n## ${name}`);
    try { await f(); } catch (e) { check(`${name}: ran to its end`, false, String(e).slice(0, 300)); await shot(`stopped-${name.replace(/\W+/g, "-")}`).catch(() => undefined); }
  };
  page.setDefaultTimeout(30_000);
  // Leaving with unsaved text asks first, as it should: say yes, and note that it asked.
  let asked = 0;
  page.on("dialog", (d) => { asked++; void d.accept(); });
  const made = await api("POST", "/api/v3/user/repos", { name: `edits-${t}`, auto_init: true });
  const own = String(made.json.full_name);
  const R = `/api/v3/repos/${own}`;
  const b64 = (s: string): string => Buffer.from(s).toString("base64");
  const put = async (path: string, text: string, token?: string): Promise<number> => {
    const now = await api("GET", `${R}/contents/${path}`);
    return (await api("PUT", `${R}/contents/${path}`, { message: `Change ${path}`, content: b64(text), ...(now.status === 200 ? { sha: now.json.sha } : {}) }, token)).status;
  };
  const read = async (path: string, ref = "main"): Promise<string | null> => {
    const r = await api("GET", `${R}/contents/${path}?ref=${encodeURIComponent(ref)}`);
    return r.status === 200 ? Buffer.from(String(r.json.content), "base64").toString() : null;
  };
  const says = async (p: Page = page): Promise<string> => (await p.locator("main").innerText()).replace(/\s+/g, " ");
  const go = page.locator("[data-commit-go]");
  const text = page.locator("#fe-content");
  const edit = async (path: string): Promise<void> => { await page.goto(`${B}/${own}/edit?ref=main&path=${encodeURIComponent(path)}`); await text.waitFor(); };
  const lines = "one\ntwo\nthree\nfour\nfive\nsix\nseven\neight\nnine\nten\n";
  await put("notes.txt", lines);
  // A second writer, with a token of its own.
  const other = await api("POST", "/api/v3/user/agents", { name: `second-${t}` });
  const login = String(other.json.login);
  const theirs = String(other.json.token);
  await api("PUT", `${R}/collaborators/${encodeURIComponent(login)}`, { permission: "push" });

  await part("edit a file on its branch", async () => {
    await page.goto(`${B}/${own}/blob?ref=main&path=notes.txt`);
    await shot("file-page");
    const pencil = page.locator('a[href*="/edit?"]').first();
    check("the file's page has a pencil", (await pencil.count()) === 1);
    await pencil.click();
    await text.waitFor();
    await text.fill(lines.replace("two", "two, edited"));
    await page.locator("#summary").fill("Edit a line from the page");
    await shot("editor", true);
    await go.click();
    await page.waitForLoadState("load");
    check("the edit is on main", (await read("notes.txt"))?.includes("two, edited") === true);
    const c = await api("GET", `${R}/commits/main`);
    check("as one commit by the person, with their message", c.json.commit?.message === "Edit a line from the page", [c.json.author?.login, c.json.commit?.message]);
    await shot("edited");
  });

  await part("edit to a new branch", async () => {
    await edit("notes.txt");
    await text.fill(lines.replace("three", "three, proposed"));
    await page.locator('input[name="target"][value="branch"]').check();
    await page.locator("#new_branch").fill("from-an-edit");
    await go.click();
    await page.waitForLoadState("load");
    check("the edit is on the new branch", (await read("notes.txt", "from-an-edit"))?.includes("three, proposed") === true);
    check("and not on main", (await read("notes.txt"))?.includes("proposed") === false);
    console.log("  .. lands on", page.url().replace(B, ""));
    await shot("proposed", true);
  });

  await part("two people, different lines", async () => {
    await put("notes.txt", lines);
    await edit("notes.txt");
    await text.fill(lines.replace("one", "one, mine"));
    check("the other's change is taken meanwhile", (await put("notes.txt", lines.replace("ten", "ten, theirs"), theirs)) === 200);
    await go.click();
    await page.waitForLoadState("load");
    const now = await read("notes.txt");
    check("both edits are there", now?.includes("one, mine") === true && now.includes("ten, theirs"), now);
    console.log("  .. the page says:", (await says()).slice(0, 320));
  });

  await part("two people, the same line", async () => {
    await put("notes.txt", lines);
    await edit("notes.txt");
    await text.fill(lines.replace("five", "five, mine"));
    await put("notes.txt", lines.replace("five", "five, theirs"), theirs);
    await go.click();
    await page.waitForLoadState("load");
    const kept = await text.inputValue();
    check("nobody's text is written over", (await read("notes.txt"))?.includes("five, theirs") === true);
    // The editor keeps this person's words where both changed; the notice above it shows the other's beside them.
    const notice = (await says());
    check("the editor keeps mine, and the notice shows theirs beside it", kept.includes("five, mine") && notice.includes("five, theirs"), [kept.split("\n")[4], notice.match(/[^.]{0,80}five, theirs[^.]{0,40}/)?.[0]]);
    await shot("same-line", true);
    await text.fill(lines.replace("five", "five, settled"));
    await go.click();
    await page.waitForLoadState("load");
    check("settling it commits what was settled", (await read("notes.txt")) === lines.replace("five", "five, settled"));
  });

  await part("a draft outlasts leaving the page", async () => {
    await edit("notes.txt");
    await text.fill(`${lines}a draft line\n`);
    await pause(1500);
    asked = 0;
    await page.goto(`${B}/${own}`);
    console.log("  .. leaving asked first:", asked > 0);
    await edit("notes.txt");
    await pause(800);
    check("coming back, the text is there", (await text.inputValue()).includes("a draft line"));
    check("and the page says so", await page.locator("[data-draft-notice]").isVisible());
    await shot("draft");
    await page.locator("[data-draft-discard]").click();
    await pause(500);
    check("Discard it puts the file's text back", !(await text.inputValue()).includes("a draft line"));
  });

  await part("create a file", async () => {
    await page.goto(`${B}/${own}/tree?ref=main&path=`);
    await page.getByText("Add file", { exact: true }).first().click();
    await shot("add-file");
    await page.getByText("Create new file").first().click();
    await text.waitFor();
    await page.locator("#fe-name").fill("docs/guide/first.md");
    await text.fill("# First\n\nMade **from the page**.\n");
    // Preview is offered only where the editor opened on a Markdown file's name: say whether a new one has it.
    console.log("  .. a new file named .md offers Preview:", (await page.locator('button[name="view"][value="preview"]').count()) > 0);
    await Promise.all([page.waitForURL((u) => !u.pathname.endsWith("/edit")), go.click()]);
    check("a new file, in folders that weren't there", (await read("docs/guide/first.md"))?.startsWith("# First") === true, page.url().replace(B, ""));
    await page.goto(`${B}/${own}/edit?ref=main&path=&new=1`);
    await page.locator("#fe-name").fill("notes.txt");
    await text.fill("over the old one");
    await go.click();
    await page.waitForLoadState("load");
    check("a name that's taken is refused, and the text kept", (await says()).includes("already a file at") && (await text.inputValue()) === "over the old one");
    await shot("name-taken");
  });

  await part("upload files", async () => {
    await page.goto(`${B}/${own}/upload?ref=main&path=`);
    await page.locator("#up-files").setInputFiles([
      { name: "a.txt", mimeType: "text/plain", buffer: Buffer.from("uploaded a\n") },
      { name: "b.bin", mimeType: "application/octet-stream", buffer: Buffer.from([0, 1, 2, 255]) },
      { name: "notes.txt", mimeType: "text/plain", buffer: Buffer.from("replaced by an upload\n") },
    ]);
    await pause(800);
    console.log("  .. before committing it says:", (await says()).slice(0, 500));
    await shot("upload", true);
    await Promise.all([page.waitForURL(/done=/), go.click()]);
    check("all three landed, one replacing a file", (await read("a.txt")) === "uploaded a\n" && (await read("notes.txt")) === "replaced by an upload\n" && (await read("b.bin")) !== null);
    await page.goto(`${B}/${own}/upload?ref=main&path=`);
    await page.locator("#up-files").setInputFiles([{ name: "big.txt", mimeType: "text/plain", buffer: Buffer.alloc(1_200_000, "x") }]);
    await pause(800);
    console.log("  .. over 1 MiB it says:", (await says()).slice(0, 500));
    await shot("upload-too-big", true);
    await go.click();
    await pause(1500);
    check("a file over 1 MiB isn't committed", (await read("big.txt")) === null);
  });

  await part("a Markdown file's preview", async () => {
    await edit("docs/guide/first.md");
    await text.fill("# First\n\nPreviewed **from the page**.\n");
    await page.locator('button[name="view"][value="preview"]').click();
    await page.waitForLoadState("load");
    await shot("preview", true);
    check("Preview renders the Markdown", (await page.locator(".fe-preview strong").innerText().catch(() => "")) === "from the page");
    await page.locator('button[name="view"][value="edit"]').click();
    await page.waitForLoadState("load");
    check("and Edit brings the text back", (await text.inputValue()).includes("Previewed"));
  });

  await part("a file over 1 MiB, opened to edit", async () => {
    // REST refuses a file this size (413), so it goes in by git, as a person's push would.
    const { execFileSync } = await import("node:child_process");
    const { mkdtempSync, writeFileSync } = await import("node:fs");
    const { tmpdir } = await import("node:os");
    const { join } = await import("node:path");
    const dir = mkdtempSync(join(tmpdir(), "large-")), ask = join(dir, "askpass.sh");
    writeFileSync(ask, `#!/bin/sh\ncase "$1" in Username*) echo x;; *) echo "${w.seed.token}";; esac\n`, { mode: 0o700 });
    const git = (...a: string[]): string => execFileSync("git", ["-c", "user.name=walk", "-c", "user.email=walk@example.invalid", ...a], { cwd: dir, encoding: "utf8", env: { ...process.env, GIT_ASKPASS: ask, GIT_TERMINAL_PROMPT: "0" }, stdio: ["ignore", "pipe", "pipe"] });
    git("clone", "-q", `${B}/${own}.git`, "c");
    writeFileSync(join(dir, "c", "large.txt"), "y\n".repeat(600_000));
    git("-C", "c", "add", "large.txt"); git("-C", "c", "commit", "-qm", "A large file"); git("-C", "c", "push", "-q", "origin", "HEAD:main");
    console.log("  .. pushed by git:", (await read("large.txt")) !== null);
    await page.goto(`${B}/${own}/blob?ref=main&path=large.txt`);
    console.log("  .. its page has a pencil:", (await page.locator('a[href*="/edit?"]').count()) > 0);
    await page.goto(`${B}/${own}/edit?ref=main&path=large.txt`);
    console.log("  .. the editor says:", (await says()).slice(0, 320));
    await shot("edit-too-big");
  });

  await part("at 390", async () => {
    await page.setViewportSize({ width: 390, height: 844 });
    await edit("docs/guide/first.md");
    check("the editor fits a phone", !(await page.evaluate("document.documentElement.scrollWidth > innerWidth")));
    await shot("editor-390", true);
    await page.goto(`${B}/${own}/upload?ref=main&path=`);
    await shot("upload-390", true);
    await page.setViewportSize({ width: 1440, height: 900 });
  });

  await part("someone who can't write, and an archived repository", async () => {
    await api("PATCH", R, { private: false });
    const browser = context.browser();
    if (browser === null) throw new Error("no browser");
    const out = await (await browser.newContext()).newPage();
    await out.goto(`${B}/${own}/blob?ref=main&path=notes.txt`);
    check("signed out, a public file has no pencil", (await out.locator('a[href*="/edit?"]').count()) === 0);
    await out.goto(`${B}/${own}/tree?ref=main&path=`);
    check("nor a folder Add file", (await out.getByText("Add file", { exact: true }).count()) === 0);
    await out.goto(`${B}/${own}/edit?ref=main&path=notes.txt`);
    check("and the editor's address asks for sign-in", new URL(out.url()).pathname.startsWith("/signin"), new URL(out.url()).pathname);
    await out.context().close();
    // The agent reads it now and can't write: its own token opens the pages, if a page takes one.
    await api("DELETE", `${R}/collaborators/${encodeURIComponent(login)}`);
    const there = await browser.newContext();
    await there.addCookies([{ name: "githost_session", value: theirs, url: B }]);
    const reader = await there.newPage();
    const r = await reader.goto(`${B}/${own}/edit?ref=main&path=notes.txt`);
    console.log("  .. a reader who is signed in, at the editor's address:", r?.status(), new URL(reader.url()).pathname);
    check("which shows them no editor", (await reader.locator("#fe-content").count()) === 0);
    await there.close();
    await edit("notes.txt");
    await text.fill("typed before it was archived\n");
    await api("PATCH", R, { archived: true });
    await go.click();
    await page.waitForLoadState("load");
    check("archived while typing: refused, and the text kept", (await read("notes.txt")) !== "typed before it was archived\n" && (await text.inputValue()).startsWith("typed before"));
    console.log("  .. it says:", (await says()).slice(0, 320));
    await shot("archived-while-typing");
    await page.goto(`${B}/${own}/blob?ref=main&path=notes.txt`);
    check("archived: a file has no pencil", (await page.locator('a[href*="/edit?"]').count()) === 0);
  });
}

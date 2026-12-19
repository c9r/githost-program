// The wiki's last pieces (githost/githost#276, main 53a355dab8 or later): a page name over 255 bytes refused
// over MCP and by git push; saving a page unchanged makes no commit; agents' `search` finds a repository's wiki
// pages, and nothing for someone who can't read it. ines owns a private repository and writes its wiki; rhea
// has no role there. Tokens for ines and rhea come first: agent-kit.ts. `NAME=` names the run.
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { B, check, done, part, rest, say, short, tokenOf, tool } from "./agent-kit.ts";

const N = process.env.NAME ?? `pf-wl-${Math.floor(Date.now() / 1000) % 100000}`;
const R = `ines/${N}`;
const word = `zebrafinch${N.replace(/[^a-z0-9]/g, "")}`;
const long = `${"x".repeat(256)}.md`;
let first = "", blob = "";

await part("setup", async () => {
  const r = await rest("ines", "POST", "/api/v3/user/repos", { name: N, private: true, auto_init: true });
  check("made the repository", r.status === 201, r.status);
  const s = await tool("ines", "save_wiki_page", { repo: R, page: "Home.md", content: `# Home\n\nThe ${word} nests here.\n`, base: null }, 300);
  check("started the wiki", !s.error, short(s.text));
  first = String((s.data as any).commit ?? "");
  blob = String((s.data as any).blob ?? "");
});

await part("a page name over 255 bytes", async () => {
  const s = await tool("ines", "save_wiki_page", { repo: R, page: long, content: "Too long.\n", base: null }, 300);
  check("MCP: refused with 422", s.error && /422/.test(s.text) && /255/.test(s.text), short(s.text, 300));
  const s2 = await tool("ines", "save_wiki_page", { repo: R, page: `notes/${"y".repeat(256)}/Page.md`, content: "Too long a folder.\n", base: null }, 300);
  check("MCP: a folder's name over 255 bytes is refused too", s2.error && /255/.test(s2.text), short(s2.text, 300));
  // git push, with the token in a header rather than the URL.
  const dir = mkdtempSync(join(process.env.TMPDIR!, "wl-"));
  const git = (...a: string[]) => execFileSync("git", ["-c", `http.extraHeader=Authorization: Bearer ${tokenOf("ines")}`, "-c", "gc.auto=0", ...a], { cwd: dir, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  try {
    git("clone", "-q", `${B}/${R}.wiki.git`, "w");
    const w = join(dir, "w");
    const g = (...a: string[]) => execFileSync("git", ["-C", w, "-c", `http.extraHeader=Authorization: Bearer ${tokenOf("ines")}`, "-c", "gc.auto=0", "-c", "user.name=ines", "-c", "user.email=ines@example.com", ...a], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
    // No file system here takes a 256-byte name either, so the page goes straight into git's index.
    writeFileSync(join(w, "short.md"), "Too long.\n");
    const oid = g("hash-object", "-w", "short.md").trim();
    g("update-index", "--add", "--cacheinfo", `100644,${oid},${long}`);
    g("commit", "-qm", "A page with too long a name");
    let said = "";
    let ok = false;
    try { g("push", "-q", "origin", "HEAD"); ok = true; } catch (e: any) { said = String(e.stderr ?? e.message); }
    check("git push: refused", !ok, short(said.replace(/x{20,}/g, "x…"), 400));
    const listed = async () => ((await tool("ines", "wiki_pages", { repo: R }, 200)).data as any).pages?.map((p: any) => String(p.path)) ?? [];
    const named = (l: string[]) => l.map((p) => p.replace(/x{20,}/, "x…"));
    const pages = await listed();
    check("and the wiki still lists only Home", JSON.stringify(pages) === JSON.stringify(["Home.md"]), named(pages));
    if (ok) {
      // A page with too long a name is there: moved to a shorter one by git, then deleted, each pushed.
      g("pull", "-q", "--ff-only", "origin", "HEAD");
      g("update-index", "--add", "--cacheinfo", `100644,${oid},Shorter.md`);
      g("update-index", "--force-remove", long);
      g("commit", "-qm", "Move the long page to a shorter name");
      let moved = true, why = "";
      try { g("push", "-q", "origin", "HEAD"); } catch (e: any) { moved = false; why = String(e.stderr ?? e.message); }
      const after = await listed();
      check("the long page moves to a shorter name by git push", moved && after.includes("Shorter.md") && !after.some((p) => p.length > 255), { why: short(why, 200), pages: named(after) });
      g("update-index", "--add", "--cacheinfo", `100644,${oid},${long}`);
      g("commit", "-qm", "The long page again");
      try { g("push", "-q", "origin", "HEAD"); } catch { /* said above */ }
      g("update-index", "--force-remove", long);
      g("commit", "-qm", "Delete the long page");
      let deleted = true;
      try { g("push", "-q", "origin", "HEAD"); } catch (e: any) { deleted = false; why = String(e.stderr ?? e.message); }
      const last = await listed();
      check("and a long page is deleted by git push", deleted && !last.some((p) => p.length > 255), { why: short(why, 200), pages: named(last) });
    }
  } catch (e: any) {
    check("git clone and push ran", false, short(String(e.stderr ?? e.message), 300));
  }
});

await part("saving a page unchanged", async () => {
  const s = await tool("ines", "save_wiki_page", { repo: R, page: "Home.md", content: `# Home\n\nThe ${word} nests here.\n`, base: blob }, 300);
  const d = s.data as any;
  const head = String(((await tool("ines", "log", { repo: `${R}.wiki` }, 100)).data as any).commits?.[0]?.oid ?? "");
  check("no new commit, and it says so", !s.error && d.unchanged === true && String(d.commit) === head, short({ unchanged: d.unchanged, commit: String(d.commit).slice(0, 10), head: head.slice(0, 10) }));
  const log = await tool("ines", "log", { repo: `${R}.wiki` }, 100);
  check("the wiki's log has no new commit", String((log.data as any).commits?.[0]?.oid) === head, short((log.data as any).commits?.length));
});

await part("search", async () => {
  // The index can be behind a fresh repository: asked again for up to a minute.
  let s = await tool("ines", "search", { repo: R, query: word }, 400);
  const behind = (x: any) => x?.index_behind === true || x?.wiki?.index_behind === true;
  for (let i = 0; i < 12 && behind(s.data); i++) {
    await new Promise((r) => setTimeout(r, 10_000));
    s = await tool("ines", "search", { repo: R, query: word }, 400);
  }
  const wiki = (s.data as any).wiki;
  check("ines: search's wiki finds Home", JSON.stringify(wiki ?? {}).includes("Home"), short(wiki ?? s.text, 300));
  let s2 = await tool("ines", "search", { repo: `${R}.wiki`, query: word }, 400);
  for (let i = 0; i < 6 && behind(s2.data); i++) {
    await new Promise((r) => setTimeout(r, 10_000));
    s2 = await tool("ines", "search", { repo: `${R}.wiki`, query: word }, 400);
  }
  say("  still behind after waiting:", behind(s.data), behind(s2.data));
  check("ines: searching owner/name.wiki finds it too", JSON.stringify(s2.data).includes("Home"), short(s2.data, 300));
  for (const repo of [R, `${R}.wiki`]) {
    const o = await tool("rhea", "search", { repo, query: word }, 400);
    const none = await tool("rhea", "search", { repo: `ines/${N}-nowhere${repo.endsWith(".wiki") ? ".wiki" : ""}`, query: word }, 400);
    check(`rhea, with no role: ${repo.endsWith(".wiki") ? "owner/name.wiki" : "the repository"} finds nothing, as for one that isn't there`, o.error && !o.text.includes(word) && o.text.replaceAll(`${N}-nowhere`, N) === none.text, short({ here: o.text, nowhere: none.text }, 400));
  }
});

done();

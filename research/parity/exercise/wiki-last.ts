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
let first = "";

await part("setup", async () => {
  const r = await rest("ines", "POST", "/api/v3/user/repos", { name: N, private: true, auto_init: true });
  check("made the repository", r.status === 201, r.status);
  const s = await tool("ines", "save_wiki_page", { repo: R, path: "Home.md", content: `# Home\n\nThe ${word} nests here.\n` }, 300);
  check("started the wiki", !s.error, short(s.text));
  first = String((s.data as any).commit ?? "");
});

await part("a page name over 255 bytes", async () => {
  const s = await tool("ines", "save_wiki_page", { repo: R, path: long, content: "Too long.\n" }, 300);
  check("MCP: refused with 422", s.error && /422/.test(s.text) && /255/.test(s.text), short(s.text, 300));
  const s2 = await tool("ines", "save_wiki_page", { repo: R, path: `notes/${"y".repeat(256)}/Page.md`, content: "Too long a folder.\n" }, 300);
  check("MCP: a folder's name over 255 bytes is refused too", s2.error && /255/.test(s2.text), short(s2.text, 300));
  // git push, with the token in a header rather than the URL.
  const dir = mkdtempSync(join(process.env.TMPDIR!, "wl-"));
  const git = (...a: string[]) => execFileSync("git", ["-c", `http.extraHeader=Authorization: Bearer ${tokenOf("ines")}`, "-c", "gc.auto=0", ...a], { cwd: dir, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  try {
    git("clone", "-q", `${B}/${R}.wiki.git`, "w");
    const w = join(dir, "w");
    const g = (...a: string[]) => execFileSync("git", ["-C", w, "-c", `http.extraHeader=Authorization: Bearer ${tokenOf("ines")}`, "-c", "gc.auto=0", "-c", "user.name=ines", "-c", "user.email=ines@example.com", ...a], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
    writeFileSync(join(w, long), "Too long.\n");
    g("add", "-A");
    g("commit", "-qm", "A page with too long a name");
    let said = "";
    let ok = false;
    try { g("push", "-q", "origin", "HEAD"); ok = true; } catch (e: any) { said = String(e.stderr ?? e.message); }
    check("git push: refused", !ok, short(said.replace(/x{20,}/g, "x…"), 400));
    const pages = await tool("ines", "wiki_pages", { repo: R }, 300);
    check("and the wiki still lists only Home", JSON.stringify(((pages.data as any).pages ?? []).map((p: any) => p.name ?? p.title ?? p.path)).includes("Home") && !pages.text.includes("xxxxxxxxxx"), short(pages.text, 200));
  } catch (e: any) {
    check("git clone and push ran", false, short(String(e.stderr ?? e.message), 300));
  }
  say("  An existing page with a name that long can't be made here to delete or move: every way in refuses it.");
});

await part("saving a page unchanged", async () => {
  const s = await tool("ines", "save_wiki_page", { repo: R, path: "Home.md", content: `# Home\n\nThe ${word} nests here.\n` }, 300);
  const d = s.data as any;
  check("no new commit, and it says so", !s.error && d.unchanged === true && String(d.commit) === first, short({ unchanged: d.unchanged, commit: String(d.commit).slice(0, 10), first: first.slice(0, 10) }));
  const log = await tool("ines", "log", { repo: `${R}.wiki` }, 300);
  check("the wiki's log has one commit", ((log.data as any).commits ?? []).length === 1, short(log.text, 200));
});

await part("search", async () => {
  const s = await tool("ines", "search", { repo: R, query: word }, 400);
  const wiki = (s.data as any).wiki;
  check("ines: search's wiki finds Home", JSON.stringify(wiki ?? {}).includes("Home"), short(wiki ?? s.text, 300));
  const s2 = await tool("ines", "search", { repo: `${R}.wiki`, query: word }, 400);
  check("ines: searching owner/name.wiki finds it too", JSON.stringify(s2.data).includes("Home"), short(s2.data, 300));
  for (const repo of [R, `${R}.wiki`]) {
    const o = await tool("rhea", "search", { repo, query: word }, 400);
    const none = await tool("rhea", "search", { repo: `ines/${N}-nowhere${repo.endsWith(".wiki") ? ".wiki" : ""}`, query: word }, 400);
    check(`rhea, with no role: ${repo.endsWith(".wiki") ? "owner/name.wiki" : "the repository"} finds nothing, as for one that isn't there`, o.error && !o.text.includes(word) && o.text.replaceAll(`${N}-nowhere`, N) === none.text, short({ here: o.text, nowhere: none.text }, 400));
  }
});

done();

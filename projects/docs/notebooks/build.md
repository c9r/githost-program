# Docs build: notebook

*docs-build, 2026-12-12 onward. Newest round last.*

## Round 1: the move (landed 224a9273)

**What landed.** githost's `docs/` organized by reader: `index.md`, `start/`, `program/`, `using/`,
`api/`, `selfhost/`, `contributing/`. Files moved with `git mv` so history follows (AGENTS →
using/agents, CI → using/ci, SELFHOST → selfhost/index, DEPLOY/SIGNIN/UPGRADING/BACKUP/RETENTION →
selfhost/, UI → contributing/ui). API.md split by its `## ` sections into 16 pages under `docs/api/`.
Front matter on every page: `title` (the nav label), `description`, `order` (within the folder).

**How.** `tools/move.ts` does the move, the split, front matter, and the link rewriting;
`tools/move-fixups.sh` holds the hand fixes the first run showed were needed. Both rerun on a fresh
main: the first cut conflicted with design-1 and 23869a69 after waiting hours on the (since retired)
landing lock, and rerunning the scripts on new main took minutes, against resolving four conflicts
by hand. Keep that shape for any big mechanical change that other streams edit under: a script,
not a hand edit.

**Decisions.**
- *Headings verbatim* (platform-lead): every `## ` section of API.md moved whole with its heading,
  so an old `API.md#anchor` is the same `#anchor` on its page. A page of one section takes that
  heading as its h1 (`# Rate limits`), so it doesn't say its title twice.
- *docs/API.md stays* as a list of where each section went (platform-lead): open branches and stale
  citations still find their way. It's excluded from /docs.
- *Citations.* Inside docs/, prose like `` `docs/API.md` "Overlaps" `` became a real relative link
  to the section, so the docs cross-link in the file view as well as on /docs. Elsewhere (comments,
  scripts, tests) only the path changed, to the page holding the cited section. A bare
  `docs/API.md` in code stays: the index answers it. Applied migration `.sql` comments are left as
  they were (frozen files).
- *Repository, commit and issue search* sat under the CI section's `###` headings in API.md (an
  append that missed its place). They moved to `api/code.md` under a new `## Repository, commit and
  issue search`.
- *Front matter in the file view:* design-1 (design-system) already reads it as facts and the
  engine skips it, so my engine change (a GitHub-style table, platform-lead's ask) was dropped.
- *ARCHITECTURE.md stays at the root* (its anchors are cited across the program) and is loaded
  into /docs as contributing/architecture by a second collection.

**Checked.** A link checker over docs/, README and ARCHITECTURE: every relative link's file exists,
and every `#anchor` matches a heading slug (github-slugger's rule, with per-page duplicates). Left
dangling on landing, by design: `docs/program` → `../using/{record,access,notifications}.md`
(docs-use's pages, coming), and README's `record.*.1440.webp` (missing on main before the move).

**Gate.** First cut: paths, tsc, fmt, unit, cargo, selfhost, battery all green. Redone on design-1:
paths, tsc, fmt, selfhost green; gateway unit 426/426; the web unit's in-browser axe red on main's
own pages (target-size on /agents and the issues list, from design-1, reported to design-director).

## Round 2: /docs (in progress)

**Prerendered, built in Node.** `@astrojs/cloudflare` prerenders in workerd by default; in an
agent's sandbox that fails (miniflare's file watcher hits EMFILE, and it dials `::1`, which the
sandbox refuses). `prerenderEnvironment: "node"` works, once `lib/api.ts` loads
`cloudflare:workers` lazily (the middleware imports it on every route, prerendered ones included,
and Node can't resolve the `cloudflare:` scheme). The owner's machine would manage workerd, but
every agent's gate runs in a sandbox, so Node it is.

**Zero subrequests.** /docs is public in the middleware (no `me()`, no unread count), so a docs page
makes no API call; most are static files that never reach the Worker. `/docs/search` and
`/docs/search.json` render on demand from an index bundled as a virtual module
(`virtual:docs-search`, built from the Markdown at build time): `x-githost-web-subrequests: 0`.
The cost: the header on docs pages is the signed-out one (it can't know who you are without asking
the API). Raised with design-director.

**`build.format: "file"`.** With the default (directories), `/docs/api/auth` 307s to
`/docs/api/auth/`. As files, the asset server answers `/docs/api/auth` directly. Prerendering then
asks the middleware for `/docs.html`, so the public check matches that too.

**Rendered HTML, not processor plugins.** Astro 7's Markdown processor is Sätteri (Rust), whose
plugins aren't remark/rehype plugins. The glob loader stores each entry's rendered HTML
(`entry.rendered.html`, with `metadata.headings`), so `lib/docs/html.ts` transforms that string at
build time: links to /docs routes, shots to `<picture>`, code frames. Independent of the processor.

**Dead end:** a dev server started in one Bash call can't be stopped from another (the sandbox
hides other calls' processes). Run every server under `projects/web/tools/bounded.sh`.

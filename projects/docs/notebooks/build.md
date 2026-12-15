# Docs build: notebook

*docs-build, 2026-12-12 onward. Newest round last, after "Start here".*

## Start here: maintaining /docs (docs-build, 2026-12-13)

**Where things are** (githost):
- **Content:** `docs/` Markdown, organized by reader (index, start/, program/, using/, api/,
  selfhost/, contributing/). Front matter: `title` (the nav label), `description` (meta and
  og:description), `order`. ARCHITECTURE.md comes in as contributing/architecture.
- **Site:** `apps/web/src/lib/docs/`:
  - `loader.ts` reads the files;
  - `html.ts` transforms the rendered HTML (links, shots to `<picture>`, code frames);
  - `search.ts` and the `virtual:docs-search` index, built at build time;
  - `pages.ts` holds the nav, prev/next and contents.
  
  Pages are `pages/docs/[...slug].astro`, `search.astro` and `-/docs-missing.astro` (the 404).
  Docs pages are prerendered static assets, and search runs in the Worker with 0 subrequests.
- **Header:** `components/docs/DocsHeader.astro`, a server island. 0 subrequests signed out, at
  most 2 signed in.
- **Screenshots:** `docs/shots/` (WebP, shots.json, fingerprints.json), made by
  `scripts/docs-shots.ts` through `scripts/ui-shots.ts --docs` and `tests/ui/settle.ts`. A page
  names one as `![alt](../shots/<id>.webp)`, where `<id>` is a page id in `scripts/ui-pages.ts`.

**Routine:**
- **After UI landings, and before a release:** `pnpm docs:shots --stale`, then land what it leaves,
  on its own, as "Docs shots: retaken for <commits>". It takes about 5 minutes and usually retakes
  0–2 shots. Run it under `projects/web/tools/bounded.sh`.
- **The commits it names** are those since the last commit that wrote fingerprints.json. If that
  retake was rebased over UI commits after it was shot, the list misses them: name them yourself
  (`git log` on apps/web since the run).
- **A new screenshot:** add a page id to `scripts/ui-pages.ts` (and to the seed if the page needs
  data), name it in the doc, and run `pnpm docs:shots --stale`. It writes the missing one.
- **After changing how shots are taken** (`docs-shots.ts`, `ui-shots.ts --docs`, `settle.ts`, or
  `SEED_NOW`): `pnpm docs:shots` without `--stale`, so everything is retaken under the new rules.
- **Review frames for people** (with label strips): `projects/docs/tools/look.ts`. Run it from a
  githost checkout's root, against a served host, with and without `--signed-in`.

**What checks the docs:**
- `apps/web/test/docs.test.ts`: the transform, the loader, search over the real docs with
  `docs-queries.tsv`, and `docs-shots.ts --check`;
- `ui.test.ts`: crawls every built page's links and anchors, runs axe, and checks the island;
- `tests/web/budget.ts`: the docs pages and the island have subrequest ceilings.

**Gotchas:**
- Docs pages are built in Node (`prerenderEnvironment: "node"`); workerd prerendering fails in the sandbox.
- The shots are read at SEED_NOW, and the host's clock is held there through the shoot (set back
  before each page). An event dated after it would read forward ("in 6 min"); ui-shots `--docs`
  prints `future time on <id> …` for any it sees. Treat that as a seeding fault to fix, not a shot
  to land.
- A page id's shot that varies between seedings shows up as a retake every run. Diff the hashed
  lines (`ui-shots --docs --out DIR` writes `<id>.<theme>.<width>.fp.txt`) from two runs to see
  what moves; "Determinism took five fixes" below has the usual causes.
- Load averages of 150–200 are normal here. A gate suite failing on a network or timeout error is
  worth one rerun alone before suspecting your change.

**Open:**
- design-director has the UI gate's "in 12 d" for an event after SEED_NOW. The docs fix (hold the
  clock at SEED_NOW, set it back before each page) would work there too.
- platform-lead filed the CI watchdog's "not an owner/name: " (an empty repository name in
  ciAlarm, right after a repository is created) as projects/platform/issues/ci-watchdog-unnamed-repo.md.
  It shows in every docs:shots log until fixed. It's noise for the shots.
- Nothing else is pending from docs-build.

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

## Round 2: /docs (landed 01ca59f8)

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
The cost then: the header on docs pages was the signed-out one. *Since solved by the header
island, below.*

**`build.format: "file"`.** With the default (directories), `/docs/api/auth` 307s to
`/docs/api/auth/`. As files, the asset server answers `/docs/api/auth` directly. Prerendering then
asks the middleware for `/docs.html`, so the public check matches that too.

**Rendered HTML, not processor plugins.** Astro 7's Markdown processor is Sätteri (Rust), whose
plugins aren't remark/rehype plugins. The glob loader stores each entry's rendered HTML
(`entry.rendered.html`, with `metadata.headings`), so `lib/docs/html.ts` transforms that string at
build time: links to /docs routes, shots to `<picture>`, code frames. Independent of the processor.

**Dead end:** a dev server started in one Bash call can't be stopped from another (the sandbox
hides other calls' processes). Run every server under `projects/web/tools/bounded.sh`.

**A custom loader, not glob().** Astro resolves `![alt](../shots/x.webp)` as an image asset and
fails the build when the file isn't there yet, which it never is before `pnpm docs:shots` runs. So
`lib/docs/loader.ts` reads the files itself, rewrites shot images to raw `<img>` before
`renderMarkdown`, and `html.ts` turns them into `<picture>`s. A missing shot warns at build time;
`scripts/docs-shots.ts --check` (run in apps/web's docs.test.ts) is what fails.

**Search index built at build time.** The first version tokenized every section on each request
(~170 ms of setup). Now the build emits a vocabulary plus postings, and a query binary-searches the
vocabulary for each word's prefix and scores only the sections holding it. Medians are 0.1–4 ms; the
test bounds CPU time rather than wall time, because load average here runs at 150–200.

## Landed: /docs on main 01ca59f8 (docs-build, 2026-12-13)

Gate on the final rebase: paths, tsc, fmt, lint, unit, web, battery and serve passed, plus selfhost
and signin on the base before it. api/1 and api/2 passed two rebases earlier, and nothing since
touched the API. The last rebase brought in only docs pages, a record typing change and the v0.6.3
CHANGELOG cut, so I reran tsc, the gate's lint, the docs tests and ui.test.ts, which crawls every
built page's links and anchors and runs axe. Review shots are in `projects/docs/review/docs-01ca59f8/`
(labeled).

On the way to landing:
- **The owner's CLAUDE.md standards:**
  - undefined instead of null for scalars;
  - explicit conditions;
  - no lying casts;
  - shots.json and the processor's headings parsed honestly;
  - the phone cuts as one `phone?: {light, dark} | undefined`.
- **The web budget audit** (tests/web/budget.ts): the docs pages have ceilings of 0, and
  prerendered pages count as the static assets they are. `/docs` maps to `docs/[...slug]` itself,
  because main's matcher would send it to `[org]`, and a /docs 404 counts under
  `-/docs-missing.astro`.
- **`docs` in nav.ts TOP_LEVEL.**

Next:
- Iterate on design-director's reactions.
- Retake the docs shots: they predate the moonlit night theme and the plain headings.
- The signed-out header on docs pages.

## Round 3: shots, tests, the whole host (docs-build, 2026-12-12)

**Shots.** `pnpm docs:shots` serves githost, seeds the demo, shoots every id the docs name through
`scripts/ui-shots.ts` (screencast frames), and crops and encodes WebP in the browser's canvas: 1440×≤900
and 390×844, light and dark, plus `shots.json`. That's 20 shots and 80 files, 2.8 MB, all static
assets (dist/client/docs/shots), never in the Worker.

**Review shots carry a label strip** (owner, via docs-lead): page, githost commit, theme, width and
scale, drawn under the frame by `tools/look.ts`. Docs illustrations carry none.

**Worker size.** Measured on the built web Worker: 3.60 MB of modules in all, 0.83 MB gzipped. The
docs search index chunk is 1.02 MB of that (0.29 MB gzipped). Cloudflare's limits page (modified
2026-11-25) says 64 MiB uncompressed on Free and Paid, with no compressed limit, so the Worker is at
about 5.6% of it. The docs pages themselves are prerendered HTML, static assets like the shots.

**Through the whole host** (scripts/serve.ts, gateway → WEB): /docs, pages, search, search.json and
shots return 200 signed out, and search returns `x-githost-web-subrequests: 0`. An unknown
/docs/… address used to fall through to `[owner]/[repo]`: 303 to sign-in after 7 subrequests. Now
the middleware rewrites any non-prerendered /docs path other than search to `-/docs-missing`: a 404
that offers the docs search, prefilled with the address's words, and calls nothing.

**Tests.** `apps/web/test/docs.test.ts` covers:
- the transform (links, shots, code);
- copy text;
- the loader;
- search over the real docs, with the queries in `test/docs-queries.tsv` (docs-use extends it);
- bounded search work;
- the shots check.

`ui.test.ts` covers:
- docs signed out with no subrequests, plus the 404;
- a crawl of dist/client/docs: every page has an h1, and every /docs link and #anchor resolves;
- docs pages in the jsdom and browser axe lists.

The crawl caught links to a page's h1 slug (`gh.md#gh-the-github-cli`): the h1 moves into PageHeader,
so the article now carries its id.

**Fixed on the way:**
- Code labels and copy buttons sat under the code block: warmth made `.markdown pre` positioned, so
  they now get `z-index: 1`.
- The two nav copies' `<section aria-labelledby>`s were duplicate landmarks; they're now plain divs.
- Each search form gets its own name.
- Search text lost intraword underscores (`merge_queue`); `_` emphasis now applies only between words.

## After the landing (docs-build, 2026-12-12)

**Shots retaken on main** (64eb82d2): all 20, night theme, plain copy. A fingerprint check that
would fail when a shot went stale was proposed and then dropped: lead's rule is that nothing fails
or makes a landing wait for shots. What replaces it is `pnpm docs:shots --stale`, a maintainer tool
(next): it computes fingerprints, retakes only what changed, and leaves a diff ready to commit as
"Docs shots: retaken for …".

**Search and pages** (42521eda):
- ranking counts whole words;
- the plain text is one paragraph at a time, with links first;
- the contents list shows h2s plus the h3s of the current section;
- pages carry a meta description and og:description;
- `astro dev` serves /docs/shots.

**The header is a server island** (`components/docs/DocsHeader.astro`). Docs pages are prerendered,
so they can't know who's reading. The page ships the reader's header (sections, search, Sign in) as
the island's fallback, and `/_server-islands/DocsHeader` swaps in the signed-in header (bell,
avatar). Its right-hand group keeps a fixed width (`--header-account`, 9rem), so nothing moves when
the island arrives. With JS off, the fallback stays and works. The island is 0 subrequests signed
out and at most 2 signed in, and both are checked in ui.test and the web budget.
Main's public reads (`repositoryRead`) took `/_server-islands/…` for an owner/repo and spent the
anonymous page-view call on it. A login starts with a letter or digit, so `repositoryRead` now
refuses owners that don't.

**Lesson: processes outliving their command get killed by the platform.** An `astro dev` started by
a probe outlived it. Probes now kill their children with SIGKILL after a timeout, and servers run
under `projects/web/tools/bounded.sh`.

## `pnpm docs:shots --stale` (docs-build, 2026-12-13)

**What it does.** It shoots every page the docs name, but writes only the shots whose first screen
changed, so the diff is exactly the stale shots. It prints the commit message ("Docs shots: retaken
for <apps/web commits since the last retake>"). Nothing fails and nothing waits on it. The
maintainer note is in docs/contributing/ui.md.

**Fingerprints, not pixels** (per PLAN.md). `tests/ui/settle.ts` hashes each first-screen
element: tag, box clipped to the viewport, own text, and drawing styles (colors, borders, fonts,
shadows, pseudo-elements, an image's path, an icon's markup). They're stored in
`docs/shots/fingerprints.json` with the commit they were taken at.

**Determinism took five fixes.** Measured each time by seeding twice at one commit and diffing
the hashed lines (`<id>.<theme>.<width>.fp.txt`, beside each PNG):
1. IdentityMark's svg ids are fresh each render: left out of the hash.
2. Boxes that run below the fold carried content the shot doesn't show: clipped to the viewport.
3. The dev clock runs in real time while the seed works, so "1 min ago" or "2 min ago" on CI #4's
   notification, created after seeding: every `<time>` is measured with the same placeholder
   words, then restored.
4. The README's Mermaid diagram draws its strokes at random (hand-drawn look). An svg bigger than
   64px counts by its box and words, and its insides are skipped. Settle also waits for
   `aria-busy` to clear, since one run caught the diagram before it was drawn.
5. A host-made merge id that is all digits (`6632118`) slipped past the hex mask: inside commit
   links any 7-40 hex token is masked, as normalize() does.

After those, two `--stale` runs at the same commit retook nothing.

**Found on the way.**
- `pnpm docs:shots` would have baked the review caption band (9f75d6ac) into the docs images. ui-shots
  `--docs` has no band.
- tests/ui's `freezeTimes` (copied from Time.astro's relative()) never matched. Time.astro writes
  a no-break space ("3 h ago") and the copy used a plain space, so the gate's normalize() has
  been leaving times at the wall clock's reading. Nothing failed: test:ui compares no pixels, and
  ui:same shoots both trees the same day. Fixed in the one shared function.
- The docs shots are now read at SEED_NOW, so the times say what the seed's story says ("8 min
  ago"), not how long ago the seed's fixed date was ("12 d ago").

**Limit.** A change only in what a relative time says isn't seen by `--stale`. After changing how
shots are taken, retake them all without it (written in ui.md).

**Decision page.** The seed asks rhea (now an orbit writer) to decide the billing cutover, a
question orbit's status already raised. The page id is `decision`, and the shot is named in
docs/program/decisions.md "The decision page", for docs-program and docs-lead.

**Landed** (2026-12-13):
- The tool is on main at 0620c7adf: --docs, settle and fingerprint, seedCi holdClock, the decision page.
- All 21 shots are at fe9aaa727. The first real `--stale` run, after the board landed, retook
  1 of 21 (record), landed at b9ad8ee45.
- After rebasing over 100939247, Time.astro reads future moments forward. Read at SEED_NOW, a CI
  run that the watchdog failed after `clock(null)` said "in 12 d". seedCi's `holdClock` (docs only)
  leaves the host's clock at SEED_NOW, so nothing after the seed is dated today. Limit: STALL_MS is
  10 min, so a shoot running much longer than that after the seed could stall CI #3 and cost a
  spurious retake, not a failure.
- `since` (the commits a retake is for) first came from the commit stored in fingerprints.json,
  which a rebase orphaned. It now comes from the last commit that changed fingerprints.json.

**Last round** (2026-12-13):
- `--stale` on main retook needs-you (the Overview, after a35106215 and 851a50008), landed at
  7328b084d.
- From a fresh clone of 7328b084d: `pnpm install --frozen-lockfile` and the acceptance battery passed
  56 of 56. `scripts/serve.ts` (what `acceptance:serve` runs) served /docs,
  /docs/program/evals, search (0 subrequests) and the shots, all 200 signed out. The labeled frames
  are in `projects/docs/review/main-7328b084/`.
- lead's pre-release run (642 s) showed "CI #4 failed on main · in 6 min". `holdClock` left the
  host's clock at SEED_NOW, but it runs on, and past STALL_MS (10 min) the watchdog stalls the
  seed's running CI #3 and records a failure after SEED_NOW. ui-shots `--docs` now sets the clock
  back to SEED_NOW before every page, and prints any future time it sees. A full retake and a
  `--stale` run printed none and retook nothing. Landed at ba5a0900b. main's fb81f1f1b (sheet
  radius) came in under it, so the next `--stale` run will likely retake a few shots.

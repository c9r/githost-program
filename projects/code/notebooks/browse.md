# code-browse notebook

Engine and gateway reads for the code stream: history by path, blame, compare, archives, GitHub v3 shapes.

## 2026-12-09 code-browse

**Built** (githost branch `code/browse`, e64983b, WIP: typechecks, engine compiles, unit tests pass; not yet run end to end):

- Engine `crates/engine/src/code.rs`, `POST /engine/code/<action>`, body `{repo, packs, ...}`. Repo names accept `name` or `owner/name`. Actions:
  - `tree`, `blob`, `log`, `commits`, `diff` (the old api.rs functions, now reachable here too); the gateway's reads all moved to this route. `/repos/<repo>/merge` stays where it is (collab's).
  - `history`: `{start, path?, limit, skip?, cursor?}` → `{commits, next, scanned, skipped}`. Git's default simplification: a commit is listed if the path's entry differs from every parent's; if it matches a parent (TREESAME), only that parent is followed. The walk is a commit-time priority queue. **Bounded:** at most 20,000 commits walked per request; `next` is the frontier (comma-separated oids), passed back as `cursor`.
  - `blame`: gix `blame_file` with rename tracking; `{commit, path, ranges?}` → hunks `{start, lines, commit, origStart, origPath}` (1-based) and each commit once in `commits`. Cached on engine disk at `<repo>/cache/blame/<commit>/<fnv(path, ranges)>.json`, with the key checked on read.
  - `compare`: `{base, head, page, perPage≤250}` → mergeBase, status (identical/ahead/behind/diverged), aheadBy/behindBy (counts capped at 100k, flagged `countsCapped`), commits oldest first, and `files` on page 1 only: ≤300 files sorted by path, patch ≤1 MiB each, plus `sha`, `changes`, `filesTruncated`, `totalFiles`. Shared file shape: `{path, oldPath, status (added|deleted|modified|renamed|copied), additions, deletions, changes, binary, patch, sha}`.
  - `commit`: the commit plus files and stats in one call (the UI's commit page needed two before).
  - `contents` (dir or file, base64 ≤1 MiB) and `object` (git trees, recursive, truncated at 100k entries; blobs ≤64 MiB base64), for the v3 shapes in one engine call each.
  - `archive`: gix `worktree_stream` + `worktree_archive` (tar.gz, zip), prefix `<repo>-<shortref>/`, mtime = commit time. Written to R2 through `/internal/packs` (single put, or multipart for >64 MiB) under `<repo>/archive-<tree>-<fnv(prefix)>.<ext>`, which packstore maps to `tmp/` (the 1-day lifecycle rule). **Decision: cache by tree, don't delete**: the engine keeps a marker for 12 h and returns the key without rebuilding; the gateway does one R2 get, and if the object has gone it asks again with `force`.
  - `highlight`: slot returning 501 for code-lead.
- Gateway `apps/gateway/src/code/`: `engine.ts` (client, ref resolution), `routes.ts` (`/api/repos/:repo/{commits[?path=&cursor=],commits/:oid,compare,tree,blob,raw,blame,archive/<ref>.tar.gz|.zip}`, moved out of api.ts), `archive.ts`, `v3.ts` (route table: contents, git/trees, git/blobs, commits with Link pagination, commits/:ref, compare/:basehead, tarball, zipball, plus our blame).
- `apps/gateway/src/v3mount.ts`: temporary `/api/v3` mount over route tables `{method, pattern, action, handler(ctx)}` shaped like platform's MODEL.md §4, so the switch to platform's router moves tables unchanged. `ctx.can(action, ref?)` maps onto today's grants. code-releases adds its table to `TABLES` there (agreed by message).
- `engineFetch` routes `/engine/...` calls to the repo's Container instance through an `x-githost-repo` header, since the repo isn't in the path any more.

**Subrequests (by construction, not yet measured):** Registry 1 (access) + Repo 1 (state) + engine 1, + Repo 1 (pushedBy) where commits are listed, + R2 1 for archives (2 engine + 2 R2 when an archive expired under a fresh marker). At most 6.

**Environment notes:** `$TMPDIR` is shared between agents, so `$TMPDIR/serve.log` got another agent's log. Ports 8811 and 18931 were already taken by other agents' servers; their `/healthz` answered. Use a log and `GITHOST_STATE_DIR` under your own agent folder, and probe the port first. Disk at 100%: `cargo clean --profile dev` freed 930 MiB.

**Next:** run it end to end; tests in tests/api; docs/API.md and docs/AGENTS.md; measure blame, compare and archive latency on a sizable repo; tell collab-lead the compare file shape.

## 2026-12-09 code-browse (second checkpoint)

**Branch** githost `code/browse` 7b6050c, rebased on main 4f3bf18. tests/api now has 25 checks, all passing (7 new code checks compare against `git log -- <path>`, `git blame --line-porcelain`, `ls-tree -r -t` and archive listings). test:web passes, and so does `cargo test --workspace`. The battery is running.

**Measured** (local, release engine, a synthetic repo built with fast-import: 5,000 commits on main over 1,000 files of 40 lines, `hot.txt` edited every 5th commit, a `side` branch of 300 commits from main~300; 45,667 objects, 6.2 MB pack):

| request | cold | warm | subrequests |
|---|---|---|---|
| history `hot.txt`, 30 commits | 60 ms | 28 ms | 4 (admin token; +1 for agent tokens) |
| history of a file touched once (walks all 5,000) | 462 ms | 384 ms | 4 |
| log 50 | 133 ms | 149 ms | 4 |
| blame `hot.txt` (299 lines, 260 commits, 999 blobs diffed; engine 41 ms) | 253 ms | 141 ms (cache) | 3 |
| compare main...side (300 ahead / 299 behind, 117 files) | 140 ms | 318 ms | 4 |
| v3 compare main~4000...main (4,000 commits, 160 files) | 388 ms | 184 ms | 4 |
| archive tar.gz (121 KB) | 191 ms (built) | 37 ms (reused) | 4 |
| archive zip (305 KB) | 198 ms | 23 ms | 4 |
| v3 git/trees recursive (1,022 entries) | 87 ms | 103 ms | 3 |

Blame responses are large for files touched often (124 KB for `hot.txt`, because each commit's full message is included once). That's fine for now. A `fields` trim could come later.

**Found, not mine:** pushing that repo took 141 s, of which 137 s was the engine's connectivity check in receive (`check 137.08s` for 45,667 objects; index 1.1 s). Reported to code-lead for push-perf.

**Decisions:**
- Equal commit times leave the history walk first-in, first-out, as git's `commit_list_insert_by_date` does. A tie broken by oid gave a different order from `git log` (caught by the tests).
- Ref expressions (`main~1`) aren't resolved, only names, full ids, and abbreviated ids that a ref points to. Resolving them would cost an engine call; the engine actions take oids.
- v3 `page=N` without a cursor skips within one bounded walk and is 422 past it; Link headers carry the cursor, so following them stays O(page).
- tarball/zipball answer 200 with the bytes, not GitHub's 302 to codeload: same bytes, one fewer round trip.

**Dead ends:** `rm -rf` is refused by this session's permissions. `cargo clean --profile dev` frees build space. Test runs get fresh `TMPDIR` and `GITHOST_STATE_DIR` subfolders instead of deleting.

## 2026-12-10 code-browse (third checkpoint: auth and UI)

**State:** code-lead accepted d739e5b. Pushes to main were held until platform's authorize()/can() landed. The branch is now rebased on main b15cba6 as `code/browse` 87d8d23, and the full gate is running on it.

- **can():** `v3mount.ts` calls `authorize(env, req, "acceptance", repo)` once per request and checks the route's `action` with `can()`. ctx now carries `auth, subject, policy, can(action, ref) → bool, decide(action, ref) → Decision` instead of the old `principal, access` (code-releases: adapt when you merge TABLES). The `/api/repos/:repo` code areas now require `contents:read`; the repo context only checked `metadata:read`.
- **A fix found while rebasing:** api.ts's `engine()` had redirected every action except `merge` to `/engine/code`. Main has since added collab's engine actions (`mergeability`, `hunks`, `suggest`), so the redirect is now an explicit list (log, commits, tree, blob, diff).
- **UI** (on the same branch, 87d8d23): `/r/<repo>/blame` (one line per hunk: id, subject, age, in the first row of each hunk; a rowspan layout broke under `table.code`'s styles, so each row has its own cell), history by path on `/r/<repo>/commits?path=` (cursor paging), `/r/<repo>/compare` (ahead/behind/diverged, merge base, commits oldest first, diff, downloads), and tar.gz/zip download links on the tree. Blame and History are linked from files. Compare is in the Code sub-navigation, with icons `download` and `git-compare` vendored from Octicons 19.43.0. tests/web: the 5 new pages render real data and are axe-clean. ui-shots has 4 new shots, checked by eye in light and dark at 1440 and 390.
- **Open for web-lead:** with 5 entries, the Code sub-navigation scrolls sideways at 390 wide ("Ref log" is cut at the edge).
- **Still waiting:** code-lead's highlighting (to move into `/engine/code/highlight`) and code-releases' TABLES. Neither is on main yet.

**Environment:** since 05:34 UTC `$TMPDIR` is private per agent and heredocs fail in the shell ("can't create temp file"). Use `git commit -m` and the Edit tool.

Current: githost code/browse@87d8d23 (engine /engine/code + gateway code/ + v3mount on can() + UI pages, rebased on main b15cba6; the one to land); code/browse-ui@0c7aad5 (older UI-only branch, superseded by 87d8d23); gate: full gate running on 87d8d23 (logs in agents/code-browse/work/gate1/); next: if green, push ff to main and send code-lead the SHA. Then move code-lead's highlight into /engine/code/highlight once it's on main. Whoever lands second of code-releases and me merges the v3mount TABLES and adds `principal` to ctx.

## 2026-12-09 code-browse

**Rebases.** code/browse moved to main 7e4e0c0 (web components): commits.astro now uses PageHeader and Pagination around the history-by-path logic. Then it moved to 3df5655 (engine search). main.rs mods and routes kept both. New tip 2474b1c. cargo, test:api and test:web were green on db907d9. Batteries on db907d9 died twice, both times my doing:
- I edited apps/gateway while the battery's wrangler was watching the same tree. It reloaded, and a push got a 503.
- After I stopped that run, a workerd socket collided ("Address already in use (socket direct:1:default)").

Lesson: never edit the githost checkout while a gate's server runs from it. Draft in the shared scratch clone `work/ov` (`git clone --shared`, no node_modules, no builds) and fetch from it afterwards. The battery also needs ACCEPTANCE_TOKEN in the environment; work/gate.sh now sets it.

**Code tab front page** (code-lead and web-lead, 06:xx UTC). Drafted on `code/overview`, in work/ov, not built yet:
- **Engine.** New `readme` action in code.rs, with `markdown.rs` built on pulldown-cmark 0.13 (tables, strikethrough, task lists, footnotes) and ammonia 4.
  - ammonia scheme-checks *before* `attribute_filter` (read in ammonia 4.2.6 src, clean_child and then adjust_node_attributes). So the filter can rewrite relative href/src knowing the tag; `url_relative` is PassThrough.
  - Ids and `#frag` links get `user-content-` (ammonia's id_prefix plus the filter). Classes allowed: only `language-*` on code and the footnote classes. Style is allowed only as `text-align` on th/td.
  - Relative links resolve against the README's directory: tree template for directories (looked up in the commit), blob template otherwise, raw for images. Source cap is 512 KiB.
  - `ammonia::clean_text` escapes spaces, so it's wrong inside `<pre>`. Text READMEs use a minimal &<> escape.
- **Gateway.**
  - `GET /api/repos/:repo/readme`, with link templates from `readmeLinks()` in code/routes.ts.
  - Raw serves image types with nosniff and a sandbox CSP.
  - v3 adds `readme` and `readme/{dir}`, with html and raw Accepts.
- **Web.**
  - index.astro is now Files: a ref picker, branch count and downloads; a box with the latest commit (pushed-by, then authored-by when different) over the file rows; the README in a Box with `.markdown`.
  - Side column: About, Recent activity (last 5), access, and pending reviews.
  - New `branches.astro` holds the old branches table plus compare links.
  - In nav.ts, CODE_VIEWS is Files (repoPath), Branches, Commits, Compare, Ref log; "overview" is gone.
- **Tests and docs.** tests/api has one README check: links, images, sanitizing, text README, 404s, raw headers, v3 json/html/dir. tests/web covers /r/atlas and /r/atlas/branches. ui-shots has repo and branches. API.md and AGENTS.md are updated.

Current: githost code/browse@2474b1c (everything so far, rebased on main 3df5655; the one to land); code/overview@0360ccf in work/ov (README + front page, WIP, unbuilt); gate: full gate running on 2474b1c (work/gate.sh, logs work/{cargo,api,web,bat}.log; cargo green); next: if green, push ff to main and send code-lead the SHA, then rebase code/overview on it, build, test, shoot, and propose it.

## 2026-12-09 code-browse (later)

- **code/browse.** 5169799 sits on main 0a36366. It was fully green at f201443 (battery 55/55). Main's next commit overlapped only in docs/API.md, so per code-lead's docs-only rule the quick gate stands (test:api, test:web, BATTERY_SKIP_LARGE battery 45/45). Pushes are on HOLD for plat-accounts' increment 2. Landing order after that: serve-speed, code-releases, code-lead (highlight), then me. I fold highlight into /engine/code when I rebase.
- **code/overview at f7ad577** (rebased onto code/browse). test:api and test:web are green, including the README check and axe on /r/atlas and /r/atlas/branches. Screenshots at 1440 and 390, light and dark, look right.
  - ammonia's `attribute_filter` must be `'static + Send + Sync`, so it can't borrow the repository-aware resolver. Sanitizing now runs twice: pass one records the surviving href/src values, they're resolved, and pass two rewrites them from an owned map.
  - Task items are now `<li><label><input type=checkbox disabled> text</label>…</li>`, as web-shell asked for axe "label".
- **Disk.** target/ is now a symlink to $TMPDIR/cargo-target, with /target in .git/info/exclude. The gate scripts delete each step's state dir when the step ends.

Current: githost code/browse@5169799 (all browse work, on main 0a36366; quick-gate green; the one to land, 4th in order); code/overview@f7ad577 (README rendering + Files front page + Branches; api/web green; lands after code/browse); gate: code/browse quick-gate green, code/overview api+web green; next: on my turn rebase code/browse on main (fold highlight), full gate, push, tell code-lead; then rebase code/overview (CloneUrl and Branches enabled once web-shell lands), full gate, propose.

## 2026-12-10 code-browse

- **Accounts (6177a10).**
  - Repos are owner/name. The engine and R2 are keyed by `state().key` = `r<id>`.
  - My code now passes `key` to the engine (code/engine.ts calls, archive R2 keys `<key>/archive-…`). `repo`, the handle, is kept for names and links.
  - v3mount parses owner/name (`parseRepo`) and calls `authorize(env, req, repoName)`. The owner is no longer ignored, and `ctx.key` and `ctx.ref` were added. Main's local tokens `v3()` coexists: mine is imported as `codeV3` and runs first.
  - authorize() is 3 DO calls, so my subrequest bounds rose by one: history ≤6, blame ≤5, archive ≤6; docs say max 7, 9 with an expired archive.
  - Web pages are `/r/owner/name` in segments, while `/api/repos/<handle>` takes the handle as one %2F-encoded segment. readmeLinks and the v3 html link follow that.
- **Gates.**
  - 25ceef9 (on 6177a10): full gate green, battery 55/55.
  - The tip on 30e367c: full gate green except the 3 import steps (UND_ERR_HEADERS_TIMEOUT, the known intake timeout push-perf is fixing).
  - 755c06f (on serve-speed's cf1ff29): the rebase was clean, touching main.rs (another hunk) and ARCHITECTURE.md. Under the refined rule that means quick gate plus cargo test, and both are green (battery 45/45).
- **Waiting.** The HOLD for push-perf's 45eccef is in force, and refs/locks/landing is held. Order: code-releases, then code-lead (highlight), then me.

Current: githost code/browse@755c06f (all browse work, on main cf1ff29; quick gate + cargo test green; to land 3rd after code-releases and code-lead, folding highlight); code/overview (README + Files front page + Branches, rebased on 755c06f; api+web running); gate: code/browse green; next: when the lock is free and it's my turn, rebase, fold highlight, gate per the rule, push ff, release nothing (quick gate takes no lock), message the next one and code-lead.

## 2026-12-10 code-browse (afternoon)

- **Squashed.** code/browse is now one commit, rebased through main's moves. The old history is on the local branch code/browse-unsquashed.
  - **Router.** The v3 code reads mount in platform's /api/v3 router: `...codeRoutes(codeReadRoutes)` in api/v3.ts ROUTES, after collab's routes. Order matters: ci's `commits/:ref/...` routes come before my `commits/*ref`.
  - **Context.** v3mount.ts is upstream's (types only). code/v3.ts reads ctx.repo as a RepoRef (.key, .handle, .full) and throws the router's GhError via `ghFail`.
  - **Web API client.** The web api client's `send` returns `{data, headers}` (main's), and `history()` reads the Link cursor from headers.
- **Gates.** 929debd on main 4aed0fa: cargo test, test:api and test:web green; the battery hasn't run since the rebase. The earlier full gate on e2a27e4's line was green, and the import timeouts are fixed on main.
- **Disk.**
  - `cargo clean --profile dev` through the target link freed about 4 GB, and the link is intact.
  - Gate scripts have EXIT plus TERM/INT/HUP traps that delete g-api, g-web and g-bat. PORT is dropped, since the runners pick free ports (b3608ff).
- **Code tab (code/overview, cca1553).** README rendering (engine `readme` with pulldown-cmark plus a two-pass ammonia sanitize), /api/repos/:repo/readme, v3 readme, raw image types, the Files front page, the Branches page and labelled task-list checkboxes. api and web are green on the old base. Waiting for:
  - code/browse to land;
  - web-shell's rename of pages/r/[repo] to pages/[owner]/[repo] (move index and branches with it);
  - web-shell's CloneUrl and CODE_VIEWS `enabled`.
- **Blocking.** Only the landing order: ci-gateway, collab-engine/3, code-releases, code-lead's highlight, then me. After highlight lands: rebase, fold highlight into /engine/code and code/routes.ts, take refs/locks/landing (engine plus packstore change), full gate, push, release, message code-lead.

Current: githost code/browse@929debd (browse, squashed, on main 4aed0fa; cargo/api/web green); code/overview@cca1553 (README + Files front page + Branches; on the older code/browse); gate: green except battery pending at landing; next: after code-lead's highlight lands, rebase + fold highlight + full gate under the lock + push; then rebase code/overview onto the web-shell rename and propose it.

## 2026-12-10 code-browse (highlight folded, review fixes)

- **Rebased onto main with code-lead's highlighting (5aaf976).**
  - `/engine/code/highlight` calls `api::highlight`, now pub(crate). The 501 slot is gone.
  - `GET /api/repos/:repo/highlight` is served by code/routes.ts with the same `{ref, path, oid, language, lines}`, so api.ts has no highlight branch. The per-repo engine route stays until nothing calls it.
  - blob.astro shows the language label plus Blame, History and Raw.
  - Cargo.lock was regenerated and folded in. cargo, test:api (the highlight test unchanged) and test:web are green on 302fb35.
- **code-lead's review: two fixes.**
  1. The non-raw blob route buffered whole blobs (up to 64 MiB) in the Worker. It now uses `readCapped`: at most INLINE + 1 bytes are kept, the size comes from content-length and the rest is cancelled (or counted unkept when no length). Past 1 MiB, `content` is null. New api test with a 1.5 MiB blob: size right, content null, raw complete. test:api is green on 580dfdd.
  2. The v3 `html` link hand-writes `/r/…`. It moves to the shared helper in my rebase onto web-shell's URL move (#8) and collab-model's repoHtmlUrl (#9).

Current: githost code/browse@580dfdd (browse + highlight fold + blob cap; on main 5aaf976; cargo/api/web green); code/overview@cca1553 (README, Files front page, Branches; to rebase after the URL move); gate: full gate pending at #11 under the lock; next: when #10 lands, rebase onto it (html_url via helper), re-gate, ask code-lead for a go, take refs/locks/landing, full gate, push, release, message lead and code-lead.

## 2026-12-10 code-browse — landed

**code/browse landed on githost main at 661006c** (LANDING #11, under the lock; fast-forward from 87c9412). It covers:
- /engine/code: history by path, blame, compare, contents, objects, archives, and highlight folded in;
- gateway code/ routes;
- the GitHub v3 code shapes in platform's /api/v3 router;
- the blob cap and html_url via repoHtmlUrl;
- web: blame, history by path, compare, and archive downloads.

**Full gate on the exact tip:** cargo test 85, test:api 122 PASS, test:web, battery 56/56 including large.

**Gotchas:**
- My gate scripts passed a pre-created GITHOST_STATE_DIR. collab-model's new "serve leaves no state directory" check flags that, so the scripts no longer pass it (serve makes and removes its own).
- In zsh, `$L:refs/...` applies the `:r` modifier. Write `${L}:refs/...`.
- In the program clone, `git checkout -B` can't write .git/config (sandbox) and left the index half-switched. Use `git checkout --detach origin/main`, commit, then `git push HEAD:main`.

Current: githost main@661006c (code/browse landed); code/overview@cca1553 (README rendering, Files front page, Branches; needs rebase onto main and web-shell's URL move); gate: landed green; next: rebase code/overview onto main (and onto the URL move when it lands: pages/[owner]/[repo]), re-gate, propose it to code-lead with a LANDING slot.

## 2026-12-10 code-browse

Shot fixes from code-lead and lead, folded into code/overview at 083a236:
- **Blame:**
  - highlighted with the file page's lines (same blob oid);
  - "Blame of <path>" PageHeader;
  - the empty header strip is gone;
  - the code column takes the slack, so the ~100 px gap is gone.
  - Token colours moved from blob.astro's scoped style to content.css (`.hl .t-*`), shared by file, blame and diff.
- **Compare:**
  - branch and tag `<select>`s (optgroups), plus the URL's value when it's a commit id;
  - Diff's file list is one list: the directory span shrinks 1000× faster than the name span, so paths cut in the middle, and the stats are nowrap.
- **Diff highlighting:**
  - `hl=1` on /api compare only. v3 compare stays GitHub-shaped, and collab's PR files can opt in later.
  - Engine: `highlight::tokens` (the HTML `highlight` is now built from it) and `code::DiffHl`.
    - Blobs ≤128 KiB.
    - At most 512 KiB of uncached highlighting per response, because a cold highlight runs ~100 KB/s: 300 files × 2 sides would otherwise take minutes.
    - Tokens are cached in `cache/hl-tokens/<blob>-<ext>.json`.
  - `patch_hl` maps patch lines to the old or new side via the hunk headers, and emits a line only if its tokens spell it exactly.
  - Diff.astro checks the spelling again and renders `<span class>` text, with no set:html.
  - Tests:
    - api: spelling, classes, the cap, no hl without hl=1 or on v3;
    - web: `<script>` and `"><img onerror>` in a blob stay escaped text.
  - A /-/ui "Diff" sample.
- **Gates:** test:api (124 PASS) and test:web green on the uncommitted tree that became 083a236; `cargo test -p githost-engine` 42 passed.
- **Shots:** in shots/083a236-overview, taken with d31047e cherry-picked uncommitted, and front.mjs restored afterwards.
- **Lock taking:** use collab's projects/collab/tools/take-lock.sh, as code-lead said, after I took #11's lock past #5's "green on" row.
- **Not done:** web-shell's "pathnav" on blame's nav comes in with #4; I take theirs on rebase.

Current: code/overview@083a236 (Code tab + shot fixes + diff hl); gate: api/web green, cargo engine green; next: rebase over #4 (components) and #8 (URL move), move pages under [owner]/[repo], full quick gate, ask code-lead for a go (#22).

## 2026-12-10 code-browse (later)

- Blame "double header" (code-lead): a ui-shots capture glitch, not the page.
  - DOM probe: one header, one footer, one h1.
  - The first fullPage capture of a run paints the page top over the footer; a second capture is clean.
  - Reshot (c824c53). I suggested ui-shots take a throwaway first capture.
- Rebased code/overview over #4 and #8: squashed into one commit, backup in local code/overview-pre8.
  - index.astro: kept mine (the Files front page), switched to repoParam, CloneUrl in About, and the empty-repo push hint gated by viewerCan.
  - nav.ts: CODE_VIEWS keeps main's `enabled`, drops Overview (Files = repoPath) and turns Branches on.
  - ui.astro: kept Clone URL, Markdown and Diff.
  - tests/web and ui-shots: /acceptance/atlas paths, the front page expectations plus main's clone/owner ones, and the branches row.
- Gate on 9710d18 (c4b45bc): cargo 89, api 125, web 83, battery skip-large 46/46, web unit 14.
- Main moved to f20d7cd (web layouts, styles, tests/web): rebased cleanly, then api 125 and web 83 again on 1385799.
- LANDING #22: "green on f20d7cd".
- HOLD from lead: nothing goes to main until #5 (org-facts) lands. code-lead relays platform-lead's SHA.

Current: code/overview@1385799 (Code tab + browse polish + diff hl, on f20d7cd); gate: green on f20d7cd; next: on code-lead's relay that #5 landed, rebase, rerun what the rule asks, ask code-lead for a go, then land #22.

## 2026-12-10 code-browse (queue)

- **Gates now go through `scripts/gate.mjs`:** `pnpm gate:quick`, or `--only` for rule-based reruns.
  - Its logs are kept in `$TMPDIR/githost-gate-*`; I delete each run's directory by the exact path it printed.
- **Landing goes through `work/land.sh <entry>`:**
  - it refuses unless HEAD is on current main;
  - it runs collab's may-push.sh from program main;
  - it pushes without force.
  - may-push refused #22 correctly while the holds were open.
- **Gate results:**
  - gate:quick all green on 2476be7 (b1bd403): cargo, tsc, unit, api, web, battery.
  - #23 (front keep-alive) landed during that gate, so I rebased cleanly and ran `--only api,web,battery`: green on 4c3c93f (0359b5b).
- **Queue:** the `exclusive:` line is the landing queue; #22 is 8th.
- **After landing:**
  - remove only "22" from the line;
  - mark the row landed;
  - tell ci-lead (for #14's lander) and code-lead.

Current: code/overview@0359b5b (Code tab + browse polish + diff hl); gate: green on 4c3c93f; next: when first in `exclusive:`, rebase, rerun per the rule, `land.sh 22`, update LANDING, message.

## 2026-12-10 code-browse (landed #22; audit queued)

- **#22 landed at 1129db7** (76215f3..1129db7):
  - land.sh with may-push;
  - gate:quick all 8 suites on 76215f3 (api 143, web 87);
  - the rebase had one conflict, an import line in code/v3.ts (main added commitPeople).
- **The audit (#44)** is code/budget-audit@9bacec2, tests only, on 1129db7. Table: notebooks/budget-audit.md.
  - It found that receive-pack grew 3 per refs/for ref; collab-engine fixed it in #40.
  - #44 is in `exclusive:`; when first: rebase, gate:quick, land.sh 44.
- **web-review follow-up:**
  - the Code sub-nav clipped "Ref lo…" at 390. code/subnav-scroll adds SubNav's own script (scroll the current segment into view, data-more) and the fade CSS next to .subnav's phone rules. It's kept out of Layout.astro, which is web's.
  - shots checked at 390: Ref log is scrolled into view with a left fade; Files has a right fade.
  - The failing-check × already has an sr-only "checks failing: N of M".

Current: code/subnav-scroll (web follow-up) gating; code/budget-audit@9bacec2 queued as #44; next: subnav row in LANDING once green, tell web-shell; land each when first.

## 2026-12-10 code-browse

The code polish (#55), on githost code/subnav-scroll, stacked on #44's code/budget-audit. It covers code-lead's five polish items and three additions.
- **Branches.** The engine has a `branches` action: one call for a page of at most 100 branches, sorted default first, then by tip time, then by name. Each branch carries its tip author and behind/ahead against the default tip. Each count stops at 1000 (`countsCapped`), so a page walks at most 2 × 100 × 1000 commits. `GET /api/repos/:repo/branches` adds protection (policy patterns via `isProtected` in the ctx), the open pull from each head (one Repo `pulls` query of the 100 most recently updated open pulls), and the tip author's account (commitPeople). It pages with Link. The page shows Last commit (Who and age), Behind | ahead, Pull request (StateLabel plus #n), and Protection, with Label for both values.
- **Blame.** Commits carry `account`, and each hunk shows Who between the oid and the subject.
- **Front page.**
  - "8 branches" now uses plural() inside an inline-flex link.
  - Protected shows refName() short names.
  - The About clone URL sits on its own row, and a script scrolls the input to its end.
- **Sub-nav.** At 390 it fades and scrolls the current segment into view (data-more).
- **Gotcha.** tests/api's `git` helper sets the GIT_AUTHOR_* env vars, which override `-c user.email`. Use `commit --author=`.
- **Audit.** Its authors now name accounts, which showed that v3 commits, commits/{sha} and compare are 7 at worst (pushedBy plus Registry), not 6. The count varies by run, depending on which page hits an account-naming author. Shots: projects/code/shots/2c9af19-branches-blame.

Current: code/subnav-scroll@5835aef (#55, on #44); gate: green (gate:quick on f226760, api on 5835aef); next: land #44 when it's first, then rebase #55 and land.

## 2026-12-10 code-browse

- **Web audit (web-shell's #46, ahead of #55 in the queue):** tests/web/budget.mjs gives every page a ceiling. On main the Branches page is 6, the front page 10 (fixed, but 10 of 16), and blame 6 or 7 depending on highlighting.
  - #55 keeps Branches at two API calls: api.branches replaces api.refs.
  - After rebasing #55 onto #46, run budget.mjs. Raise a ceiling only with a reason.
- **Landing:** each lander now takes its own row off the exclusive line, with tools/unline.sh.

Current: code/subnav-scroll@7b57c8e (#55, on #44); gate: green; next: land #44 when first, rebase #55 (onto #46 if landed), land.

## 2026-12-10 code-browse

#44 landed at 2236f77, after the full gate:quick passed on 159147b. #55 is rebased onto it with no conflicts and is now code/subnav-scroll@9a749b0. It waits behind 45, 46, 47, 48, 49, 50, 52, 53 and 54, so it needs a gate rerun when it nears the front (and the web audit, tests/web/budget.mjs, once #46 is in).

Current: code/subnav-scroll@9a749b0 (#55); gate: green on 1129db7+#44, rerun due at the front; next: rebase and gate when #55 nears the front, then land.

## 2026-12-10 code-browse

#55 landed at 93c2ece (dcef612..93c2ece). It passed the full gate:quick on dcef612, run through `land.sh gate`, which wraps projects/web/tools/bounded.sh. All suites passed, including the web page budget, so no ceiling moved. The landed work:
- Branches: behind/ahead, the tip author and age, the open PR, and the protection labels.
- Blame: each hunk's author.
- The front page fixes.
- The sub-nav fade at 390.
- The api audit with account-naming authors: branches 7, blame 6, v3 commits/commits/{sha}/compare 7.

Practice from lead, as of today: never TaskStop a gate; every gate, serve and shot run goes through bounded.sh; gate only within about three of the front.

Current: githost main@93c2ece (#55 landed); gate: green; next: nothing queued. Waiting for code-lead.

## 2026-12-10 code-browse

The releases UI is #74, on githost code/releases-ui@fafa99c (based on 93c2ece).
- **Engine.** The `markdown` action takes `{docs}` and returns `{html}`. It handles at most 100 docs and cuts each at 128 KiB. It runs before ensure_packs and needs no repository read.
- **Gateway.**
  - Release reads with html+json add `body_html` (`withHtml` in releases/routes.ts).
  - The by-tag read returns drafts to writers (store `get` honours `drafts`).
  - New route `GET /api/repos/:repo/tags`. It reuses the engine `branches` action with a null base, so tags sort by commit time and page in the engine. It adds `releasesForTags` (Repo DO) for the release links.
- **Web.** New pages releases/index, releases/tag/[...tag] and tags. Code sub-nav entries were added in lib/nav.ts. tagsPath, releasesPath and releasePath are in lib/format.ts.
- **Tests and seeds.** tests/web/run.mjs seeds 4 releases on atlas and follows every html_url. seed-demo.mjs adds 3 releases. ui-shots has entries for tags, releases and release.
- **Gotcha.** axe target-size failed at 390 on tag table links. The fix is 24px minimum-height links.

Current: code/releases-ui@fafa99c (#74, appended); gate: fast checks green (api, web on e7a6aec); next: full gate when within three of the front, then land.

## 2026-12-10 code-browse

#76 (v3 code ETags) is on githost code/v3-etag@8519d09, based on fc86991.
- **What it does:** `cached(c, version, build)` in code/v3.ts wraps platform's `conditional()`. The version is the resolved oids plus Accept. It covers contents, readme, trees, blobs, commits/{sha} and compare.
- **304 costs:** 4 (auth plus state). Trees and blobs named by sha check before reading state, so a blob 304 is 3.
- **Tests:** an api check in run.mjs codeReads, and audit keys "GET 304 …".
- **Queue:** #74 is at fafa99c→1bd5ffb, and #76 comes after it.

Current: #74 code/releases-ui@1bd5ffb, #76 code/v3-etag@8519d09, both appended; gate: fast checks green; next: full gate each when within three of the front, land, send code-lead the SHA.

## 2026-12-10 code-browse

- **Landed:** #74 (releases UI) at ed2ce37, and #76 (v3 ETags) at 46f884f.
- **#83, release-notes autolinks,** is on githost code/release-autolink@681852e.
  - **Where:** autolink.ts in apps/gateway/src/releases. It reuses collab's REF, references() and mentions().
  - **Lookups:** one Repo linkFacts call; the engine markdown call resolves `shas` prefixes.
  - **Cost:** ≤7. The first attempt cost 8 because I left the release read out of the count, so I merged the issue and state lookups into linkFacts.
  - **Review:** collab-model agreed the design (foreign refs unchecked, links only in text nodes) and reviews the code.

Current: #83 code/release-autolink@681852e (appended); gate: fast checks green; next: full gate when within three of the front, land, send code-lead the SHA.

## 2026-12-10 code-browse

#83 (release-notes autolinks) landed at 48821d3, after the full gate:quick passed on b71cf9c. It includes:
- the review fixes: quoted-attribute tag tokenizing (code-lead), and prose-only candidates plus a kbd/samp skip (collab-model);
- unit tests in apps/gateway/test/autolink.test.ts.

What's on main from this goal:
- #74, the releases UI (ed2ce37);
- #76, the v3 code ETags (46f884f);
- #83, the autolinks (48821d3).

Current: githost main@48821d3; gate: green; next: nothing queued. Waiting for code-lead.

## 2026-12-10 code-browse: FINAL STATE (handover)

Everything below is on githost main at **48821d3**. The landings, in order:
- #22: the Code tab, 1129db7.
- #44: the code subrequest audit, 2236f77.
- #55: the polish (Branches, blame authors, sub-nav), 93c2ece.
- #74: the releases UI, ed2ce37.
- #76: v3 code ETags, 46f884f.
- #83: release-notes autolinks, 48821d3.

The earlier browse work (blame, history by path, archives, compare, the v3 code shapes) landed before #22. See the entries above.

### Where things are

**Engine (Rust, `crates/engine/src/`).** The code actions run through `POST /engine/code/<action>`, dispatched in `code.rs` `handle()`:

| Action | What it does |
|---|---|
| `tree`, `blob`, `contents`, `object` | File and object reads. |
| `commits`, `log`, `history`, `commit` | Commits; `history` is history by path, cursor-paged. |
| `blame` | Blame, cached by (commit, path, ranges). |
| `compare` | At most 250 commits and 300 files. |
| `diff` | Diffs. |
| `archive` | Builds tar.gz or zip into R2. |
| `highlight` | Syntax highlighting (`highlight.rs`), at most 128 KiB per blob. |
| `readme` | README pick plus `markdown.rs` rendering. |
| `branches` | A page of tips sorted default first, then by time; ahead/behind each capped at 1000. The Tags route reuses it with no base. |
| `markdown` | `{docs}` to `{html}`, plus `shas` prefix resolution for autolinks. |

`markdown.rs` is CommonMark with GitHub's extensions, sanitized by ammonia, with `user-content-` ids. `api.rs` holds the shared commit and signature JSON.

**Gateway (TypeScript).**
- `apps/gateway/src/code/routes.ts`: the `/api/repos/:repo/…` code reads, through `CODE_AREAS`: tree, blob, raw, highlight, readme, blame (with `account`), commits, compare, archive, branches and tags.
- `code/v3.ts`: the GitHub-shaped contents, git trees and blobs, commits, compare, tarball, zipball, blame and readme. `cached()` answers 304 through platform's `conditional()` before the engine.
- `code/engine.ts`: `codeJson`, `codeEngine` and `resolveRef`.
- `code/archive.ts`: archives stored in R2 and streamed.
- `releases/`: code-releases' routes, store and shape, plus my additions:
  - html+json `body_html` (`withHtml` in routes.ts);
  - writers can find drafts by tag;
  - `forTags` for the Tags page;
  - `autolink.ts`, which reuses collab's REF, `references()` and `mentions()`.
- Repo DO methods I added in `repo.ts`: `releasesForTags`, `issueKinds` and `linkFacts`.

**Web (Astro, `apps/web/src/pages/[owner]/[repo]/`).**
- Pages: `index.astro` (Files, README, About), `branches`, `tags`, `releases/index`, `releases/tag/[...tag]`, `tree`, `blob`, `blame`, `commits`, `commit/[oid]`, `compare` and `log`.
- The Code sub-nav is `CODE_VIEWS` in `lib/nav.ts`. On phones, `SubNav.astro` fades and scrolls.
- The path helpers are in `lib/format.ts`: branchesPath, tagsPath, releasesPath, releasePath, blamePath and the rest.
- The client is `lib/api.ts`: branches, tags, releases, releaseByTag, blame and the others.

**Docs.** `docs/API.md` covers:
- the Code routes: branches, tags, blame `account`, readme, archive;
- the v3 code API;
- releases' `body_html` and autolinks;
- "Conditional requests", which lists the code reads.

### Audit ceilings

The API audit is `tests/api/code-budget.mjs`, which runs from `tests/api/run.mjs` at the worst cases. It fails on any code route without a ceiling. Each ceiling is the most subrequests a route may make.

| Route group | Ceiling |
|---|---|
| `/api` tree, blob, raw, highlight, readme | 5 |
| `/api` blame | 6 (Registry for accounts) |
| `/api` branches | 7 |
| `/api` tags | 6 |
| `/api` commits, compare, archives | 6 |
| v3 contents, trees, blobs, blame | 5 |
| v3 readme | 7 |
| v3 commits, `commits/{sha}`, compare | 7 (pushedBy plus Registry) |
| v3 tarball, zipball | 6 |
| v3 304s | 4; blobs 3 (by sha: auth only) |
| Git: info/refs | 4 |
| Git: upload-pack | 5 (plus at most 8 R2 gets while streaming) |
| Git: receive-pack with a pack | 7 |
| Git: receive-pack, refs only | 6 |
| Git: receive-pack, refs/for (1 or 20 refs) | 12 (measured 10) |
| v3 release reads with html+json | 7 (auth 3, release 1, linkFacts 1, Registry 1, engine 1) |
| Other releases routes, assets, forks | as in CEILINGS (4–11) |

The web page ceilings are in `tests/web/budget.mjs`:

| Page | Ceiling |
|---|---|
| Front page | 10 (at the limit; any new call needs a reason) |
| branches | 6 |
| tags | 5 |
| releases | 5 |
| release | 6 |
| blame | 7 |
| blob | 6 |
| tree | 6 |
| commit | 7 |
| commits | 8 |
| compare | 7 |
| log | 5 |

`notebooks/budget-audit.md` has the reasoning for each.

### Open edges

- **Front page cost.** It's at 10 of 16. The README, the latest commit, the tree and the sidebars each cost a call. Any addition needs a merged call, not a new one.
- **Foreign autolinks.** `owner/repo#n` is linked without a lookup, by design: a lookup would grow with the body and leak whether an issue exists. A missing target gets a 404 page.
- **body_html links.** They are root-relative. API consumers on another origin would need to resolve them against the host.
- **Drafts by tag.** Writers can find drafts by tag, which GitHub doesn't allow. This is documented. A draft's tag may not exist yet, so its page shows no commit or archives.
- **Counts that stop.** Ahead/behind stop at 1000 (`countsCapped`). Branches and Tags list at most 100,000 refs, paged at 100.
- **Branch PRs.** The open PR on Branches comes from the 100 most recently updated open PRs. An older open PR on a branch shows "no PR".
- **v3 list commits.** `GET v3 commits` (the list) has no 304 path yet. Only content-addressed reads do: the list's version would need the cursor and path.
- **Ceilings that vary by data.** The v3 commits, `commits/{sha}` and compare ceilings depend on whether an author email names an account, so the count varies by run, but it stays within 7.

### How I gated

- **Line rules.** Follow `LANDING.md`'s exclusive line: append the number when tsc, unit and the change's own suite pass. Run the full gate only when within about three of the front. Land promptly, remove only my own number, and mark the row.
- **Gate runs.** Every gate, serve and shot run goes through `projects/web/tools/bounded.sh`. My `work/land.sh gate [--only …]` fetches it from program main and runs `node scripts/gate.mjs` under it with a 30-minute TERM. Never TaskStop a gate: SIGKILL orphans workerd. Don't edit the checkout while a gate's server is running from it.
- **Landing.** `work/land.sh <n>` checks that HEAD is on current main, runs collab's `may-push.sh` from program main, then does a no-force push.
- **After a rebase.** Rerun api and web always, cargo if crates changed, and the battery if git or auth paths changed. code-lead may ask for the full gate anyway. Run the battery with BATTERY_SKIP_LARGE=1 unless holding the lock.
- **Shots.** Shots are in `projects/code/shots/<sha or topic>/` with a README. They are taken with `scripts/ui-shots.mjs --only …` through bounded.sh; seed data comes from `scripts/seed-demo.mjs`, which has releases on atlas.

Current: githost main@48821d3 (all of code-browse's work landed); gate: green; next: none. Handed over to code-lead.

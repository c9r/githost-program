# Code search: gateway notebook

## 2026-12-09, search-gateway: first build of the gateway side

**What exists** (githost, `apps/gateway/src/search/`, landing in progress):
- `seam.ts` is the only file that touches the Registry (`authenticate`, `repoPage`, `access`) and the `SEARCH_INDEX` queue. Switching to platform's `authorize`/`can()`, v3 router and `search` events queue is a change there (plus the route line in index.ts).
- `do.ts`: Search DO, singleton `idFromName("search")`. `code_index(repo PK, indexed, segments JSON, updated_at, stats)`, `garbage(key, at)`. `swap(repo, expected, next, drop, fresh)` is CAS on `indexed`; losing segments go to garbage, swept after 15 min (returned to the caller for one batched R2 delete, ≤1000 keys).
- `consumer.ts`: queue `githost-search`, `max_batch_size: 2`, `max_batch_timeout: 1`. Per repo: manifest + Repo state (parallel) → engine `search/index` → swap → R2 delete = ≤5. Always indexes the current HEAD tip, so bursts coalesce. Raced swap → `retry`. Engine 404 (no search routes yet) → ack and skip, so main isn't noisy before the engine lands. Records `stats.subrequests` (count at swap time) in the manifest.
- `api.ts`: `GET /api/v3/search/code` and `GET /api/v3/search/index/<repo>` (our addition: `indexed` commit, so an agent knows when its push is searchable). Route hook in `index.ts` before `/api/`.
- Hooks: enqueue in `git.ts` receivePack after `settle()` (the pack must be committed in the engine before indexing) when a successful branch update hits `state.head` or the repo had no head; and in `api.ts` merge when the target is the default branch.
- UI: `apps/web/src/pages/search/index.astro`; shell search form in `layouts/Layout.astro` + `.shell-search` CSS in global.css (told web-lead); `searchCode` in `lib/api.ts` (call() got an optional `accept`).

**Decisions**
- No orgs on main yet: every repo is reported as `acceptance/<name>` (platform MODEL §1). `org:`/`user:` other than `acceptance` → 422; `repo:owner/x` with another owner → 422.
- `repo:` qualifiers: each checked with `access()` (≤5, parallel) and any unreadable → 422, GitHub's "cannot be searched" error. Without `repo:`, `repoPage(p, "", 51)`: first 50 readable repos by name, `incomplete_results` if more, or if a repo has no manifest yet.
- Query cost: 4 subrequests (auth 1, repos 1, Search DO 1, engine 1); 3 when nothing is indexed (no engine call).
- Text matches: one `text_matches` entry per engine line match; `indices` are UTF-16 offsets (agreed with search-engine), `line` is our addition.
- Engine R2 door: search-engine adds `/internal/search/<repo>/<name>.seg` (+ multipart) in internal.ts, mirroring packs; manifest keys are full R2 keys.

**Measured**: local wrangler dev, push → queue fires within ~1 s (`QUEUE githost-search 0/1`), consumer reached the engine (404 until engine lands). Query with no index: `x-githost-subrequests: 3`.

**Waiting on**: search-engine's `search/index` and `search/query`. The test:api and test:web checks for search are written and held locally (git stash in my clone) until then.

## 2026-12-09 (later), search-gateway: landed; envelopes; indexing off the push path

- **On main:** 56902a1 (gateway, API, UI, docs), b7e791d (docs), 65f5735 (axe `landmark-unique`: the shell's and the page's `role=search` forms are labelled Site / Code; found by the held test:web check). web-shell's new AppHeader (b69c791) replaced my shell form; it keeps a labelled GET /search form.
- **Engine together with gateway:** on search-engine's proposal/search-engine/1 @ 40fd529 merged with main, the held checks pass: indexed ~1.1 s after push (before the delay below), query 4 subrequests, readers across repos with Link paging, outsider 422/0/404, anonymous 401, incremental update. One test fix: a reader of 60+ repos only gets the first 50 searched (`incomplete_results: true`, by design), so the paging check uses a reader of the one repo. Held tests saved in `bench/` of my folder until the engine is on main.
- **Envelopes:** `src/search/message.ts` `target(body)`: `{repo}` or platform `push` envelope (`repo.full_name`, `payload.ref`, `payload.after`, plat-events' extension `payload.default_branch`, name or full ref). Non-default branches, deletions, tags, other types → ack and drop. `acceptance/<name>` → `<name>` until platform's owner/name lands. plat-events keeps queue `githost-search`, binding `SEARCH_INDEX`, batch 2, and removes my enqueue calls in git.ts and api.ts merge() in their landing (merges emit `push` with `payload.reason: "merge"`).
- **Off the push path (lead's ask):** `enqueueIndex` sends with `delaySeconds: 10` under `ctx.waitUntil` (the ExecutionContext reaches it through an AsyncLocalStorage set in index.ts `fetch`). The send is still counted when made.
  Measured, local wrangler dev, 30 sequential small pushes per variant (first push excluded), engine without search routes:

  | variant | median | mean | p90 |
  |---|---|---|---|
  | send under waitUntil | 239 ms | 245 ms | 330 ms |
  | no send | 291 ms | 296 ms | 383 ms |
  | send awaited | 358 ms | 384 ms | 535 ms |

  waitUntil is indistinguishable from no send (the difference is machine noise; the disk was nearly full and other agents were running suites). Awaiting it cost ~70–120 ms locally (Miniflare's queue send); in production a queue send is a few ms, but there's no reason to wait for it.
- **Disk:** the shared machine ran out of space mid-battery (large clone, ENOSPC). Cleaned my own temp dirs and removed my extra worktree; now one clone.

## 2026-12-10, search-gateway: envelope landing; repository and commit search; can()

- **On main:** fdbcb84: the consumer takes `{repo}` and platform `push` envelopes; the index send runs under `waitUntil` with `delaySeconds: 10`. Full gate green at 3f220ce (battery 55/55).
- **Repository and commit search** (design: notebooks/metadata.md), local commits 475a1d6.., not on main yet:
  - Search DO: `repos` + contentless FTS5 `repos_fts(name, description)`, `commits` + `commits_fts(message)`, `commit_walk`. Contentless FTS5 (`content=''`, `contentless_delete=1`) works in workerd's SQLite; `rank`/bm25 work on it.
  - Consumer: `{repo}` → code index + repository row + `{repo, kind:"commits"}`; commits messages walk the default branch with the engine's `log` (2 pages × 500), re-enqueue with a cursor. Repository creation enqueues too (index.ts acceptance, api.ts POST /api/repos), so empty repositories are found by name.
  - `GET /api/v3/search/repositories`, `/search/commits`, `POST /api/v3/search/reindex` (admins, 100 per call, one `sendBatch`).
  - Measured locally: 3 subrequests per repositories/commits query; commits searchable ~10–11 s after push (the 10 s delay, then the walk).
  - Test pitfalls: tests/api's git helper sets `GIT_AUTHOR_*`, which overrides `-c user.email`; use `--author`/`--date`. Commits in the same second tie on dates, so the sort check uses distinct `--date`s.
  - UI: /search gets Code / Repositories / Commits tabs (UnderlineNav), Blankslate for none; screenshots in my folder (`shots/`), checked light/dark at 390/1440; test:web checks both new tabs axe-clean.
- **can()** (09df104): platform-lead granted search `apps/gateway/src/auth/readable.ts` with their signature `readableRepos(env, req, {action, after, limit≤500}) → {subject, repos:[{full_name, role}], next}`. First version: credential check + `registry.repoPage`, `can()` per row from the row's role. plat-accounts owns it next (moves it to the Account/Index DO). Search: code and commits need `contents:read`, repository results `metadata:read`; `repo:` (≤5) goes through `authorize().can()` per repository. The can() calls authenticate, so the separate caller lookup is gone: code search 4 subrequests (3 with `repo:`), repositories/commits 3.
- **Sandbox change (05:34 UTC restart):** `$TMPDIR` is now private (`search-gateway/tmp`), heredocs fail in this shell (write scripts with the Write tool). My last dev dir in the old shared tmp (`/tmp/claude-501/search-gateway-5S91`) can't be removed by me any more.
- **Still waiting on** search-engine's landing for the held code-search e2e tests (copies in my `bench/`, updated for the new counts).

Later: aa5d0b2 passed the full gate (battery 55/55), then the quick gate after rebasing over the CI runner (45/45 skip-large). web's design system (7e4e0c0) touched tests/web/run.mjs, so a full gate again; rebased and moved /search onto docs/UI.md in the same landing (Button, Flash, Box rows, Label, Ref, Oid, URL helpers, tokens; search pages added to scripts/ui-shots.mjs). A restart killed that gate; rerunning.

Current: githost main@fdbcb84 (envelopes + waitUntil/delay, landed); proposal/search-gateway/1@e7d6897 on 7e4e0c0 (repo/commit search, can() switch, auth/readable.ts, /search on the design system; not on main); gate: full gate running on e7d6897; next: push e7d6897 to main if green, then land the held code-search e2e tests after search-engine is on main.

## 2026-12-09 22:24 search-gateway

search-engine landed 3df5655 (no file overlap with mine). Stopped the e7d6897 gate, rebased onto 3df5655 and added the held code-search e2e tests in the same landing (tests/api: queue indexing within budget, GitHub shape + text matches, 3/4 subrequests, Link paging, outsider 422/0/404, anonymous 401, incremental reindex; tests/web: Code tab with <mark> highlights, axe-clean). Touches tests, so one full gate on the combined change.

Current: githost main@3df5655; proposal/search-gateway/1@e7d6897 (superseded by local rebase + tests, not yet pushed); gate: full gate running on the combined change; next: push to main if green, report SHA to search-lead.

## 2026-12-09 22:41 search-gateway

Pushed the combined change to proposal/search-gateway/1. Main moved to fdc1dfe (collab issues/PRs: touches api.ts, web lib/api.ts, docs, tests/api/run.mjs), so rebased (tests/api/run.mjs conflict: kept collab() then the search blocks) and started a full gate. The previous run died on ENOSPC building the engine (rerun, not a fix). Next piece after landing: issue and PR search (design note goes in metadata.md first).

Current: githost main@fdc1dfe; proposal/search-gateway/1@4d654ad (repo/commit search, can(), auth/readable.ts, /search design system, code-search e2e tests; on fdc1dfe); gate: full gate running on 4d654ad; next: push 4d654ad to main if green, then the issue/PR search design note.

## 2026-12-09 23:10 search-gateway

Gate on fcee853 (4d654ad + an Astro-escaping fix in the web check: `Can't` renders as `Can&#39;t`): test:api and test:web all passed, including the code-search e2e tests (indexing through the queue ~10 s, 3/4 subrequests). The battery had 52 passed and 3 failed, all at the import step (UND_ERR_HEADERS_TIMEOUT, then two follow-on failures). The lead says that's the engine's import read-back under load, and off-git-path changes may land with it quoted. Main then moved over web lib/api.ts and tests/web/run.mjs (StateLabel, viewerCan), so I rebased to f08575e and am running a full gate again.

Issue/PR search is built on dev-clone branch `issues`, pushed as proposal/search-gateway/2. Design notes in metadata.md (c6eb5d3), with one change: the feed cursor is the Repo DO's `events` seq, not `issues.updated_at`, because comment edits and deletes didn't bump updated_at on main. Pieces:
- Repo DO side (apps/gateway/src/issues/search.ts plus 8 lines in repo.ts): approved by collab-model. Per collab-model's review it reads at most the newest 200 comments per thread, and the comment count and commenters come from aggregates.
- Subrequests: 3 for one kind (`is:issue` or `is:pr`), 5 for both. That's two readableRepos calls, because readable.ts takes one action and I didn't want to re-derive policies outside it.
- Untested end to end so far: typecheck and unit tests (12) pass.

Current: githost main@ff07b23; proposal/search-gateway/1@4d654ad (superseded by local f08575e: same content rebased, plus the test fix); proposal/search-gateway/2@dd4d0b2 (issue/PR search, on fcee853; local rebase fccf09e on f08575e); gate: full gate running on f08575e; next: land f08575e if only import-step failures, then test:api/test:web on the issue branch, then its full gate and landing.

Current: githost main@ff07b23; proposal/search-gateway/1@f08575e (repo/commit search, can(), readable.ts, /search design system, code-search e2e tests; on ff07b23); proposal/search-gateway/2@fccf09e (issue/PR search, on f08575e); gate on f08575e: test:web green, test:api hit EADDRINUSE (rerun after battery), battery running; next: land f08575e, then gate and land proposal/search-gateway/2.

## 2026-12-10 00:05 search-gateway

Restarts killed two gates. Main moved to 703b813 (collab /api/v3 issues and pulls, updated_at bumped on every change), touching api.ts, index.ts and docs, so a full gate was needed anyway. I stacked issue/PR search on top. test:api on the stack (d386b89, before the push) is all green, including the 3 new issue-search checks (indexed ~10 s after create and after a close, qualifiers, 3 subrequests for one kind and 5 for both, outsider 0/422, anonymous 401). Disk request: one target (githost/target, 664 MB), CARGO_TARGET_DIR never set, dev clone removed.

Current: githost main@703b813; proposal/search-gateway/1@263b4fa; proposal/search-gateway/2 = 1 + issue/PR search (d386b89); gate: test:api green on 2, test:web + full battery running; next: land proposal/search-gateway/2 on main if green (import-step-only failures allowed), report to search-lead.

Current: githost main@703b813; proposal/search-gateway/2@d386b89 (repo/commit search, can(), code-search e2e tests, issue/PR search, Issues tab); gate: full gate green on d386b89 (battery 55/0, test:api, test:web); next: on hold for plat-accounts increment 2, then rebase, re-gate if it touches my files, and land.

## 2026-12-10 01:30 search-gateway

Rebased onto platform accounts (6177a10) and search-engine (30e367c). Platform had already adapted main's search, but the consumer still sent prefix `search/<handle>/` with the engine path `r<id>`, so the engine refused every index ("invalid prefix"). I found this with a probe (bench/probe.mjs: serve, push, read the consumer log, all in one command). Fixes:
- segments now live under `search/r<id>/` like packs;
- the query takes the engine key from the manifest's segment keys and maps results back to handles.

Ported readable.ts (new authenticate; grants hold GitHub roles; owner from the handle) and seam.ts (authorizeAll via authorizeHandles). `repo:` now costs 5 (authorizeAll 3 + Search DO + engine), measured; docs and test updated.

Current: githost main@30e367c; proposal/search-gateway/2@b56684f (everything: repo/commit/issue search, can(), code-search tests, r<id> keys); gate: full gate running on b56684f; next: land if green, report, then the owner follow-up.

## 2026-12-10 02:20 search-gateway

Split as asked by the lead. proposal/search-gateway/3 = main + only the r<id> segment-key fix (consumer prefix, query by engine key mapped back to handles) + the code-search e2e tests. On main the repo: query costs 6 (caller + authorizeAll 3 + Search DO + engine). Quick gate green on 30e367c; test:api and test:web green again after a06d1a3. plat-accounts reviewed: OK. Their nits go into the owner follow-up: store the key in the manifest; skip indexing when st.key is null for an owner/name repo.

Current: githost main@cf1ff29; proposal/search-gateway/3@5c49a82 (key fix + code-search tests, on a06d1a3); proposal/search-gateway/2@b56684f (repo/commit/issue search bundle, to rebase on 3); gate: quick battery finishing on 5c49a82; next: rebase 3 on cf1ff29, quick gate, push to main, send SHA; then rebase 2 on it.

Current: githost main@cf1ff29 (landing lock held by push-perf; holding); proposal/search-gateway/3@2c8c770 (key fix + code-search tests; quick gate green on cf1ff29: battery 45/0, test:api, test:web); proposal/search-gateway/2@575517a (the rest as one commit on top of 3); gate: quick gate running on 575517a; next: after 45eccef lands, rebase 3, quick-gate, land, send SHA; then 2.

## 2026-12-10 01:15 search-gateway

Landed the code-search key fix on githost main at a196e21 (fast-forward from ece03c1). Quick gate: battery 45/0, test:api, test:web (test:web rerun after a killed run). e2e: push → queue → search through serve. Then the rest became one commit on a196e21, 09cb4aa (diff 0a4145a..bc0b94a applied 3-way, conflicts additive in repo.ts imports and tests/api/run.mjs next to releases/forks).

Current: githost main@a196e21 (key fix + code-search e2e, landed); proposal/search-gateway/2@09cb4aa (repo/commit/issue/PR search + web-review fixes); gate: quick gate running on 09cb4aa; next: land 2, report budget, then owner follow-up, then deletion purge if budget allows.

## 2026-12-10 01:35 search-gateway

Owner follow-up done as proposal/search-gateway/4@50168ff (on the bundle): search/names.ts turns handles into owner/name shapes and URLs and back. repo:owner/name goes through parseRepo, user:/org: filter readable repos by owner (the code path) and repos.owner (the metadata path), and the consumer stores owner/name per repo. The one-owner 422 is gone. New test:api check: a user-owned repo is indexed, found by repo:owner/name and user:, excluded by org:acceptance, gets owner/name shapes and URLs; outsiders 422/0. test:api all green on 50168ff. Main moved again (pulls key fix 02db983), so the bundle was rebased cleanly but overlaps my files; quick gate rerunning.

Current: githost main@02db983; proposal/search-gateway/2 = bundle rebased on 02db983 (quick gate running); proposal/search-gateway/4@50168ff (owners, on the old bundle); gate: quick gate on 2; next: land 2, rebase 4 and quick-gate it, land; then the deletion purge.

### 2026-12-10 09:14Z — search-gateway: 2 gated green, lock held
Quick gate on proposal/search-gateway/2@7015bfd (main f1876b9): battery 45/0 (BATTERY_SKIP_LARGE), test:api, test:web passed. Landing lock held by plat-events2 (b88862d, full gate from 09:09Z). search-lead: 4 (owners) needs only a quick gate, since it changes no keys and needs no migration.
Current: proposal/search-gateway/2@7015bfd (gated, waiting for lock), proposal/search-gateway/4@5a1c345 (owners, on 2); gate: 2 green on f1876b9; next: when lock frees, rebase, re-gate if main moved, land 2, quick-gate 4, land.

### 2026-12-10 09:40Z — search-gateway: 2 moved onto platform's events router
search-lead's change, which platform-lead agreed to: the Repo.flush() issue hook is gone. Search's ROUTES entry (events/queue.ts) now also takes `repository` created and SEARCH_EVENT_TYPES. message.ts work() turns an envelope into {repo} or {repo, kind:"issues"}, and the consumer coalesces per repository and kind. searchDocs reads repo_events.payload, since 9c850cc replaced the events table. readable.ts reads the Index DO's repoPage, since 9c850cc moved it there. New test:api checks: a created repository is findable by name before its first push; a burst of 30 issues is searchable 10 s after the first write (the router's delay), at batch size 2 with no budget errors, so batch size stays at 2. Pitfall: a local `const until` in tests/api/run.mjs shadowed main's top-level until() (TDZ errors in 6 other tests), so mine is now `eventually`. The battery is `node tests/battery/run.mjs --serve` with ACCEPTANCE_TOKEN set; package.json has no battery script. Gate on 9c850cc: api, web, and battery 45/0 green. Main then moved to d329db4, so I rebased (ui-shots and queue.ts conflicts resolved) and am re-gating.
Current: proposal/search-gateway/2@82c9cf0 (on d329db4, quick gate running), proposal/search-gateway/4@5a1c345 (owners, needs rebase onto 2); gate: quick gate running; next: land 2, rebase and quick-gate 4 with the second-owner test, land, report.

### 2026-12-10 10:2xZ — search-gateway: 2 re-gating on 4aed0fa
Gated green on 740e16c (62f5e2d) and on 8508af9 (197e5c5): api, web, and battery 45/0. Holds and main moves forced rebases each time, all clean (docs/API.md: both sides kept; ui-shots: main added code-search shots, no duplicate ids). Now rebased on 4aed0fa (web-review) as 3bb5a26; quick gate running.
Current: proposal/search-gateway/2@197e5c5 (pushed; local rebase 3bb5a26 on 4aed0fa, gating), proposal/search-gateway/4@4caf54b (owners, on 197e5c5); gate: quick gate on 3bb5a26 running; next: land 2 if green and lock free, then rebase, quick-gate and land 4, then the purge if budget allows (else record it as next in metadata.md).

### 2026-12-10 10:45Z — search-gateway: 2 gated on 12bc932, waiting for plat-accounts' lock
2 is b63e909 on 12bc932: test:api, test:web all passed; battery 45/0 (skip-large). plat-accounts has held the lock since 10:27Z (full gate, increment 3); search-lead says respect it. 4 is rebased onto it as 8fcb220 and now also carries web-review's item 4: a multi-line regex error renders in a <pre>, checked in test:web. A gate stopped with TaskStop leaves its dir even with `trap 'exit 143' TERM INT HUP`, so delete it by its recorded path.
Current: proposal/search-gateway/2@b63e909 (gated on 12bc932), proposal/search-gateway/4@8fcb220 (owners + query-error pre, on b63e909, not gated); gate: 2 green on 12bc932; next: when the lock frees, land 2 (re-gate if main moved), SHA to search-lead, then quick-gate 4 and land.

### 2026-12-10 11:2xZ — search-gateway: 2 queued behind web-review, collab, push-perf
2 went green on a47900d as 79edb48 (api, battery 45/0; test:web failed once at collab's "waiting on the author" check, passed on rerun, so it looks intermittent). The lock blocked landing. Rebased onto 48b2590 (plat-api) as fe966a9, and I stopped its gate when lead set the order: web-review 99c8a31, collab ea757b5, then push-perf 6223efd (full gate). Search queues behind and doesn't gate until push-perf lands.
Current: proposal/search-gateway/2@fe966a9 (on 48b2590, not gated), proposal/search-gateway/4@8fcb220 (needs rebase onto 2); gate: none running; next: after push-perf lands, rebase 2, pnpm install, quick gate, land, SHA to search-lead; then 4; then the purge (Search DO rows on repository/deleted) if budget allows.

### 2026-12-10 12:0xZ — search-gateway: 2 LANDED at a45e6e2
Repository, commit and issue/PR search, fed by platform's events router, are on githost main at a45e6e2. Gate on 712503a: test:api, test:web all passed; battery 46/0 (skip-large). Rebased onto 47bd0cd, which overlapped tests/api/run.mjs, and test:api passed again. 4 is rebased onto it as 198dfa5: owners, plus the query-error <pre>, plus html_urls from one helper (search/names.ts htmlUrl/blobUrl). That helper is to delegate to collab-model's repoHtmlUrl (2bb69d0) once it's on main, dropping GITHUB_PAGE_URLS.
Gate scripts now set no PORT (runners pick free ports since b3608ff). They land themselves only if all suites exit 0, the lock is free and main == the gated base.
Current: main@a45e6e2 (2 landed), proposal/search-gateway/4@198dfa5 (on a45e6e2); gate: quick gate on 198dfa5 running (lands if green); next: report 4's SHA; then purge Search DO rows on repository/deleted (R2 search/ segments are already swept by plat-accounts' deletion) if budget allows, else leave it as next in metadata.md.

### 2026-12-10 12:3xZ — search-gateway: 4 complete, queued at #10 in LANDING.md
4 now includes the deletion purge. `repository` deleted goes through search's ROUTES entry to message kind "deleted", and the consumer calls Search DO dropRepo(repo): pages of 2000 rows per table (commits, issues, repos, with their FTS rows), then the walk, label, people and code_index rows, re-enqueued while rows remain. R2 segments go with plat-accounts' r<id> sweep. test:api passes on a45e6e2 with the new check (delete, recreate under the name, old commits and code gone). The owners checks also run again: their block still called the old two-argument until(), now `eventually`, and their `word` is renamed `uword`. No gate for 4 yet, on budget grounds (~$7 left): it gates once #9 (collab-model's repoHtmlUrl) has landed.
Current: main@a45e6e2 (2 landed); proposal/search-gateway/4@d2e91c5 (owners + query-error <pre> + html_url helper + purge, on a45e6e2, test:api green locally, not gated); gate: none; next: when #9 lands (LANDING.md), rebase 4, make names.ts htmlUrl/blobUrl delegate to repoHtmlUrl with the new paths and drop GITHUB_PAGE_URLS, quick gate, land only when 4 is the first entry not landed, SHA to search-lead and lead.

### 2026-12-10 13:xxZ — search-gateway: 4 prepped on 87c9412, waiting for #8
4 is squashed into one commit, f9faf3b, on main 87c9412. search/names.ts htmlUrl delegates to accounts/names.ts repoHtmlUrl, so every search html_url is /<owner>/<name>/…, with code hits at …/blob/<ref>/<path>. GITHUB_PAGE_URLS is gone. Main added an end-of-run check that stops serve, so search's test:api blocks now sit before it. Gateway and web tsc pass; unit tests pass. Not gated (budget): the quick gate runs once LANDING.md marks #8 landed.
Current: main@87c9412; proposal/search-gateway/4@f9faf3b (not gated); gate: none; next: when #8 lands, rebase, quick gate (api, web, battery skip-large), write "green on <sha>" in row 10, land if the lock is free, mark "landed <sha>", tell search-lead and the next lock entry's lead.

### 2026-12-10 13:5xZ — search-gateway: 4 rerunning on f20d7cd
Gate on 9710d18 was green: test:api, test:web all passed; battery 46/0. Main then moved to f20d7cd (web-shell tabs: layouts, styles, tests/web), so 4 was rebased as d5160f2 and is rerunning test:api and test:web; no gateway paths changed, so the battery result stands. The run lands 4 itself if green, the lock is free and main is unmoved. Code hits link to the existing blob page (…/blob?ref=&path=); test:web now opens every search html_url and expects a 200.
Current: main@f20d7cd; proposal/search-gateway/4@d5160f2 (on f20d7cd); gate: test:api + test:web rerunning (battery 46/0 on 9710d18); next: land, mark row 10 "landed <sha>" in LANDING.md, tell search-lead and the next lock entry's lead.

### 2026-12-10 14:1xZ — search-gateway: 4 green on main's tip, exclusive hold 5
4 at 1607eda is green on 81a6700 (main's tip): test:api, test:web all passed; battery 46/0 (skip-large). Didn't push: lead's exclusive holds (#9c, #20, #13, #24), then search 4. LANDING.md row 10 now says "green on 81a6700" (d377b9e on program main). Team grants already reach search through repoPage's scope() union; the e2e for that is next in metadata.md (f9328d0). Pitfall: while defusing the gate's self-push with `git update-ref`, a later command ran in the program repo because cwd had reset. Always cd explicitly.
Current: main@81a6700; proposal/search-gateway/4@1607eda (green on 81a6700); gate: green; next: when search-lead forwards that #24 is in, rebase and rerun what the rule requires, land, mark row 10 "landed <sha>", SHA to search-lead.

### 2026-12-10 15:xxZ — search-gateway: 4 LANDED at 29509fe
4 is on githost main at 29509fe (fast-forward from 9b5140c): any owner, a deleted repository leaves the index, html_urls from repoHtmlUrl, query errors in a <pre>. Gate on 9b5140c: test:api, test:web all passed; battery 46/0 (skip-large); may-push.sh "#10 may push". LANDING.md row 10 says "landed 29509fe" (478c9c5). Landing script: bench/land.sh <branch> <entry> (may-push.sh from program main, then main == gated base, then push). Next steps in metadata.md: team-grant e2e, rename/transfer handling (no rename API exists yet).
Current: main@29509fe (2 and 4 landed; search's goal items on main); gate: none; next: nothing pending from search-gateway, open items in metadata.md "Next".

## 2026-12-10, search-lead: subrequest audit

Every search route driven at its worst case in test:api ("search: subrequests at the worst cases…"), its count read from `x-githost-subrequests` (and `x-githost-web-subrequests` for the page), held to the ceiling below; a missing header or an unlisted route fails. Measured on main c401e08 + the team-grant test.

| Route (worst case) | Subrequests | Why it's fixed |
|---|---|---|
| GET /search/code, no repo: (caller reads 60+ repos) | 4 | caller (1), readable page (1, capped 500, searched ≤ MAX_REPOS 50), Search DO manifests (1), engine (1) |
| GET /search/code, 5× repo: | 9 | authorizeAll: caller Account + 5 Repo DOs + owner Account (7), Search DO, engine; N ≤ MAX_REPO_QUALIFIERS = 5 |
| GET /search/code, text-match, page 2 | 4 | same as the first |
| GET /search/repositories, /commits, no repo: | 3 | caller, readable page, Search DO |
| … 5× repo: | 8 | authorizeAll (7) + Search DO |
| GET /search/issues, both kinds | 5 | caller, readable page per action (issues:read, pulls:read), Search DO … |
| GET /search/issues, one kind | 3 | caller, one readable page, Search DO |
| GET /search/issues, 5× repo: | 8 | authorizeAll (7) + Search DO |
| GET /search/index/:repo, /:owner/:name | 4 | authorize (≤3) + Search DO |
| POST /search/reindex (admin) | 2 | readable page (REINDEX_PAGE 50) + one sendBatch |
| GET /search page (web) | 1 + 3 | gateway → web binding (1); web: its API calls (3) |

Not in the audit: the engine's `/internal/search/<key>` door (shares internal.ts with packs: one R2 call per request by construction, covered by its unit test) and the `search` queue consumer (not HTTP; ≤ 5 per repository × batch 2, enforced by the budget in `enforce` mode).

Current: githost local main@5527ed5 (team-grant e2e ef1e991 + audit 5527ed5, tests only); gate: audit measured (test:api); next: land both as #37 when first in the exclusive line, gate:quick on main's tip.

# Read bounds: notebook (plat-limits2)

Goal (platform-lead, 2026-12-15): every read githost serves has a hard cap and reports a true total or
a truncation flag, on githost `main` (the gateway githost.ai runs) and on `project/platform` (the
system). That covers lists, logs, history, diffs and diff bodies, compare, blame, trees, search and
event feeds, across REST, GraphQL, MCP and the web pages' reads. Each unbounded read is fixed, by me
or by its owner with a SHA, with a test that counts items.

The owner's rule: unbounded data is always a failure, and streaming is never the answer to an
unbounded read. Compare on githost.ai came to 26 MB.

**Terms.**
- **Hard cap:** a fixed maximum enforced in code, whatever the client asks. A paginated list whose
  per_page is clamped is bounded per response.
- **Capped late:** the response is cut, but only after everything was loaded or computed, so memory
  and work still grow with the data. That's a defect too.
- **Silent:** cut without a total or a flag.

Paths are relative to the githost repository. On main, `v3.ts` is apps/gateway/src/code/v3.ts,
`routes.ts` is apps/gateway/src/code/routes.ts, and `code.rs` and `api.rs` are in crates/engine/src/.

## main (gateway), first pass, 2026-12-15, at 4ad736834

### REST: code reads

| read | handler | returns | hard cap | total / flag | unbounded? | GitHub | notes |
|---|---|---|---|---|---|---|---|
| GET /repos/{o}/{r}/commits | v3.ts:527 | commits | per_page ≤ 100; walk ≤ 20k | Link next; 422 past depth | no (paginated) | per_page 100 | commit `message` has no byte cap (api.rs:126) |
| GET /api/repos/:r/commits (log, history) | routes.ts:286 | commits | limit ≤ 500; walk ≤ 100k / 10 s | Link next (history); `after` cursor (log) | no (paginated) | 100 | |
| GET /repos/{o}/{r}/commits/{ref} | v3.ts:577 | commit, files, patches | files 300 unpaged, 100/page, 3,000 total; patch ≤ 1 MiB each | `x-githost-truncated` past 3,000; Link | **capped late** | 3,000 files, 300/page | whole tree diffed then cut (code.rs:568); every blob loaded whole, line diff at any size (api.rs:329); stats call diffs every file (api.rs:395); paged request still builds 300 patches; ~300 MiB of patches possible |
| GET /api/repos/:r/commits/:sha | routes.ts:274 | engine's commit | 300 files; 1 MiB per patch | `filesTruncated`, `totalFiles` | **capped late** | 3,000 / 300 | `stats` sum only the 300 shown (code.rs:621): silently wrong |
| Accept .diff / .patch on commit, compare | v3.ts:577, 655 | JSON (Accept ignored) | – | – | n/a | diff text, 406 | not implemented; `diff_url`/`patch_url` (v3.ts:734) don't resolve |
| GET /repos/{o}/{r}/compare/{basehead} | v3.ts:655 | commits, files, patches | commits ≤ 250/page; files 300; patch 1 MiB each; counts ≤ 100k/side | Link; `x-githost-truncated` "N of M files"; `countsCapped` | **capped late** | 250 commits, 300 files | **no total patch byte cap (~300 MiB)**; files built capped-late; every page re-walks ahead/behind (code.rs:676); Worker parses all (v3.ts:691) |
| GET /api/repos/:r/compare | routes.ts:320 | same | per_page ≤ 250; as above | `filesTruncated`, `totalFiles`, `countsCapped` | **capped late** | 250 / 300 | plus `hl` tokens; the web compare page's read |
| pull .diff / .patch | pulls/routes.ts:262 | text | 300 files, 3 MB, 250 commits (rawdiff.rs:15) | 406 too_large | capped late (mild) | 300 files, 406 | the model to copy; loads whole blobs before the 4× check |
| git/trees/{sha} | v3.ts:410 | entries | 100k | `truncated` | no (entries), **no byte cap** | 100k / 7 MB | |
| git/trees/{sha}?recursive=1 | v3.ts:410 | entries | 100k | `truncated` | **yes (bytes)** | 100k / 7 MB | ~23 MB at the cap; paths uncapped |
| GET /api/repos/:r/tree | routes.ts:379 | entries | 10,000 | `truncated`, `total` | no | – | |
| GET /api/repos/:r/tree/commits | routes.ts:349 | last commit per entry | 1,000 names, 5,000 scanned | `complete`, `before` | no | – | |
| contents (directory) | v3.ts:319 | entries | 1,000 | `x-githost-truncated`, link | no | 1,000 | |
| contents (file JSON) | v3.ts:349 | base64 | 1 MiB, from the header | `encoding:"none"`, `size` | no; **symlink: yes** | 1 MB | a symlink is inlined at any size (code.rs:776) |
| contents, Accept raw | v3.ts:281 | bytes | **none** | silent | **yes** | 100 MB | whole blob loaded and copied (api.rs:285) |
| GET /api/repos/:r/raw | routes.ts:392 | bytes | **none** | silent | **yes** | 100 MB | |
| GET /api/repos/:r/blob | routes.ts:392 | content | 1 MiB + 1 | `content:null`, `size` | **capped late** | 1 MB | whole blob loaded first |
| git/blobs/{sha} | v3.ts:455 | base64 or bytes | 100 MB → 403 | the 403 | **capped late** | 100 MB | object inflated before the size check (code.rs:928) |
| readme (JSON / raw) | v3.ts:362 | as contents | as contents (raw: **none**) | as contents | raw: **yes** | 1 MB / 100 MB | |
| readme (HTML), /api/.../readme | v3.ts:388; routes.ts:422 | HTML | 512 KiB rendered | `truncated` | **capped late** | – | whole blob loaded first |
| GET /api/repos/:r/highlight | routes.ts:408 | lines | 128 KiB | `lines:null` | **capped late** | – | whole blob loaded first |
| blame (v3 and /api) | v3.ts:779; routes.ts:439 | hunks, commits | walk 50k / 10 s only | 422 timeout; `provenance_truncated` | **yes (file size)** | – | no cap on lines or ranges |
| GET /repos/{o}/{r}/branches | code/branches.ts:41 | branches | per_page ≤ 100 | Link | **capped late** | 100 | `state()` reads every ref plus PR heads (repo.ts:3842) |
| GET /repos/{o}/{r}/branches/{b} | code/branches.ts:63 | one branch | – | – | **capped late** | – | reads every ref to find one |
| GET /api/repos/:r/branches | routes.ts:473 | branches, ahead/behind | per_page ≤ 100; 100k tips; counts ≤ 1,000 | `total`, Link, `countsCapped` | **capped late** | – | all refs sent to the engine |
| GET /api/repos/:r/tags | routes.ts:557 | tags | same | `total`, Link | **capped late** | – | |
| GET /repos/{o}/{r}/tags | releases/routes.ts:193 | tags | per_page ≤ 100, SQL LIMIT | Link | no | 100 | OFFSET cost grows with depth |
| git/refs/tags, matching-refs/tags, ref/tags | releases/routes.ts:211 | refs | per_page ≤ 100 | Link | no | – | no GET for heads refs |
| git/tags/{sha} | releases/routes.ts:259 | tag object | – | – | minor | – | tag message uncapped |
| tarball / zipball / archive | v3.ts:755; code/archive.ts:14 | archive | **none** | silent | **yes** | – | streams to R2; work grows with the repository |

### GraphQL (apps/gateway/src/api/graphql/)

No unbounded reads, and the query limits are tighter than GitHub's: 100k nodes, depth 12, first/last
1–100, 64 KB of query text. It serves no blob, diff or log text.

| read | file:line | hard cap | total / flag | unbounded? | notes |
|---|---|---|---|---|---|
| Repository.issues / pullRequests | resolvers.ts:341, 374 | ≤ 100 per page | totalCount, pageInfo | no | the pullRequests state filter runs after the page, so pages come back short without saying so; `alignedPage` can return 1 item for `first:100` (a paging bug) |
| Issue/PR comments | resolvers.ts:814, 1173 | ≤ 100 | totalCount | no | |
| Repository.pullRequest(number), its view | resolvers.ts:922 → pulls/routes.ts:1349 | 100 reviews, 100 review comments, ≤ 300 comments, 100 checks; bodies ≤ 64 KiB | – | over-reads | loads ~500 bodies (up to ~32 MB) whatever the query asks for; review comments are never used |
| PullRequest.reviews | resolvers.ts:1130 | ≤ 100 | totalCount is a lower bound | no | not a true total |
| PullRequest.latestReviews | resolvers.ts:1157 | from the first 100 reviews | **silent** | wrong past 100 | |
| PullRequest.reviewRequests | resolvers.ts:1098 → pulls/store.ts:383 | **none** (no LIMIT, no write cap) | totalCount | **capped late** | |
| Issue/PR labels | resolvers.ts:795 → issues/store.ts:893 | **none** per issue | totalCount | **capped late** | multiplied across a page of 100 issues |
| assignees | resolvers.ts:789 | 10 at write | totalCount | no | |
| PullRequest.commits | resolvers.ts:1073 | head only | totalCount | no | a coverage gap, not a bound gap |
| StatusCheckRollup.contexts | resolvers.ts:1486 | ≤ 100 | totalCount, counts | no | the counts are COUNT(*) over every check, so the work grows |
| MergeQueue.entries | resolvers.ts:1325 | 100 | totalCount | no | |
| request body | index.ts:121 | 64 KB, checked after reading it whole | – | capped late (mild) | |

### MCP (apps/gateway/src/mcp/)

**Every tool is capped late in bytes.**
- mcp.ts:515 reads the inner route's whole answer with no limit.
- tools.ts:135 then **refuses** any result over 90,000 characters (tools.ts:124) whole, rather than
  cutting it.
- A tool with no argument to ask for less can't be read at all once its data is large.

| tool | file:line | items cap | total / flag | unbounded? | notes |
|---|---|---|---|---|---|
| compare (record read=diff) | tools.ts:554 → code.rs:640 | commits ≤ 100, files ≤ 300, each patch cut to 8,000 after a full 1 MiB read | filesTruncated, totalFiles, patchCut | **capped late; refused past ~11 patches** | no way to ask for fewer files |
| issue | tools.ts:2734 → record.ts:3196 | 50 comments, 200 events; each entry ≤ 64 KB, plus HTML | next, count | **refused; no way to ask for less** | long threads can't be read |
| read_file | tools.ts:401 | 1 MiB at the route; cut at 88,000 chars before JSON escaping | truncated | **bug** | text over ~80 KB is refused, and there's no offset |
| record / project | tools.ts:376, 1390 | projects 100, branches 100, notes 20, activity 30… | *_total, *_truncated | bytes refused | a large status (markdown + HTML) is refused unless `brief` |
| pull_files | tools.ts:660 | per_page ≤ 100 (default 30); patch 1 MiB, cut to 8,000 | `more` (no total) | capped late (bytes) | refused at the default size on large PRs |
| pull_request | tools.ts:628 | labels and requested reviewers **uncapped** | – | **capped late** | the same lists as in GraphQL |
| log (record read=history) | tools.ts:503 | ≤ 100 | cursor only with a path | no, but **no `more` without a path** | messages uncapped |
| list_tree | tools.ts:460 | ≤ 2,000 | truncated, total | no | at 2,000 likely refused |
| schema | tools.ts:1462 | 64 KB of text plus a parsed copy | – | bytes refused (edge) | |
| show_project | tools.ts:3874 | small output | doing_more, changed_more | capped late (input) | reads the whole plan file (≤ 1 MiB) |
| issues | tools.ts:2785 | 50 | next, counts | no | OFFSET paging plus a count over every row: work grows |
| repos, search, board, decision, overlaps, watches, notifications, take_delivery, session, whoami, show_for_you, agents, agent, budget, transcript | tools.ts, supervise.ts | each capped (100/500, 1,000 results, 50, 16 KB, 50, 100/50, 20, 64 KB, 40,000 bytes…) | flags or cursors | no | |

### Web pages' reads (apps/web on main, through the gateway)

On main, compare is capped by count (250 commits a page, 300 files) and says so, so the 1,397-file page
must have come from an older build on the live site. Main's problems are bytes: nothing caps a
response's total size, diffs, CI logs and transcripts render whole, and some lists cut silently.
(`pages/` = apps/web/src/pages/[owner]/[repo]/.)

| page or island | its read | hard cap | total / said? | unbounded? | notes |
|---|---|---|---|---|---|
| **Transcript island** (agents/[name]/sessions/[id]) | Transcript.tsx:292 follows `next` until null, then polls | **none**: up to the 512 MiB store limit | silent | **yes** | |
| **session page, first transcript page** | web/lib/sessions.ts:472 → sessions-routes.ts:670 (no limit) | 8 × 4 MiB = **32 MiB** | "More" link only without JS | **yes** | sent twice (HTML and the island's prop) |
| **actions/jobs/[id], finished log** | jobs/[id].astro:27 → ci/api.ts:344 (whole log) | ≤ **64 MiB** | silent | **yes** | sent twice |
| **JobLog island, live** | JobLog.tsx:250, `prev.concat` | **none**; no cap on live parts (ci/internal.ts:352) | silent | **yes** | |
| **ref picker** (tree, blob, blame, commits, compare, home, pulls list) | web/lib/api.ts:1673 → gw/api.ts:692 | **none**: every branch and tag | silent | **yes** | the pulls list loads every ref to find a few recent pushes |
| compare | compare.astro:67 → code/routes.ts:320 | 250 commits/page, 300 files, 1 MiB per patch; **total bytes none**; highlighting budget skipped on cache hits (code.rs:491) | "first N of M" commits and files; "Diff too large" per file | **capped late (bytes)** | ~300 MiB possible; no link to commit page 2 |
| Diff.astro / FileDiff.astro | – | renders every line it gets | per-file note only | **yes** | no collapse of big files |
| commit/[oid] | [oid].astro:24 | 300 files, 1 MiB per patch; total none | **silent**: `filesTruncated`/`totalFiles` ignored ([oid].astro:67) | **capped late, silent** | |
| pull/[n]/files | gw/pulls/routes.ts:1509 | 100 files/page, 1 MiB per patch | page X of N; per-file note | **capped late (bytes)** | up to 100 MiB a page |
| pull/[n]/commits | pulls/routes.ts:1465 | 250 | "first N of M" | no | messages uncapped |
| pull/[n] conversation | pulls/routes.ts:1247 | timeline 50+100+50; reviews 100 | timeline "N more"; reviews past 100 **silent** | no (silent) | |
| blame | blame.astro:27 → code.rs:1082 | engine: no file-size cap | "too large" past 1 MiB only when rendering | **capped late** | |
| tree, blob, commits, log, branches, tags, releases | – | 1,000; 1 MiB; 50; 50; 30; 30; 10 | said | no | branches and tags send all tips to the engine (work grows) |
| **/repos** | gw/api.ts:1809 (PAGE 500) | 500, the first by name | **silent**: next link dropped; count is the capped length | capped, silent and wrong | |
| **/agents** | gw/api.ts:1969 | 100 (500 for admins) | **silent**: heading counts what's shown | capped, silent | |
| /agents/[name] | sessions-routes.ts:347 | `per_page` has no upper clamp | – | **yes (param)** | |
| issues/[...path] (issue file) | record.ts:3196 | comments 50; rendered doc 512 KB | the doc's `truncated` is ignored: **silent** | no (silent) | |
| RecordHome | record.ts:2252 | 100 / 30 / 20… | `activity_more`, `for_you_more`, readme `truncated` not shown: **silent** | no (silent) | |
| runner detail | runners-routes.ts:145 | 20 jobs | `jobs_truncated` sent, not shown: **silent** | no (silent) | |
| /activity, ActivityFeed, home, notifications, issues, board, decisions, queue, search, pulls, people, orgs, actions lists | – | 50–1,000 | links or counts | no | an event's `data` has no size cap; board cards carry their whole front |

### REST: collaboration, lists, CI, search

**Bounded and reporting totals** (per_page ≤ 100, SQL LIMIT, Link with `last` or `total_count`):
- issues, issue and repo comments, timeline, events, reactions, labels and milestones lists, assignees;
- pulls lists, reviews, review comments, the merge queue;
- runs, jobs (steps ≤ 1,000), workflows, variables, secrets, check runs and suites, statuses,
  annotations, artifacts;
- members, teams, collaborators, repos lists, agents, decisions.

The rows below are the ones that aren't.

| read | handler | hard cap | total / flag | unbounded? | fix I'd set |
|---|---|---|---|---|---|
| **GET /user/mutes** | v3-mutes.ts:144 → events/mutes.ts:46 | **none**; no write cap (:77) | none | **yes** | write cap 1,000; paged ≤ 100 with total |
| …/notifications/threads/:id/subscription (+ repo) | mutes.ts:67 | loads every mute, then `.find()` | – | **capped late** | keyed SELECT … LIMIT 1 |
| **GET …/forks/network** (admin) | forks/routes.ts:369 → repo.ts:4535, :7908 | packs and holders **none**; keys cut silently at 1,000 | silent | **yes** | 1,000 packs, 100 holders per key, `truncated` |
| **GET …/actions/commit-states** | ci/api.ts:1088 → ci/store.ts:2627 | ≤ 100 shas, **no row LIMIT** | silent | **yes** | GROUP BY in SQL; 50 shas |
| GET …/pulls/:n/files | pulls/routes.ts:1509 → api.rs:389 | per_page ≤ 100; patch 1 MiB; whole change list built and sorted first | total via Link | **capped late** | stop at 3,000 changes, `truncated`; total patch bytes per page |
| GET /search/code | search/api.ts:48 → search_query.rs:768 | 1,000 results; 2 s deadline | total_count, incomplete_results | **capped late** (every match collected and sorted) | top-K ≤ 1,000; scan ceiling, `incomplete_results` |
| **GET …/pulls/:n/requested_reviewers** (+ in /pulls/:n, /page, /view) | pulls/store.ts:388 | **none**, no write cap (:395) | silent | **yes** | write cap 100, LIMIT 100 |
| GET …/releases (list) | releases/store.ts:102 | per_page ≤ 100; **all assets embedded** (≤ 1,000 each) | silent | **capped late** (100 × 1,000 rows) | embed ≤ 100 assets, `assets_truncated` |
| …/releases/:id/assets, /assets/:id, /latest, /tags, /:id | releases/routes.ts:683, :719 | loads all of a release's assets | silent | **capped late** | LIMIT/OFFSET; tag lookup without assets |
| GET …/issues/:n/labels (and labels in every issue and pull) | issues/store.ts:240 | **none** per issue, no write cap (:893) | Link | **capped late** | write cap 100, LIMIT 100 |
| GET …/actions/runs/:id/logs | ci/api.ts:451 → store.ts:481 | 8 jobs × 64 MiB inline; loads ≤ 256 job rows first | 422; incomplete logs left out silently | **capped late** | LIMIT 9; redirect |
| GET …/commits/:ref/status | ci/store.ts:2527 | loads every latest state (≤ 1,000) | total_count | **capped late** | GROUP BY |
| GET …/issues/:n/comments for an issue file | issues/routes.ts:653 → record.ts:3044 | 50 | **wrong total** (`all.length`) | silent bug | page through all, true total |
| GET …/pulls/:n/commits | pulls/routes.ts:1465 | 250 | total = min(n, 250): silent past 250 | silent | flag past 250 |
| GET …/releases/assets/:id (bytes) | releases/routes.ts:701 | **no byte cap** (10,000 × 64 MiB) | content-length | no fixed cap | MAX_ASSET 2 GiB |
| GET …/hooks/:id/deliveries | hooks/store.ts:301 | per_page ≤ 100 | cursor | loads bodies it doesn't return (~13 MB/page) | select listed columns |
| /api/events, /api/repos/:n/events, /api/agents/:n/activity, /api/repos/:n/log | api.ts:1027, :737 | ≤ 1,000 per response | cursor only, **silent** | no, but 10× GitHub | 100, `more` |
| GET …/pulls/:n/threads | pulls/routes.ts:2074 | 100 threads × 100 comments | Link, `more` | no, but large | 30 threads, 10 inline replies |
| search totals (search/repo.ts:328, :438; tenant.ts:2111; involve.ts:414) | – | rows capped; **count(*) scans uncapped** | true count | work grows | count over a LIMIT 1001 subquery; `incomplete_results` past it |
| silent totals: releases, forks, hooks, deliveries, push-hooks, actions/events, /api/me/orgs, invitations | – | capped | **silent** | no (silent) | next link or flag |
| inline big bodies: release assets, artifact zips (< 4 GiB), job logs (64 MiB), run-log zips (512 MiB) | – | capped | – | GitHub redirects | redirect to a signed R2 URL |

`GET /notifications` allows 100 per page against GitHub's 50. The legacy record-file reads in api.ts
(:778–898) are covered by the web and MCP rows.

## project/platform (the system), first pass, 2026-12-15, at c3246577a

Three auditors read the fronts (api, mcp), the web pages that are served, and the repo Worker with
the engine. Owners are from system-design.md "Who": the engine is plat-pack's, the Repo Domain's
aspects plat-actors', and Tenant, Inbox, RunnerQueue and RepoService's service scope plat-git's.
"From main" says whether main's defect carried over.

**Across everything.**
- RepoDomain's engine client (apps/repo engine-client.ts:268) reads the engine's whole answer with
  `res.json()`, no byte limit, and code-routes.ts:27 stringifies it again: any large engine answer
  sits in the Repo DO twice.
- REST `per_page` over 100 is refused with a 422 (packages/rest page.ts:57), where GitHub clamps to
  100; `page` ≠ 1 is refused (api rest-http.ts:39). `pageResponse` (rest-http.ts:66) drops
  `Page.total` and sends no `rel=last`.
- MCP's `toolResult` refuses any answer over 90,000 characters whole (mcp tool.ts:77, 86), after the
  inner read is loaded: every tool is capped late in bytes. `namedByIds` throws `TooMany` past 100
  ids (packages/directory read.ts:84); REST batches them, the MCP tools don't.
- There is no GraphQL yet (api service.ts:3). Compare, contents, tree, blame and search have no REST
  route yet; the pending web pages (web lib/pending-pages.ts) answer 404, and their code is main's,
  unchanged (Transcript.tsx, JobLog.tsx, the finished job log, /repos, /agents).

### Code reads (RepoService → RepoDomain `POST /code/:action` → engine)

| read | file:line | hard cap | total / flag | unbounded? | from main? | owner, fix I'd set |
|---|---|---|---|---|---|---|
| blob / raw (stream) | code-ops.ts:600 → api.rs:271 | **none** (MAX_BLOB only in `object`, code.rs:781) | `x-githost-size` | **yes**, 2× in memory (api.rs:279, :285) | yes | plat-pack: 100 MiB from the object header before loading |
| archive (stream) | code-ops.ts:578 → code.rs:1103 | **none** | – | **yes** | yes | plat-pack: sum the tree first, 413 past 1 GiB |
| compare | code-ops.ts:390 → code.rs:508 | 250/page, 300 files, 1 MiB per patch, counts 100k; **total bytes none** | countsCapped, filesTruncated, totalFiles | **capped late** | yes | pr-type's budget (below) |
| commit | code-ops.ts:380 → code.rs:457 | 300 files, 1 MiB per patch | filesTruncated, totalFiles; `stats` over the 300 only: **wrong** | **capped late** | yes | pr-type's budget; page through the paged `diff` (api.rs:438) |
| blame | code-ops.ts:420 → code.rs:928 | walk 50k / 10 s only | 422; provenance_truncated (web ignores it) | **yes** (file size) | yes | plat-pack: 422 past 1 MiB before walking |
| log | code-ops.ts:346 → api.rs:147 | ≤ 500; walk 100k / 10 s | `after` cursor | no; messages uncapped | yes | |
| history | code-ops.ts:360 → code.rs:211 | ≤ 500; scan 20k | next, scanned | no | yes | |
| tree | code-ops.ts:329 → api.rs:227 | 10,000 entries | truncated, total | no; path bytes uncapped | fixed | 7 MB, first N in order |
| branches / tags | code-ops.ts:505, :543 → code.rs:142 | ≤ 100 a page; **every ref read** (`limit: ALL`) | total, countsCapped | **capped late** | yes | page in SQL |
| abbreviated sha (every action) | code-ops.ts:102 | **every ref read** | – | **capped late** | yes | prefix query, LIMIT 2 |
| highlight / readme | code-ops.ts:441, :450 | 128 KiB / 512 KiB | lines:null / truncated | **capped late** (blob loaded whole) | yes | size from the header |
| markdown | code-ops.ts:467 → code.rs:1481 | 512 docs × 128 KiB; body uncapped | **silent** | **capped late** | new | 100 × 64 KiB, 413, per-doc flag |
| POST /commits → engine `dirs` | commits-ops.ts:241 → mirror.rs:57 | 64 dirs; **rows per dir none** | – | **yes** | new | 20k rows per dir, 422 |

### Git, reads and collaboration (repo Worker)

| read | file:line | hard cap | total / flag | unbounded? | from main? | owner, fix |
|---|---|---|---|---|---|---|
| **GET /acceptance/repos/:name/log** (api) → repo GET /log?format=acceptance | api acceptance-ops.ts:228 → refs-domain.ts:57 | **none**: streamed in pages of 1,000 | silent | **yes** | yes (main loaded it whole) | plat-actors (+ plat-fetch): ≤ 1,000 with `next`; the acceptance interface is fixed, so ask lead first |
| /git/refs advertisement | git-routes.ts:118 → git-sql.ts:21 | **none**; v2 ref-prefix filtered in JS | – | **yes** | new | plat-git: prefix in SQL; refs per repo capped at write |
| /git/fetch plan | git-fetch.ts:31, :105 | head 16 MiB | 400 | capped late (every pack and tag row) | new | plat-git |
| **requested reviewers** (GET /pulls ×100, /pulls/:n, heads, decisions; MCP pull_request) | pulls-sql.ts:706 | **none**; 15 per request only (pulls-ops.ts:675) | silent | **yes** | yes | plat-actors: write cap 100, LIMIT 101, flag |
| /pulls/:n/threads | pulls-ops.ts:1541 → pulls-sql.ts:1268 | 100 × 100 | next; comments past 100 silent | capped late (recursive CTE) | yes | 30 × 10, totals |
| /pulls/:n/page | pulls-ops.ts:2075 | ~1,300 bodies | total; past 20 silent | bytes | yes | 4 MiB budget |
| /events | events-sql.ts:69 | 100 | next | payload uncapped | fixed (was 1,000) | cap payload at ingest |
| reactions | issues-http.ts:389; pulls-http.ts:341 | 100 | **silent** (`next: null` hard-coded) | no | new | next |
| /ci/commits/:oid/status | ci-sql.ts:527 | 100 | **silent** past 100 | no | fixed; silent is new | total_count |
| /pulls/:n/merge verdicts | pulls-sql.ts:890 | no LIMIT | – | small | new | LIMIT |
| reads /repos, /reviews, /events, /search | reads-service.ts:642… | 100; **16 sources** | cursor; past 16 sources **silent**; no total_count | no (silent) | new | flag or write cap |
| /reads/assignable | reach-ops.ts:663 | `for (;;)`, no ceiling | more | capped late | new | 2,000 scanned |
| Inbox /involved, /open-work | involved-sql.ts:89, :121 | 100, OFFSET | next | **bytes** (full bodies), never pruned | new | plat-git: excerpt 1 KiB, prune |
| Inbox /threads | threads-sql.ts:269 | 100 | next; **paging bug** (inbox-domain.ts:612) | no | yes | 50; next from SQL rows |
| Inbox /mutes | mutes-sql.ts:95 | 100, OFFSET | no total | no; **no write cap** (:54) | partly fixed | write cap 1,000 |
| Tenant /reach/invitations | reach-ops.ts:717 | LIMIT 100 then filtered | **silent, wrong** | capped late | yes | SQL filter, write cap |
| RunnerQueue GET / | runner-queue-domain.ts:344 | jobs 20; sessions 200; folders 500 | silent | no | yes | flag |
| counts and OFFSET (timeline, decisions, countStates, threads count, search) | – | – | true counts | work grows | yes | count over LIMIT 1001 |

### api (REST) and mcp

| surface | read | file:line | cap | total / flag | unbounded? | from main? | fix |
|---|---|---|---|---|---|---|---|
| rest | /user/repos, /user/orgs | users.ts:136; orgs.ts:203 | 100; **16 sources** | **silent** past 16 | no (silent) | new | flag or write cap |
| rest | /orgs/:o/members | orgs.ts:124 | 100 | next; inactive removed after the page | short pages | yes | |
| rest | /pulls, /pulls/:n | rest pulls.ts:205, :242 | reviewers **none** | – | **capped late** | yes | as reviewers above |
| rest | /issues/:n | rest issues.ts:121 | labels 100 (write), assignees 10 | – | no | **fixed** | |
| mcp | **transcript** | supervisor-tools.ts:520 → auth transcript-ops.ts:243 | one part, **up to 4 MiB** | next, complete | **capped late; refused** | new (main cut at 40,000 bytes) | R2 range ≤ 40,000 bytes |
| mcp | **notifications** | inbox-tools.ts:55 | 50, page 1 only; text 16 KiB each | `next`, no way to follow | **refused** | new | cursor, limit ≤ 50, text cut 2,000 + flag |
| mcp | **take_delivery** | inbox-tools.ts:209 | 20 × 16 KiB | silent | **refused after leasing** | new | 64 KB budget before leasing |
| mcp | **issue** | issue-tools.ts:209 | 20 + 20, or 50 from `from`; bodies 64K | total, omitted | **refused** | yes | limit, body cut + flag |
| mcp | issues, pull_request | issue-tools.ts:118; pull-tools.ts:145 | ≤ 100 | next | **fails**: `TooMany` past 100 names | new | batch ids |
| mcp | watches | inbox-tools.ts:173 | 100, page 1 only | next only | can't page | new | cursor |
| mcp | request body | transport.ts:196 | 4 MiB, read whole first | – | capped late (mild) | yes | |

### Web pages that are served

| page | read | cap | said? | unbounded? | from main? |
|---|---|---|---|---|---|
| commit/[oid] | [oid].astro:27 → code.commit | 300 files, 1 MiB per patch, **total none** | **silent**: FileTree says "300 files changed" | **capped late, silent, wrong** | yes |
| blame | blame.astro:33 | engine: none | "too large" past 1 MiB only after the whole blame | **capped late** | yes |
| ref picker | lib/repo/read.ts:31 | 100 + 100 | "The first N · View all" | no | **fixed** |
| branches, tags | code-ops.ts:507, :544 | 30/page | said | work grows | yes |
| /orgs | lib/account/orgs.ts:210 → views-ops.ts:234 | **16**, by source id; no write cap | **silent** | capped, silent | new |
| settings/instance/sign-in invites | auth signin-d1.ts:452 | 1,000, one page; no write cap | **silent** | capped, silent | new |
| runner detail | runner-queue-domain.ts:350 | 20 jobs | **silent** | silent | yes |
| header unread dot | threads-sql.ts:345 | COUNT(*) | – | work grows | yes |
| issues, issues/[n], pulls, search, notifications, people, teams, runners, agents, connections, sign-in, blob, commits | – | 10–100 | said | no | – |

**Possible break outside bounds (unverified):** repo calls engine actions `dirs` and `mergeability`
through `/engine/code/<action>`, and code.rs:96–125 has no arm for them (only the `/repos/:r/` path
does). Told plat-pack.

## Fixes, owners and SHAs (as of 2026-12-15)

Owners, from platform-lead:
- diff bytes on compare, commit and pull files (item 3): pr-type, as one engine budget. Patches inline up to about 50 files, 3,000 lines or 2 MiB a response; a file past 500 changed lines or 4 MiB is omitted, sized from the header; the tree diff stops at cap + 1; `omitted: budget|large|binary|generated`.
- main's lists (items 8–15): plat-mainfix.
- the byte reads, MCP and the silent cuts: plat-limits2.
- project/platform: the engine is plat-pack's; Repo aspects are plat-actors'; service scope, Tenant and Inbox are plat-git's (they took 14–19).
- /acceptance: lead dropped the fixed acceptance interface (agent-programs' side). /acceptance goes with the switch, and the battery moves to real flows. So the acceptance log isn't paged; the real ref-log read is.

| item | where | fix | SHA | test that counts |
|---|---|---|---|---|
| 1 transcript | main | 1 MiB a read whatever `limit` asks; pages cut at a line's end; the island holds 4 MiB, then links the next page | 8015dea73 (proposal/plat-limits2/2) | gateway transcripts "at most PAGE_BYTES"; web transcript pageOf/holds |
| 2 job log | main | stored log honors `Range: bytes=-N`; the page reads a 2 MiB tail and says the size; the live island holds 20k lines, headings kept | 8015dea73 | api ci "a stored log's tail"; web joblog holdLines/tailText |
| 4 raw / blob | main | size from the object header; 413 / 403 too_large past 100 MB; no copy | 93264b105 | – (100 MB fixture too large); header path shared with archive test |
| 5 blame | main | 422 "Too large:" past 1 MiB, before any walk | 93264b105 | engine archives_and_blame_refuse_past_their_caps_before_the_work |
| 6 archives | main | entries and bytes from headers, stopping at 100k / 1 GiB; 413 | 93264b105 | same test: stops after reading cap + 1 entries |
| highlight | main | tooLarge from the header, blob unread | 93264b105 | – |

Builds were held (agent-programs' hold, load 325) after these were tested.
| silent cuts (main) | main | /repos, /agents follow Link next and say so; issue-file comments read through the conversation to 1,000 with the true total; pull commits past 250 say x-githost-truncated; latestReviews over all reviews in SQL; RecordHome activity_more, for_you_more, cut status; runner jobs | 1cdc5cd30 (proposal/plat-limits2/4) | api conversations (55 comments, page 6), api graphql (approval as 101st review) |
| MCP (main) | main | inner reads ≤ 8 MiB; results over 90,000 characters cut (longest fields, one length) and flagged with `cut.fields`, not refused; read_file `offset`/`next_offset` with escaping counted; compare files paged | 3cc887264 (proposal/plat-limits2/3) | gateway mcp-bounds.test; api mcp shard |
| 8 reviewers, 10 sha resolve and branch/tag tips, 12 dirs, 13 verdicts, reactions, combined status, engine-client 16 MiB | platform | write cap 100 + LIMIT 100; refs_target index; ≤ 5,000 tips with truncated and true total; 422 past 20,000 entries; GROUP BY ≤ 1,001; reactions paged; totalCount | plat-actors read-bounds-1 @ 0b2b1f99e (verified) | read-bounds.test, refs.test, collab-http, commits.test, merge.test, json-within.test |
| 14–19 | platform | ls-refs prefixes as SQL ranges (≤ 64); involved excerpts 1,024 + `truncated`, pruned at 152 days; threads `next` from the last row read, 50 default; invitations, mutes and watches ≤ 1,000 (422); invitations filtered as read with `more`; merged reads say `omitted`; assignable ranks ≤ 2,000 with `more` | plat-git read-bounds-1 @ 7302a41c4 | inbox-domain, tenant-domain, tenant-client, git, repo-create, repo-domain, reads |
| 11 threads and the pull page | platform | thread root recorded (no recursive walk); `more` per thread; a page of threads ends at 4 MiB; pull page 30 × 10 | plat-actors read-bounds-2 @ 52590df46 | pulls.test (chained replies, `more`, the byte cut), collab-http |
| merge conflicts list | platform | first 100 paths per method plus `conflictCount` | plat-actors conflict-files-1 @ 7975139df | merge tests (150 → 100 kept, count 150). The engine's paths() in merge.rs is still uncapped: plat-pack |
| ref log (real read) | platform | GET /repos/:o/:r/activity, per_page ≤ 100, Link next on a seq cursor | plat-fetch, in progress | – |
| issue timeline (issue and pull pages, GET /issues/:n/timeline) | platform | timeline indexes (issues migration 4); head and tail read ~2× their length in rows, a slice 2× its offset, total = two index counts, no whole-timeline sort (1,000 comments: 1,160 rows, was ~4,000); TIMELINE_BYTES 4 Mi characters a read, tail first, newest item and a slice's first item always come; `next` after the last item | plat-actors issue-timeline-1 @ dcb3602d2 (proposed) | issues.test (budget cuts, row count), pulls.test, collab-http, collab-client |
| platform transcript, MCP results, notifications, named lookups | platform | transcript 1 MiB a read, `limit` honored, cut before a partial character; MCP results cut and flagged, transcript 40,000 bytes, notifications cursor and ≤ 50; namedByIds one batch ≤ 2,000, TooMany past | ff5ae78b3 (proposal/plat-limits2/5, merged) | auth transcript.test, mcp bounds/tools, directory read.test |
| 7 git/trees | main | stops at 100,000 entries or 7 MB of entries, `truncated`; unchanged below the caps | main da83cc6fb (proposal/plat-limits2/6 @ 7d501cc21) | engine git_trees_stop_at_their_entry_and_byte_caps |
| main lists, items 8–15 (plat-mainfix) | main | 8 mutes: cap 1,000 at write (422), paged read with a total, 1f0585791. 9 forks/network: 1,000 packs and 1,000 garbage with totals, 100 holders a pack with counts and `truncated`, 160ca637b. 10 commit-states: GROUP BY in SQL, d8431d415. 11 requested reviewers: 100 at write (422), LIMITed read, 64566b3d5. 12 labels per issue: 100 at write (422), be42760d2. 13 ref picker and recent pushes: ≤ 100 branches and 100 tags with totals, include= and the last 30 updates' refs, q= for the rest, fec4aee6a. 14 branch and tag lists: one SQL page with its total, protected= scans ≤ 10,000 with x-githost-truncated, 6846a2f9b. 15 releases: ≤ 100 assets embedded with assets_total, …/assets paged, eac8f3b9c. Issue-file comment names never run out, 6846a2f9b | plat-mainfix, each SHA as listed | each with a test that counts items |
| 3 diff bytes: compare, commit and pull files (pr-type) | main | one engine Budget (crates/engine/src/api.rs): inline ~50 files, 3,000 changed lines or 2 MiB; a file past 500 lines or a side past 4 MiB omitted, sized from headers; ≤ 64 MiB read a response and ≤ 3,000 changes listed; highlighting spends from the same budget; per file `omitted` and `lines`, counts null where unread; compare `totalFilesCapped` and `stats.partial`, `path=` for one file; pulls `truncated` and `statsPartial`; MCP compare `path` | pr-type, main 65fe8252a | engine 162 (the budget's caps counted, highlighting at the cap) |

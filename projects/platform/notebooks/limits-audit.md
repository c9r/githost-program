# Limits audit of githost main (plat-md, 2026-12-14)

Every cap, page size, batch size and MAX_/LIMIT constant on a path a tenant can reach, with what
happens past it. Taken against githost main 2556101c. Paths are repo-relative.

**Past it** is one of:
- **PAGES**: a cursor or `Link` reaches the rest.
- **SAYS**: a total, a `truncated` or `incomplete_results` flag, or a message says it was cut.
- **REFUSES**: refused with a status and a reason.
- **INTERNAL**: bounded chunks that the system continues itself.
- **SILENT**: dropped, cut, hidden or denied with no sign.
- **n/a**: not tenant-reachable.

## How it was done

Eight readers each took one area of main:
- gateway `api/`, `code/`, `fetch/` and `forks/` (A);
- `pulls/`, `issues/` and `conversations/` (B);
- `ci/`, `runners/`, `plans/` and `billing/` (C);
- `repo/`, `search/`, `releases/`, `push/`, the two hooks directories, `provenance/`, `overlap/` and
  `watches/` (D);
- `accounts/`, `events/`, `mcp/`, `auth/`, `signin/` and `oauth/` (E);
- the gateway's top-level files (F);
- the Rust crates (G);
- the web UI (H).

Each traced its caps to the response and marked rows *checked* or *likely*. I verified the silent
rows that matter most by reading them myself (marked below). This starts from plat-d1's
goal-audit-2 §6: its five listings, notify-at-50 and automerge-first-20 are fixed (issues done).
That audit left two silent cuts unfiled on purpose (non-required failing checks past 50, release
notes autolinking 100); they are still unfiled.

About 830 rows; 168 are marked SILENT. Many are cosmetic. The silent ones are filed as eleven
issues by family, each listing its rows. One row is fixed directly: the GraphQL plan, below.

## Silent, by family (each filed)

| Issue | What a tenant loses | Rows |
|---|---|---|
| **limits-rollup-first-100** | GraphQL `statusCheckRollup` on a commit reads one page of 100 check runs and 100 statuses, so a failure past 100 reads SUCCESS (checked myself) | A |
| **limits-push-refs-without-events** | A push of more than 20 refs (3 tags) gives the rest no events, webhooks, workflows or overlap and watch notices; the pusher isn't told (checked myself) | F, D, G |
| **limits-ui-first-page-only** | About 35 UI lists render the first 100 (or 50, 40, 20) with no "more": comments, reviews and commits on a pull, menus, org members and teams, collaborators, watches, activity | H |
| **limits-engine-flags-dropped** | The engine says it cut something and the gateway drops the flag: v3 commit and compare `files` past 300, compare counts past 100k, the README past 512 KiB, a CODEOWNERS over 3 MiB ignored with no owners required | G |
| **limits-references-capped** | References past 20 per text (a closing keyword past the 20th doesn't close), 50 per push, 100 commits per push, 4000 chars per message; team mentions past 10; links in bodies past 20 | B, E, F |
| **limits-fanout-recipients** | Who is told or acted on is capped: owners' notices 100, changed issues per push 50, decision `for:` 20, overlap 10 agents and 5 branches, provenance 100 pulls and 20 agents, involvement 50, wake 4 authors, roles 64 logins, session attach 100, fork pulls 3, queue bases 20 | B, C, D, E, F |
| **limits-listings-cut-2** | API and MCP listings that stop with no cursor or total: /api/orgs members, teams and team repos, org members' role filter after 1001 rows, push-hook runs 100, runner jobs 20, agent `narrowed` 100, issue timeline 200 per page, late children 20, MCP search 100, MCP project status, Record lists (For you 20, decided 10, activity 30), branches' `pull` field from 100 | A, B, C, D, E, G |
| **limits-record-caps** | Front matter past 16 KiB or 50 keys, values over 500 chars, options past 20, board states past 20, and status, plan or notes blobs over 1 MiB are dropped or shown as absent | D, G |
| **limits-retention-unsaid** | Kept-N pruning that lists don't mention: done runner jobs 200, ended sessions 200, a device's push queue 50, hook deliveries 500; a CI cache delete by key stops at 1000 | C, D, E |
| **limits-text-cut-unmarked** | Text cut with no marker: annotations (65,535 and the runner's 4,096), CI dispatch errors 500, run titles 256, hook refusal 2000, webhook response 4096, asset label 1000, decision note 2000, refs/for title 200, a `remote:` line, an agent name over 255 on create, `timeout-minutes` over 360 | A, B, C, D, F, G |
| **limits-search-unsaid** | Code search indexes files over 1 MiB, binary or minified by path only, returns 5 match lines per file with no count; the GraphQL planner ignores node ids past 50 | A, G |

## Fixed directly

- The nightly graphql check: CommentCreate measured 8 > plan 7 (see Notes below).

## Notes


---

## Limits audit A: apps/gateway/src/{api,code,fetch,forks,setup}


### Table

| Limit | Where | Value | Past it | Checked? | Note |
|---|---|---|---|---|---|
| **api/ (shared)** | | | | | |
| paging() per_page clamp | apps/gateway/src/api/v3.ts:762 | 100, default 30; 422 on non-integer | PAGES | checked | Link via pageResponse/linkHeader, as GitHub |
| keyPaging / keyPage | apps/gateway/src/api/v3.ts:800-821 | perPage+1 read | PAGES | checked | `after` cursor in Link next |
| ghBody / body() JSON | apps/gateway/src/api/v3.ts:167, apps/gateway/src/api/http.ts:52 | no size cap here | n/a | likely | any body cap is upstream of this area |
| str()/optStr() default max | apps/gateway/src/api/http.ts:63 | 100,000 chars | REFUSES | checked | 400 "X must be a string": does not say it is too long |
| intParam() clamp | apps/gateway/src/api/http.ts:76 | caller's max | SILENT | checked | value above max is clamped; only matters where a route lists (see /api/orgs rows) |
| **api/graphql** | | | | | |
| MAX_QUERY_BYTES | apps/gateway/src/api/graphql/index.ts:37,122 | 64 KiB | REFUSES | checked | 413 "Query is too large" |
| MAX_PAGE (first/last) | apps/gateway/src/api/graphql/plan.ts:48,336 | 100 | REFUSES | checked | GitHub-text error naming the connection |
| MAX_NODES | apps/gateway/src/api/graphql/plan.ts:46,401 | 100,000 | REFUSES | checked | MAX_NODE_LIMIT_EXCEEDED |
| MAX_DEPTH | apps/gateway/src/api/graphql/plan.ts:47,394 | 12 | REFUSES | checked | |
| MAX_REPOS | apps/gateway/src/api/graphql/plan.ts:55,408 | 3 repos/request | REFUSES | checked | message says why |
| MAX_PLAN subrequests | apps/gateway/src/api/graphql/plan.ts:53,417 | 10 | REFUSES | checked | message says split the query |
| scanIds array slice | apps/gateway/src/api/graphql/plan.ts:155 | first 50 elements, depth 6 | SILENT | likely | node ids in a list argument past 50 are not scanned for repos, so MAX_REPOS / authorize not counted for them; resolution then fails or is denied per node, not planned |
| first/last required | apps/gateway/src/api/graphql/plan.ts:318-325 | n/a | REFUSES | checked | |
| listConnection aligned page | apps/gateway/src/api/graphql/resolvers.ts:452-552 | per_page <= 100 | PAGES | checked | cursor = offset; hasNextPage from Link |
| sliceConnection (labels, assignees, reviewRequests) | apps/gateway/src/api/graphql/resolvers.ts:507 | items in hand | PAGES | likely | bounded by the REST view feeding it |
| PR reviews first page | apps/gateway/src/api/graphql/resolvers.ts:1126-1150 | 100 | PAGES | checked | past 100 re-reads REST by page; totalCount floored at n+1 |
| PR comments first/last 100 | apps/gateway/src/api/graphql/resolvers.ts:1160-1210 | 100 head + 100 tail | PAGES | checked | middle fetched via listConnection |
| Commit statusCheckRollup check-runs | apps/gateway/src/api/graphql/resolvers.ts:1451 | per_page=100, one call | **SILENT** | checked | no next page; see Silent |
| Commit statusCheckRollup statuses | apps/gateway/src/api/graphql/resolvers.ts:1456 | per_page=100, one call | **SILENT** | checked | see Silent |
| PR headChecks (from view) | apps/gateway/src/api/graphql/resolvers.ts:1218-1235 | whatever the pull view holds | likely SILENT | likely | view cap is in pulls/, outside this area; same rollup flaw |
| **api/ REST (repos)** | | | | | |
| collaborators list | apps/gateway/src/api/v3-repos.ts:402-405 | page*per <= 400 by `page`; `after` unlimited | REFUSES + PAGES | checked | 422 "follow the Link header's next to page further" |
| repo events | apps/gateway/src/api/v3-repos.ts:841-884 | REPO_EVENTS_MAX, 90 days | PAGES (ends) | checked | page >= max returns [] and no next; GitHub keeps 300 and is the same |
| repo teams list | apps/gateway/src/api/v3-repos.ts:700 | keyPaging | PAGES | checked | page may be short but Link next still present |
| description | apps/gateway/src/api/v3-repos.ts:165 | 350 chars | REFUSES | checked | 422 with message |
| chainLimits ask | apps/gateway/src/api/v3-repos.ts:313 | <= 64 by key (comment) | likely PAGES | likely | bounded by page size |
| ref_patterns | apps/gateway/src/api/v3-repos.ts:635 | non-empty list | REFUSES | checked | no upper count here |
| **api/ REST (accounts/orgs)** | | | | | |
| user/repos, owner repos | apps/gateway/src/api/v3-accounts.ts:185-217 | skip <= 1000 by `page`; `after` unlimited | REFUSES + PAGES | checked | 422 names Link next |
| org members | apps/gateway/src/api/v3-accounts.ts:425-452 | first 1000 (reads 1001) by `page`; no `after` | REFUSES | checked | 422 "only the first 1000 members are listed"; members past 1000 unreachable by this route; role filter applies after the 1001 read, so see Silent |
| org teams | apps/gateway/src/api/v3-accounts.ts:455 | keyPaging | PAGES | checked | |
| user orgs | apps/gateway/src/api/v3-accounts.ts:477 | keyPaging | PAGES | checked | |
| team members | apps/gateway/src/api/v3-orgs.ts:287 | keyPaging | PAGES | checked | |
| team repos | apps/gateway/src/api/v3-orgs.ts:387 | skip+per+1 <= 500 by `page`; `after` unlimited | REFUSES + PAGES | checked | |
| org name | apps/gateway/src/api/v3-orgs.ts:245 | 100 chars | REFUSES | likely | |
| user memberships (orgs) | apps/gateway/src/api/v3-invitations.ts:583 | default per_page = MAX_HELD_INVITATIONS (100) | PAGES | checked | Link |
| MAX_HELD_INVITATIONS | apps/gateway/src/api/v3-invitations.ts:142,446 (accounts/account.ts:186) | 100 pending | REFUSES | checked | message says why |
| /api/v3 agents list (owner) | apps/gateway/src/api/agents.ts:244-262 | skip >= MAX_AGENTS (5000) | PAGES (ends) | checked | known/fixed earlier; empty page past it, creation is capped at MAX_AGENTS |
| agents list (made by a Bot) | apps/gateway/src/api/agents.ts:219-241 | offset clamped to MAX_AGENTS | PAGES | checked | |
| MAX_AGENTS on create | apps/gateway/src/api/agents.ts:408 | 5000 | REFUSES | checked | "an owner has at most N agents" |
| MAX_CHAIN | apps/gateway/src/api/agents.ts:348 | agent chain depth | REFUSES | checked | |
| agent name/bio on patch | apps/gateway/src/api/agents.ts:151-159 | 255 / 160 | REFUSES | checked | |
| agent name on create | apps/gateway/src/api/agents.ts:403 | `.slice(0, 255)` | **SILENT** | checked | patch refuses the same input |
| tokens list | apps/gateway/src/api/tokens.ts | 500 (known fixed) | see note | likely | recorded as fixed earlier; not re-traced |
| token repositories list | apps/gateway/src/api/tokens.ts:68 | 100 | REFUSES | checked | message says at most 100 |
| token lifetime | apps/gateway/src/api/tokens.ts:162 | MAX_TOKEN_MS (1 year) | REFUSES | checked | |
| token name | apps/gateway/src/api/tokens.ts:~170 | 200 | REFUSES (generic) | likely | via optStr: "name must be a string" |
| push devices | apps/gateway/src/api/v3-push.ts:57,168 | MAX_DEVICES; NAME_MAX | REFUSES | checked | messages say why |
| push-hooks runs | apps/gateway/src/api/v3-pushhooks.ts:11-14 | per_page <= 100, default 30; no page/cursor | **SILENT** | checked | see Silent |
| overlaps | apps/gateway/src/api/v3-overlaps.ts:29-45 | API_ROWS (50) | SAYS | checked | `x-githost-truncated: true`; no cursor (REST) |
| watches (repo) | apps/gateway/src/api/v3-watches.ts:101 | WATCH_GLOBS 10 globs/watch | REFUSES | checked | 422 "1 to 10 path globs" |
| watches (user) | apps/gateway/src/api/v3-watches.ts:166-176 | perPage, `page` | PAGES | checked | Link next when the page is full (a full last page gives one empty next) |
| watches (repo list) | apps/gateway/src/api/v3-watches.ts:150 | none here | likely PAGES | likely | bounded by the user's watches on one repo |
| decisions list | apps/gateway/src/api/decisions.ts:167-174 | perPage() | PAGES | likely | |
| decision text fields | apps/gateway/src/api/decisions.ts:131 | per field | REFUSES | checked | 422 names the limit |
| user decisions | apps/gateway/src/api/user-decisions.ts:27 | MAX_DECISION_REPOS | known fixed | likely | state recorded as fixed earlier |
| plan reason | apps/gateway/src/api/plan.ts:108 | `.slice(0, 500)` | n/a | checked | site-admin-only route |
| /rate_limit | apps/gateway/src/api/ratelimit.ts | none | n/a | checked | not a cap |
| etag hash | apps/gateway/src/api/etag.ts:13 | `.slice(0, 22)` | n/a | checked | not data |
| **api/orgs.ts (/api/orgs, UI+MCP API)** | | | | | |
| members list | apps/gateway/src/api/orgs.ts:42-44,171 | `limit` default 100, max 500; `after` | **SILENT** | checked | bare array, no next/flag |
| teams list | apps/gateway/src/api/orgs.ts:218-221 | limit default 500, max 500; `after` | **SILENT** | checked | bare array, no next/flag |
| team repos | apps/gateway/src/api/orgs.ts:241-250 | limit default 100, max 500; `after` | **SILENT** | checked | bare array, no flag |
| team members | apps/gateway/src/api/orgs.ts:254-258 | limit default 500, max 500 | **SILENT** | checked | bare array, no flag |
| org profile teams | apps/gateway/src/api/orgs.ts:49,154-157 | ORG_TEAMS_LISTED 500 | SAYS | checked | `teamsMore: true` |
| owners on create | apps/gateway/src/api/orgs.ts:24,71 | MAX_OWNERS 2 | REFUSES | checked | 400 message |
| **code/** | | | | | |
| TREE_MAX /tree | apps/gateway/src/code/routes.ts:80,352 | 10,000 entries | SAYS | checked | `truncated` in body (comment #103) |
| log limit | apps/gateway/src/code/routes.ts:288 | default 50, max 500 | PAGES | checked | `after=<oid>` for plain log (no Link); path history gives Link next with cursor |
| compare per_page | apps/gateway/src/code/routes.ts:333 | 250 | PAGES | checked | `page`, response has totals |
| blob INLINE | apps/gateway/src/code/routes.ts:143,373 | 1 MiB | SAYS | checked | `content: null`, size given; fetch raw |
| blame provenance MAX_JOIN | apps/gateway/src/code/routes.ts:120-134 (provenance/store.ts:35) | 2000 commits | SAYS | checked | `provenance_truncated: true` |
| branches list | apps/gateway/src/code/routes.ts:450-517 | per_page <= 100, page; Link next | PAGES | checked | |
| branches' open-PR join | apps/gateway/src/code/routes.ts:468-478 | 100 most recently updated open pulls | **SILENT** | checked | see Silent |
| tags list | apps/gateway/src/code/routes.ts:527-573 | per_page <= 100; Link next | PAGES | checked | |
| v3 contents dir | apps/gateway/src/code/v3.ts:249,318-330 | CONTENTS_DIR_MAX 1000 | SAYS | checked | `x-githost-truncated: N of M` + Link rel=tree (GitHub is silent) |
| v3 contents file > 1 MB | apps/gateway/src/code/v3.ts:351 | 1 MB | SAYS | checked | `encoding: "none"`, as GitHub |
| v3 git/trees | apps/gateway/src/code/v3.ts:413 (engine) | 100,000 entries | SAYS | checked | `truncated: true`, as GitHub |
| v3 git/blobs | apps/gateway/src/code/v3.ts:455-475 | 100 MB | REFUSES | checked | 403 too_large with message |
| v3 commits | apps/gateway/src/code/v3.ts:263,523-554 | per_page <= 100; per-walk cap | PAGES | checked | Link next when the walk stops short; deep `page` refused 422 with reason |
| v3 compare | apps/gateway/src/code/v3.ts:591,632 | per_page <= 250 | PAGES | checked | Link next |
| v3 branches | apps/gateway/src/code/branches.ts:48-54 | per_page <= 100 | PAGES | checked | |
| files POST edits | apps/gateway/src/code/files.ts:212 | no count cap here | n/a | likely | any cap is the engine/push limits |
| archive | apps/gateway/src/code/archive.ts:41,52 | no size cap; 503 if the object is not there | REFUSES | likely | 503 "archive unavailable" |
| engine cache TTLs | apps/gateway/src/code/engine.ts:57,62 | 24 h / 1 h | n/a | checked | cache lifetimes, not data limits |
| BINARY_PEEK | apps/gateway/src/code/routes.ts:35 (see 600-700) | 8000 bytes | n/a | likely | git's binary test |
| **fetch/** | | | | | |
| MAX_DEEPEN_NOT | apps/gateway/src/fetch/deepen-not.ts:15,25 | 64 | REFUSES | checked | git protocol error "at most 64 deepen-not refs" |
| MAX_STREAM_PACKS | apps/gateway/src/fetch/plan.ts:84 (packstore.ts:8) | 8 packs | INTERNAL | checked | falls back to the engine's exact pack |
| MAX_REDUNDANT_BYTES | apps/gateway/src/fetch/plan.ts:51,91 | 4 MiB | INTERNAL | checked | same fallback |
| **forks/** | | | | | |
| list forks | apps/gateway/src/forks/routes.ts:199-220 | per_page <= 100 | PAGES | checked | Link next |
| default fork name | apps/gateway/src/forks/routes.ts:122 | `.slice(0, 100)` | SAYS | checked | the name is in the 202 body; caller can rename |
| adopt / store | apps/gateway/src/forks/adopt.ts, store.ts | no caps | n/a | checked | |
| **setup/** | | | | | |
| migrate token window | apps/gateway/src/setup/migrate.ts:13 | 30 minutes | n/a | checked | deploy-time operator route |

### Silent

1. apps/gateway/src/api/graphql/resolvers.ts:1451,1456 (statusCheckRollup, non-PR path; the PR path at :1218 takes the pull view's lists). Loss: a commit with more than 100 check runs or more than 100 statuses gives the first 100 of each; `contexts` reports `checkRunCount`/`totalCount` of 100, no next page, and `state` is computed from those 100 only, so a failing check past 100 yields SUCCESS. GitHub pages `contexts`. Done-when: `contexts` pages the rest by REST page (or `state`/counts come from the totals) so counts and state cover all.
2. apps/gateway/src/api/v3-pushhooks.ts:11-14. Loss: a repo with more than 100 hook runs: GET push-hooks?per_page=100 returns the newest 100; no `page`, cursor, Link or flag, so older runs cannot be reached. githost-only route (GitHub has none). Done-when: add page/Link (or an `x-githost-truncated` header) to the route.
3. apps/gateway/src/api/orgs.ts:171, :218-221, :241-250, :254-258 (/api/orgs members, teams, team repos, team members). Loss: an org with more than 100 members (500 teams, 100 team repos, 500 team members) gets a bare array of that size with no next/more signal; a caller that does not know to pass `after=<last login>` believes it has all. `limit` above 500 is clamped without a word. GitHub (30 + Link) says there is more. Done-when: respond with a `next` cursor or a Link header (like `teamsMore` on the profile) when a further row exists.
4. apps/gateway/src/api/v3-accounts.ts:425-452 (role filter on org members). Loss: reads the first 1001 members then filters by role; an org with more than 1001 members listing `role=admin` misses owners past the 1001st, and a short page carries no next link, so the list looks complete. Done-when: filter in the query (or refuse `role` with a reason when the org has more than 1001 members).
5. apps/gateway/src/code/routes.ts:468-478 (/branches `pull`). Loss: a branch whose open pull request is not among the repo's 100 most recently updated open pulls shows `pull: null` though it has one (repos with more than 100 open pulls). Done-when: look up the page's branch heads by head ref (pulls({head})) instead of the top 100, or say `pulls_truncated`.
6. apps/gateway/src/api/agents.ts:403. Loss: POST create agent with a name over 255 characters is cut to 255 without a word (patch refuses the same input, agents.ts:151-159). Done-when: refuse with 422 "name is at most 255 characters", as patch does.
7. apps/gateway/src/api/graphql/plan.ts:155. Loss: a GraphQL argument list holding more than 50 repository node ids has ids past the 50th ignored by the planner, so those repositories are not counted against MAX_REPOS nor authorized up front. Done-when: scan all elements, or refuse a list over 50 ids with a message.
8. apps/gateway/src/api/http.ts:76 (intParam clamp, used by /api/orgs and others). Loss: `limit=9999` becomes 500 with no signal; same shape as row 3. Done-when: covered by row 3's next/more signal.

Notes: repo events past REPO_EVENTS_MAX (v3-repos.ts:884) end the pages quietly; matches GitHub's 300-event window, left as PAGES (ends). Org members past 1000 by REST (v3-accounts.ts:426) is a refusal that names the cap but offers no other route there (no `after`); /api/orgs/:org/members?after reaches them.

---

## Limits audit B: apps/gateway/src/pulls, issues, conversations


### Table

| Limit | Where | Value | Past it | Checked? | Note |
|---|---|---|---|---|---|
| **pulls/** | | | | | |
| Required-check contexts shown in head checks | apps/gateway/src/pulls/checks.ts:18,33 | 50 | SILENT | checked | Contexts past 50 (newest-unspecified; SQL LIMIT on UNION) are not in the checks summary or `waiting_on` (required ones are added separately, so gating is unaffected). Same family as the left-unfiled gate.ts item |
| Non-required failing checks | apps/gateway/src/pulls/gate.ts:468 | 50 | SILENT | checked | Deliberately left unfiled (known) |
| Delegated approvals shown when no review rule | apps/gateway/src/pulls/gate.ts:185 | 20 | SILENT | checked | Display only; does not gate. Low impact |
| Code-owner sets | apps/gateway/src/pulls/gate.ts:296 (owners.ts:27) | 50 | SAYS | checked | Blocker "too many code-owner sets" with hint |
| Code-owner sets named in blocker hint | apps/gateway/src/pulls/gate.ts:305 | 5 | SAYS | checked | "and N more owner sets" |
| Conflict paths named in hint | apps/gateway/src/pulls/gate.ts:164, queue.ts:971 | 5 | SAYS | checked | Hint only; message names it as a sample |
| Owners auto-requested for review | apps/gateway/src/pulls/owners.ts:126 | 15 | SAYS | checked | Owners past 15 (alphabetical) not requested; gate still lists them as needed. Request is a courtesy |
| Reviewers who approve/request changes per pull | apps/gateway/src/pulls/gate.ts:89, store.ts:1272 | 100 | REFUSES | checked | 422 "at most 100 people approve ...; comment instead" |
| Pending review comments | apps/gateway/src/pulls/pending.ts:25,191,258 | 100 | REFUSES | checked | 422 with reason |
| Pull assignees | apps/gateway/src/pulls/store.ts:1835 (issues/store.ts:943) | 10 | REFUSES / SILENT | checked | Direct assign: 422 "at most 10 assignees". Auto-assign on reviewer hand-off (store.ts:1835): a full list silently skips the new person ("still names the item" in the notice) |
| Open pulls from one head branch | apps/gateway/src/issues/store.ts:1033, pulls/store.ts:975 | 100 | REFUSES | checked | 422 on open/reopen |
| Merge queue entries per base | apps/gateway/src/pulls/queue.ts:38,317 | 100 | REFUSES | checked | 422 "queue is full" |
| Queued bases visited by alarm/tick | apps/gateway/src/pulls/queue.ts:804 (used repo.ts:1282,5251; queue.ts:816,1209) | 20 | SILENT | likely | A 21st+ base with entries is never ticked or counted in nextDeadline: its check timeouts/min-wait/step stalls never fire. Reachable with >20 protected patterns with queues (MAX_RULES 100). Not traced further than the callers |
| Queue entries awaiting_checks per group head | apps/gateway/src/pulls/queue.ts:679 | 5 | SILENT | likely | CI change settles only 5 entries sharing a group_head; others wait for the alarm timeout. Likely unreachable (group heads are per-entry) |
| Queue tick loop | apps/gateway/src/pulls/queue.ts:717 | 100 | INTERNAL | checked | Bounded by MAX_ENTRIES |
| Protection rules per repo | apps/gateway/src/pulls/protection.ts:27 (repo.ts:1267) | 100 | REFUSES | checked | 422 "at most 100 protected patterns" |
| Required checks per rule | apps/gateway/src/pulls/protection.ts:362 | 50 | REFUSES | checked | 422 |
| Check context length | apps/gateway/src/pulls/protection.ts:343 | 255 | REFUSES | checked | 422 |
| Name lists in protection (teams/users/apps) | apps/gateway/src/pulls/protection.ts:257-258 | 100 items, 100 chars | REFUSES | checked | 422 "must be a list of names" |
| Merge queue entry counts | apps/gateway/src/pulls/protection.ts:303-305 | 0..100 | REFUSES | likely | intIn 422 |
| Mergeability pages | apps/gateway/src/pulls/mergeable.ts:18,112 | 25 | INTERNAL | checked | `page` step re-enqueues with cursor |
| Auto-merge scan | apps/gateway/src/pulls/automerge.ts:55,256 | 20 | INTERNAL | checked | Known and fixed (re-enqueue step) |
| Head-check refresh | apps/gateway/src/pulls/store.ts:306,330 | 20 | INTERNAL | checked | Re-enqueues `head` step |
| Dirty-review refresh | apps/gateway/src/pulls/store.ts:271 | 100 | INTERNAL | likely | Dirty flag persists; indexState polls again (repo.ts:1647) |
| Dirty reviews sent to index per flush | apps/gateway/src/repo.ts:1650 (called from pulls) | 50 | INTERNAL | likely | Flag cleared only for sent rows |
| Commits read per default-branch push for "Fixes #n" | apps/gateway/src/pulls/consumer.ts:40,160 | 100 newest | SILENT | checked | A push/merge bringing >100 commits: keywords in older commits never close/reference issues |
| Commit message length for refs | apps/gateway/src/pulls/consumer.ts:169 | 4000 chars | SILENT | checked | Keywords after char 4000 of a commit message ignored |
| Foreign refs forwarded | apps/gateway/src/pulls/consumer.ts:481 (issues/store.ts:1894) | 3 | SILENT | checked | See issues |
| Fork pulls re-synced per fork push | apps/gateway/src/pulls/forks.ts:41,128 (repo.ts:3767) | 3 | SILENT | likely | A fork branch that is the head of >3 pulls into the network: pulls 4+ (ordered base,number) are not re-synced by the push; no flag. Reading a pull checks fork state (routes.ts:358 forkCheck) but I did not trace that it adopts |
| Fork links followed on repo delete | apps/gateway/src/pulls/forks.ts:51,72,80 | 5 per side | SAYS | checked | Event carries `truncated`; remainder handled lazily on read / next push |
| Commit authors resolved to accounts | apps/gateway/src/pulls/people.ts:56 | 1000 logins | SILENT | checked | Commit author/committer past 1000 distinct logins render with null user. Doc comment only. Needs >1000 distinct on one page (page max 100 commits, 2 each = 200): effectively unreachable |
| Changed paths for path-limited protection | apps/gateway/src/pulls/merge.ts:117 | 10000 | REFUSES | likely | `complete:false` makes a path-limited rule fail closed (routes.ts:188, consumer.ts:388); did not read the denial text |
| Pushes checked per push (protectedPush) | apps/gateway/src/pulls/push.ts:27 | engine budget | REFUSES | checked | "too many updates in one push to check; push this branch on its own" |
| Diff/patch text | apps/gateway/src/pulls/routes.ts:233-234,277 | 300 files, 3 MB | REFUSES | checked | 406 with message (GitHub parity) |
| Pull commits list | apps/gateway/src/pulls/routes.ts:1390,1396 | 250 | SILENT | checked | Engine log limit 250; total = commits read, no flag. A pull with >250 commits lists the newest 250 (hide base..head, reversed: the *oldest* are cut? log is newest-first so oldest 250-cut). GitHub documents the same 250 cap |
| Pull files | apps/gateway/src/pulls/routes.ts:1440 | per_page <=100 | PAGES | checked | totalFiles drives Link |
| Pull list/reviews/comments/threads | apps/gateway/src/pulls/routes.ts:1637,1847,1902,1980; store.ts:669,1156,1616; threads.ts:36 | per_page <=100 | PAGES | checked | paging() in issues/http.ts, Link headers |
| Pending review comments listing | apps/gateway/src/pulls/routes.ts:1836 | per_page <=100 | PAGES | checked | |
| Bundled `/pulls/:n/page` and `/view` lists | apps/gateway/src/pulls/routes.ts:1179,1279,1286,1291 | first 100 each | PAGES | checked | Each part carries its own Link as its GET would |
| Apply suggestions | apps/gateway/src/pulls/routes.ts:823 | 100 comment ids | REFUSES | checked | 422 "1 to 100 review comment ids" |
| Pending review submit comments | apps/gateway/src/pulls/pending.ts:258 | 100 | REFUSES | checked | |
| Consumer batch | apps/gateway/src/pulls/consumer.ts:75 | 1 msg/invocation | INTERNAL | checked | Rest retried |
| **issues/** | | | | | |
| per_page clamp | apps/gateway/src/issues/http.ts:315-320 | 100 (default 30), page <=100000 | PAGES | checked | GitHub parity. Page past 100000 clamps to 100000 |
| String fields | apps/gateway/src/issues/http.ts:259-270 | 65,536 chars default (title etc. smaller) | REFUSES | checked | 422 "must be a string of at most N characters" |
| String lists (labels, assignees) | apps/gateway/src/issues/http.ts:274-277 | 100 items, 100 chars | REFUSES | checked | 422 |
| Assignees per issue | apps/gateway/src/issues/store.ts:943 | 10 | REFUSES | checked | 422 |
| References taken from one text | apps/gateway/src/issues/refs.ts:12,34 | 20 | SILENT | checked | A body/comment/commit naming >20 distinct `#n`: 21st+ get no cross-reference; a closing keyword past the 20th (closingReferences, same cap) doesn't close on merge (closeFromPull store.ts:1993) |
| Foreign cross-references per write | apps/gateway/src/issues/store.ts:1888,1894 | 3 | SILENT | checked | Refs to other repos past 3 get no cross-referenced event there |
| Team mentions per text | apps/gateway/src/issues/store.ts:409,415 | 10 | SILENT | checked | `@org/team` past 10 distinct are not notified (people mentions are separate; known notify fix covered recipients past 50, not this) |
| Commit-reference budget per push | apps/gateway/src/issues/store.ts:1951 | 50 local refs | SILENT | checked | Refs/closes past 50 across the push's commits are skipped |
| Labels/milestones/events/reactions/comments lists | apps/gateway/src/issues/store.ts:1270,1520,1541,1635,1761; routes.ts:530,615,786,804 | per_page <=100 | PAGES | checked | |
| Issue-file comments | apps/gateway/src/issues/routes.ts:540-551 | sliced by page | PAGES | checked | Link via page() |
| Issue labels list | apps/gateway/src/issues/routes.ts:625 | sliced by page | PAGES | checked | |
| Assignees list | apps/gateway/src/issues/http.ts:431 | per_page <=100 | PAGES | checked | |
| Conversation bundle `/issues/:n/page`, `/lists` | apps/gateway/src/issues/routes.ts:444,472 | 100 per part | PAGES | checked | Each part has its Link |
| Issue search/list | apps/gateway/src/issues/store.ts:383 | per_page <=100, OFFSET | PAGES | checked | |
| **conversations/** | | | | | |
| Subjects page | apps/gateway/src/conversations/model.ts:191, read.ts:444-460, routes.ts:71 | 50 | PAGES | checked | `next` cursor |
| Issue conversation comments page | apps/gateway/src/conversations/read.ts:178,199 | 50 | PAGES | checked | `next`, `count` |
| Issue conversation timeline events | apps/gateway/src/conversations/read.ts:211,215 | 200 (4 x PAGE) per page span | SILENT | checked | Events (closed/labeled/assigned/renamed...) beyond 200 within one comment page's span are dropped; no flag or cursor. The last page's span is open-ended, so a long-lived issue's trailing events cut |
| Issue-file conversation history | apps/gateway/src/conversations/model.ts:150 (read.ts:103) | last 50 commits | SAYS | checked | `events_earlier: "dropped"|"not_indexed"` |
| Direct children of an issue file | apps/gateway/src/conversations/read.ts:669,722 | 50 | SAYS | checked | `more: true`, no cursor; rest only via subjects list with project filter |
| Subtree counts | apps/gateway/src/conversations/read.ts:578,649 | 1000 rows, depth 32 | SILENT | checked | Parent's total/closed/counts cover at most 1000 descendants (or 32 levels) with no flag |
| Late children list | apps/gateway/src/conversations/read.ts:688 | 20 | SILENT | checked | Open children due after parent: 21st+ omitted, no count |
| Stale (renamed-parent) children | apps/gateway/src/conversations/read.ts:701,703 | 50 | SAYS | checked | `count` gives total |
| Similar issues hint | apps/gateway/src/conversations/read.ts:741-742,781,805,830 | 5 shown, 500 scanned, 8 title words | SILENT | checked | A hint, "never a refusal" by design; matches in older issues missing. Judged acceptable |
| `similar=` query | apps/gateway/src/conversations/routes.ts:620 | 256 chars | SILENT | likely | Hint only |
| Issues opened per batch call | apps/gateway/src/conversations/routes.ts:187,208 | 20 | REFUSES | checked | 422 "issues must be a list of 1 to 20 issues" |
| Conversation issue title | apps/gateway/src/conversations/routes.ts:197 | 256 chars | REFUSES | checked | 422 via str() |
| Create-file retries | apps/gateway/src/conversations/routes.ts:228 | 3 commits | REFUSES | checked | 409 "names for this file are taken: try again" |
| Issues moved on column rename | apps/gateway/src/conversations/routes.ts:441,480-492 | 50 | REFUSES | checked | 422 "more than N issues are in <col>: rename it with git" |
| Rename with issues on other branches | apps/gateway/src/conversations/routes.ts:484 | 3 branches named | SAYS | checked | 422 names 3 and "and N more" |
| Rewritable file size | apps/gateway/src/conversations/routes.ts:508,523 | engine text cap | REFUSES | checked | 422 "too large to rewrite here" |
| Commit message from batch | apps/gateway/src/conversations/routes.ts:707 | 200 chars | SILENT | checked | Cosmetic; commit title truncated |
| Slug from title | apps/gateway/src/conversations/shape.ts:17 | 60 chars | SILENT | checked | Cosmetic file name; title kept in file |
| Edit retries | apps/gateway/src/conversations/routes.ts:317,450,803,870 | 2 | REFUSES | likely | 409 on CAS loss |
| Similarity stemmer slices, slice(0,i) etc. | apps/gateway/src/conversations/read.ts:759-766, shape.ts:88-141 | n/a | n/a | checked | String handling, not limits |
| Test/admin | | | n/a | | No admin-only or test-helper limits found in these directories |

### Silent

1. apps/gateway/src/issues/refs.ts:34 (MAX_REFS 20): a body, comment or commit message naming more than 20 distinct issues. Refs 21+ get no cross-reference, and a closing keyword among them ("Fixes #25") does not close the issue on merge. GitHub has no such cap. Done-when: raise the cap enough to cover real use and refuse (422 with reason) a pull body/issue write naming more, or return the count skipped in the write response.
2. apps/gateway/src/issues/store.ts:1894 (MAX_FOREIGN_REFS 3): a write referencing issues in more than 3 other repositories. 4th+ get no cross-referenced event. GitHub records all. Done-when: say so at write (response/event field naming the skipped refs) or INTERNAL: chain the remainder through a continuation step.
3. apps/gateway/src/issues/store.ts:415 (MAX_TEAM_MENTIONS 10): a text mentioning more than 10 distinct `@org/team`. Teams 11+ are never notified (the notify goal: an event naming N participants notifies all, or the write is refused). Done-when: refuse the write with 422 naming the limit, or notify all teams via continuation.
4. apps/gateway/src/issues/store.ts:1951 (commit-reference budget 50): one push of commits naming over 50 local issues; the rest are not closed or referenced. Done-when: continue the remainder in a follow-up step, or record a visible "N references skipped" event.
5. apps/gateway/src/pulls/consumer.ts:40 (MAX_PUSH_COMMITS 100) and :169 (4000-char message): a merge or push bringing more than 100 commits, or a keyword after char 4000 of a message; "Fixes #n" in the older commits never fires. Done-when: page through the log with a continuation step until `before` is reached.
6. apps/gateway/src/pulls/forks.ts:41 (FORK_PULLS_FOLLOWED 3): a fork branch that heads more than 3 pull requests; pulls 4+ are not re-synced on push and keep their old head until read/another trigger (reading path not fully traced). Done-when: continue the rest as a further `fork_sync` step (like mergeable page), or refuse opening a 4th from one fork branch with a reason.
7. apps/gateway/src/pulls/queue.ts:804 (queuedBases LIMIT 20): merge queues on more than 20 bases: the 21st+ never get alarm ticks, so check timeouts and min-wait never fire. Done-when: page the bases (cursor) in tick/nextDeadline, or refuse enabling a queue on a 21st base.
8. apps/gateway/src/pulls/checks.ts:18 (MAX_CONTEXTS 50): a head with more than 50 reported contexts shows only 50 in the checks summary (required ones always included). GitHub pages check runs. Done-when: the summary carries a `truncated`/total count, or the full list pages.
9. apps/gateway/src/pulls/gate.ts:468 (50): known, deliberately left unfiled.
10. apps/gateway/src/pulls/gate.ts:185 (delegated approvals 20): display-only list of delegated approvals past 20. Done-when: say "and N more" or drop the cap (display only; low priority).
11. apps/gateway/src/pulls/store.ts:1835 (auto-assign, 10 assignees): a pull whose assignee list is full silently skips adding the person handed the work. Done-when: the notice says they were not assigned because the list is full.
12. apps/gateway/src/pulls/routes.ts:1390 (commits log limit 250): a pull with >250 commits lists 250 with total 250 and no Link past it. GitHub documents the same 250 cap, so parity; Done-when: acceptable as is, or add an x-truncated header.
13. apps/gateway/src/pulls/people.ts:56 (1000 logins): unreachable in practice (page of <=100 commits); listed for completeness.
14. apps/gateway/src/conversations/read.ts:215 (PAGE * 4 = 200 events per page span): issue conversation timeline drops closed/labeled/assigned/renamed events beyond 200 in a comment page's span (and in the open-ended last span). Done-when: page the events with their own cursor, or add `events_more: true`.
15. apps/gateway/src/conversations/read.ts:649 (SUBTREE_ROWS 1000, depth 32): an issue file with more than 1000 descendants or deeper than 32 levels gets under-counted total/closed/counts with no flag. Done-when: add `counts_partial: true` to Children when the cap or depth is hit.
16. apps/gateway/src/conversations/read.ts:688 (late children LIMIT 20): the "late" list stops at 20 with no count. Done-when: report the total late count beside the list.
17. apps/gateway/src/conversations/read.ts:805 / 830 (SIMILAR_SCAN 500, SIMILAR 5, 8 words): by design, a hint "never a refusal"; no action recommended.

---

## Limits audit C: apps/gateway/src/ci, runners, plans, billing

Paths are repo-relative to the githost root. "Checked" = traced; "likely" = not fully traced.

### ci/

| Limit | Where | Value | Past it | Checked? | Note |
|---|---|---|---|---|---|
| per_page clamp (MAX_PER_PAGE) | apps/gateway/src/ci/api.ts:57,173 | 100 (default 30) | PAGES | checked | Link header via page()/condPage; GitHub's max |
| MAX_OFFSET (list depth) | apps/gateway/src/ci/api.ts:59,175 | 10,000 | REFUSES | checked | 422 "page too deep ... narrow the query"; Link last capped to it |
| JSON body cap | apps/gateway/src/ci/api.ts:201 | 1 MiB | REFUSES | checked | 413 "body too large" |
| check output text/summary | apps/gateway/src/ci/api.ts:225 | 65,535 chars | REFUSES | checked | 422 with GitHub's wording |
| workflow_dispatch inputs count / size | apps/gateway/src/ci/api.ts:433-434 | 25 / 65,535 | REFUSES | checked | GitHub's limits; 422 |
| secret/variable name length | apps/gateway/src/ci/api.ts:502,542 | 255 | REFUSES | checked | 422 |
| secret value | apps/gateway/src/ci/api.ts:520,529; apps/gateway/src/ci/store.ts:79,2282 | 48 KiB | REFUSES | checked | 422 message |
| variable value | apps/gateway/src/ci/api.ts:554; apps/gateway/src/ci/store.ts:77 | 48 KiB | REFUSES | checked | 422 |
| secrets per repo | apps/gateway/src/ci/store.ts:74,2292 | 100 | REFUSES | checked | 422 at write; secretValues() LIMIT 100 (store.ts:2203) matches, nothing exists past it |
| variables per repo / total bytes | apps/gateway/src/ci/store.ts:76,78,2372,2381 | 500 / 256 KiB | REFUSES | checked | 422; variableValues() LIMIT 500 (store.ts:2319) matches |
| statuses per SHA+context | apps/gateway/src/ci/store.ts:80,2431 | 1000 | REFUSES | checked | GitHub's message |
| check runs per SHA | apps/gateway/src/ci/store.ts:81,2693 | 1000 | REFUSES | checked | 422 message |
| check name / external_id / details_url / title / context / target_url / description | apps/gateway/src/ci/api.ts:604,633,638,642,714-718 | 255/255/2048/1024/255/2048/1024 | REFUSES | checked | optString fails 422 |
| `shas` list on commit states | apps/gateway/src/ci/api.ts:762 | 100 | REFUSES | checked | 422 "at most 100 shas" |
| CI events feed | apps/gateway/src/ci/api.ts:1103; apps/gateway/src/ci/store.ts:2972-2990 | 100 per read, cursor `after` | PAGES | checked | caller continues from last seq; stale cursor gets 410 with message (store.ts:2974). No Link header, bare array |
| run logs zip jobs | apps/gateway/src/ci/api.ts:55,465 | 8 jobs | REFUSES | likely | 422 "refused, read per job"; jobs without a whole log are left out of the zip without a note (GitHub also omits unfinished jobs) |
| runs/jobs/checks/suites/workflows/statuses/artifacts/caches list SQL LIMIT ? OFFSET ? | apps/gateway/src/ci/store.ts:524,568,648,2214,2330,2480,2508,2919,2950; apps/gateway/src/ci/artifacts.ts:398; apps/gateway/src/ci/cache.ts:378 | page size | PAGES | checked | fed by paging() |
| annotations per request | apps/gateway/src/ci/annotations.ts:21,127 | 50 | REFUSES | checked | 422 "add more with further updates" (GitHub) |
| annotations per check run | apps/gateway/src/ci/annotations.ts:19,153 | 1000 | SAYS | checked | counted in ann_dropped; shape.ts:420-423 gives annotations_count and annotations_dropped |
| runner annotations per job update | apps/gateway/src/ci/annotations.ts:186-191 | 200 (50*4) | SAYS | checked | excess and malformed counted into ann_dropped |
| annotations in one internal update | apps/gateway/src/ci/internal.ts:135 | 200 | REFUSES | likely | 400 to the runner |
| annotation fields: path / title / message | apps/gateway/src/ci/annotations.ts:67,80,96,107,118 | 1024 / 255 / 65,535 | REFUSES (API) / SILENT (runner) | checked | API: 422. Runner `::error` text over 65,535 chars is sliced at annotations.ts:118 (strict=false); GitHub also truncates; see Silent |
| annotations for a SHA (Files tab) | apps/gateway/src/ci/store.ts:3722; apps/gateway/src/ci/annotations.ts:23 | MAX_FOR_SHA 500 per page | PAGES | checked | limit clamped to 500, offset paging, total_count and dropped returned |
| listAnnotations total | apps/gateway/src/ci/annotations.ts:228-262 | per_page | PAGES | checked | total_count = stored only |
| MAX_JOBS per run | apps/gateway/src/ci/store.ts:72; apps/gateway/src/ci/internal.ts:223 | 256 | REFUSES | likely | 400 to the runner at registration; GitHub's matrix cap is 256. Runner-side surfacing (does the run/check say so) is in crates/runner, not traced |
| MAX_STEPS per job | apps/gateway/src/ci/store.ts:73; apps/gateway/src/ci/internal.ts:118 | 1000 | REFUSES | likely | 400 to the runner |
| internal JSON body | apps/gateway/src/ci/internal.ts:38,76 | 1 MiB | REFUSES | checked | 413 with bytes |
| log part | apps/gateway/src/ci/internal.ts:39,353 | 1 MiB | REFUSES | checked | 413 |
| whole log | apps/gateway/src/ci/internal.ts:40,371 | 64 MiB | REFUSES | checked | 413 "truncate it with a line saying so" |
| run title (subject) | apps/gateway/src/ci/internal.ts:308; apps/gateway/src/ci/trigger.ts:186 | 256 chars | SILENT | checked | run/PR title sliced; GitHub PR titles max 256 so only a custom `run-name` is affected |
| dispatch error / refusal text | apps/gateway/src/ci/store.ts:742,1610,2190 | 500 chars | SILENT | checked | diagnostic text only, low impact |
| runner health poll loop | apps/gateway/src/ci/runner.ts:220 | 300 x 100 ms | n/a | checked | infra; throws "container did not become healthy", dispatch retried |
| runner error excerpt | apps/gateway/src/ci/runner.ts:135 | 200 chars | n/a | checked | log text only |
| trigger MAX_REPOS per consumer batch | apps/gateway/src/ci/trigger.ts:21,291 | 8 | INTERNAL | checked | msg.retry; nothing dropped |
| dispatch retry batch / watchdog / sweep batches | apps/gateway/src/ci/store.ts:83,91,3115; apps/gateway/src/ci/concurrency.ts:34 | 20 / 4 / 200 | INTERNAL | checked | alarm re-arms while more remain |
| in-flight dispatches per repo | apps/gateway/src/ci/store.ts:98,2136 | 20 (env override, 0 = none) | INTERNAL | checked | waiting, retried; error text records "waiting" |
| dispatch horizon | apps/gateway/src/ci/store.ts:96,2139 | 6 h | SAYS | checked | run ends failed with "No runner took this run" |
| concurrency group length | apps/gateway/src/ci/concurrency.ts:33,304 | 400 | REFUSES | checked | message |
| concurrency body | apps/gateway/src/ci/concurrency.ts:347 | 4096 B | REFUSES | checked | 413 (internal) |
| cancelRuns notify | apps/gateway/src/ci/concurrency.ts:321 | 1 per call | n/a | likely | best-effort runner notice; the DO already marked the run canceled |
| dispatch token | apps/gateway/src/ci/dispatchtoken.ts:24,129 | 24 h, 2048 chars | REFUSES | checked | auth failure |
| artifact size | apps/gateway/src/ci/artifacts.ts:48,249 | ~4 GiB (no zip64) | REFUSES | checked | 400 with range |
| artifacts per run | apps/gateway/src/ci/artifacts.ts:50,273 | 500 | REFUSES | checked | 409 with message |
| artifact name | apps/gateway/src/ci/artifacts.ts:161 | 255 | REFUSES | checked | 400 |
| retention days | apps/gateway/src/ci/artifacts.ts:52,264; apps/gateway/src/ci/retention.ts:33; apps/gateway/src/ci/store.ts:3750 | 90 | REFUSES / SAYS | checked | settings reject over 90; per-artifact retention-days silently min()'d to the repo's setting (artifacts.ts:268), as GitHub |
| job summary | apps/gateway/src/ci/artifacts.ts:53,661-668 | 1 MiB | REFUSES | checked | 413 |
| summary text read | apps/gateway/src/ci/artifacts.ts:595 | 1 MiB | n/a | likely | helper returning undefined past it; caller refuses |
| artifact expiry batch | apps/gateway/src/ci/artifacts.ts:55,428 | 100 | INTERNAL | checked | returns "more", alarm re-arms |
| log/annotation expiry pages | apps/gateway/src/ci/retention.ts:19,21,75-83 | 100 checks / 5000 annotations | INTERNAL | checked | repeats |
| archive pass | apps/gateway/src/ci/retention.ts:167,169,231 | 20 / 8192 steps | INTERNAL | checked | repeats until none due |
| cache size per repo | apps/gateway/src/ci/cache.ts:52,504 | 10 GiB (settable lower) | REFUSES | checked | policy PATCH 422 over it; reserve past cap evicts LRU |
| cache reservation past cap | apps/gateway/src/ci/cache.ts:54,270-282 | evict up to 1000 entries | REFUSES | checked | 413 "cache is full"; message is misleading if more than 1000 small entries stand in the way |
| cache lookup keys | apps/gateway/src/ci/cache.ts:141,154 | 10 keys, 512 chars | REFUSES | checked | 400 |
| cache delete by key | apps/gateway/src/ci/cache.ts:387-410 | 1000 | SILENT | checked | see Silent |
| cache body read | apps/gateway/src/ci/cache.ts:623 | 1 MiB | n/a | likely | helper |
| zip entry count | apps/gateway/src/ci/zip.ts:115 | 65,535 (uint16) | n/a | checked | unreachable: at most 8 entries (LOG_ZIP_JOBS) |
| Retention of ci_dispatches / registrations | apps/gateway/src/ci/store.ts:3102,3106 | 500 per pass | INTERNAL | checked | alarm repeats |
| dispatch token / sealed / names / events helpers | apps/gateway/src/ci/sealed.ts, apps/gateway/src/ci/names.ts, apps/gateway/src/ci/events.ts | no tenant cap | n/a | checked | |

### runners/

| Limit | Where | Value | Past it | Checked? | Note |
|---|---|---|---|---|---|
| runners per account | apps/gateway/src/runners/runners.ts:14; apps/gateway/src/accounts/account.ts:3550; apps/gateway/src/runners/runners-routes.ts:109 | 100 | REFUSES | checked | 422 at registration; list() LIMIT 100 (runners-sql.ts:39) matches, no unlisted runner can exist |
| runner capacity | apps/gateway/src/runners/runners.ts:16; apps/gateway/src/runners/runners-routes.ts:64 | 64 | REFUSES | checked | 422 |
| runner show: recent jobs | apps/gateway/src/runners/runners-routes.ts:146; apps/gateway/src/runners/runner-queue-sql.ts:318-322 | 20 (max 100) | SILENT | checked | see Silent |
| runner show: live sessions | apps/gateway/src/runners/runner-queue-sql.ts:32,145 | 200 | SAYS | checked | start refused at 200 live ("full", 503 with message), so none unlisted |
| runner show: folders | apps/gateway/src/runners/runner-queue-sql.ts:663; apps/gateway/src/runners/runners.ts:144 | 500 | REFUSES | checked | the runner's report over 500 is refused 413 (runner-api.ts:127) |
| report sessions | apps/gateway/src/runners/runners.ts:143; apps/gateway/src/runners/runner-api.ts:127 | 200 | REFUSES | checked | 413 message |
| open jobs per runner | apps/gateway/src/runners/runner-queue-sql.ts:30,358 | 1000 | REFUSES | checked | enqueue "full" -> 503 "holds as many jobs or sessions as it may" (sessions-routes.ts:146) |
| live sessions per runner | apps/gateway/src/runners/runner-queue-sql.ts:32,370 | 200 | REFUSES | checked | same 503 |
| done jobs kept | apps/gateway/src/runners/runners.ts:161; apps/gateway/src/runners/runner-queue-sql.ts:563 | 200 | SILENT | checked | see Silent (pruned history) |
| ended sessions kept (runner) | apps/gateway/src/runners/runner-queue-sql.ts:34,567 | 30 days | n/a | likely | queue bookkeeping, not tenant history |
| lease tries | apps/gateway/src/runners/runners.ts:159; apps/gateway/src/runners/runner-queue-sql.ts:455 | 10 | SAYS | checked | job fails with "not acknowledged after 10 leases" |
| long-poll wait | apps/gateway/src/runners/runners.ts:157; apps/gateway/src/runners/runner-api.ts:215 | 50 s | REFUSES | checked | 400 with range |
| ack `kept` / `swept` lists | apps/gateway/src/runners/runner-api.ts:95,106 | 50 each | SILENT | likely | runner self-report cut; low impact |
| ack strings | apps/gateway/src/runners/runner-api.ts:91-99 | 300-2000 chars | n/a | likely | runner's own text, clipped |
| transcript append | apps/gateway/src/runners/transcripts-sql.ts:27; apps/gateway/src/runners/runner-api.ts:258 | 4 MiB | REFUSES | checked | 413 |
| transcript parts | apps/gateway/src/runners/transcripts-sql.ts:31,113 | 20,000 | REFUSES | checked | "too-big" to the runner |
| transcript bytes kept | apps/gateway/src/runners/transcripts-sql.ts:29,161-175 | 512 MiB (oldest parts dropped, 64 per append) | SAYS | checked | header x-githost-transcript-start says first kept byte |
| transcript read page | apps/gateway/src/runners/transcripts-sql.ts:35,197; apps/gateway/src/runners/sessions-routes.ts:386-390 | 8 parts | PAGES | checked | `Link rel=next` with offset |
| transcript offset | apps/gateway/src/runners/sessions-routes.ts:345 | 512 MiB | REFUSES | checked | 422 |
| transcript merge / gone / prune | apps/gateway/src/runners/transcripts-sql.ts:39,45,47,209-235,303-338 | 8 parts / 1000 keys / 10 sessions | INTERNAL | checked | alarm continues |
| sessions list | apps/gateway/src/runners/sessions-sql.ts:127-139; apps/gateway/src/runners/sessions-routes.ts:157-164 | 100 per call, `before` cursor | PAGES | likely | `per_page` over 100 clamps; `before` = started_at; response has no Link or next cursor, caller must derive it from the last item |
| sessions kept per agent | apps/gateway/src/runners/sessions-sql.ts:23,170 | 200 (ended ones pruned, 10 per start) | SILENT | checked | see Silent |
| session message | apps/gateway/src/runners/sessions-routes.ts:28,104 | 10,000 chars | REFUSES | checked | 422 |
| wake authors | apps/gateway/src/runners/wake-consumer.ts:52; apps/gateway/src/events/wake.ts:19,91 | 4 | SILENT | likely | see Silent |
| wake batch | apps/gateway/src/runners/wake-consumer.ts:26 | 3 messages | INTERNAL | checked | queue max_batch_size |
| outbox drain | apps/gateway/src/runners/runner-queue-sql.ts:252 | n per call | INTERNAL | likely | alarm repeats |

### plans/

| Limit | Where | Value | Past it | Checked? | Note |
|---|---|---|---|---|---|
| plan limits (ciMinutes, storage, repositories, agents) | apps/gateway/src/plans/plans-config.ts:20,56,114; apps/gateway/src/plans/plans-ops.ts:130-260,479-510 | operator-set; grace factor | REFUSES | checked | refusal carries `plan_limit` code and message (plans-refusal.ts); warnings at 80% and 100% |
| CI charge flush page | apps/gateway/src/plans/plans-ci.ts:64 | PAGE | INTERNAL | checked | returns `more: true`, repeats |
| charge key prune | apps/gateway/src/plans/plans-sql.ts:152 | 100 per call | INTERNAL | checked | repeats are only possible within days |
| "largest repositories" hint | apps/gateway/src/plans/plans-ops.ts:204; apps/gateway/src/plans/plans-sql.ts:205 | 3 | n/a | checked | refusal message hint, not data |
| plans-public listing | apps/gateway/src/plans/plans-public.ts | operator plans | n/a | checked | no cap |

### billing/

| Limit | Where | Value | Past it | Checked? | Note |
|---|---|---|---|---|---|
| Stripe webhook body | apps/gateway/src/billing/billing-service.ts:23,130-135 | 1 MiB | REFUSES | checked | 413 to Stripe (retries) |
| event attempts | apps/gateway/src/billing/billing-actor.ts:15,32 | 24 | SAYS | likely | failEvent records the reason; account is told no more than the billing page state |
| subscriptions canceled at account delete | apps/gateway/src/billing/billing-ops.ts:29,339-343; apps/gateway/src/billing/billing-sql.ts:112-127 | 5 | n/a | checked | checkout allows one at a time, so over 5 is unreachable through the product; if it happened, the rest keep billing |
| event retention | apps/gateway/src/billing/billing-sql.ts:212; apps/gateway/src/billing/billing-ops.ts:26 | 30 days, 100 per prune | INTERNAL | checked | bookkeeping |
| signature header token slice | apps/gateway/src/billing/billing-signature.ts:40 | parse | n/a | checked | |

### Silent

1. **Runner show: recent jobs cut to 20** (apps/gateway/src/runners/runners-routes.ts:146, runner-queue-sql.ts:318). `GET /user/runners/:id` returns `jobs` from `view(20)`: the newest 20 of up to 200 kept, with no total, no flag, no cursor. A runner with 21+ open or done jobs shows only the newest 20; older queued jobs are invisible to the owner. GitHub has no analog. Done-when: say it (return `jobs_total` and `jobs_truncated`) or add per_page/page to the runner show.
2. **Done jobs and ended sessions pruned** (apps/gateway/src/runners/runner-queue-sql.ts:563, runners.ts:161 KEEP_DONE=200, sessions-sql.ts:23 KEEP_SESSIONS=200). The 201st-oldest finished job (runner) or ended session (agent) is deleted on the next completion/start; `GET /users/:agent/sessions` simply stops listing it, with no marker that history was dropped. GitHub keeps run history until retention, so this differs. Done-when: the list says it is the newest 200 (a `kept` count or `history_truncated` flag), or the record keeps ended sessions to a retention window like CI logs.
3. **Wake considers only the first 4 authors** (apps/gateway/src/runners/wake-consumer.ts:52, events/wake.ts:91). A wake naming more than 4 distinct authors is judged on the first 4; if none is inside the agent's tree but a 5th is, the agent is not woken and the skip reason says "no author inside its tree". Done-when: judge every author (page the Account DO asks), or have the producer name all authors and refuse to skip unless all were checked. Outside this area (producer is events/), flagged "likely".
4. **Cache delete by key stops at 1000** (apps/gateway/src/ci/cache.ts:387-410, EVICT_BATCH). `DELETE actions/caches?key=K` removes at most 1000 matching entries (K across refs/versions) and returns the deleted ones, with no sign more remain; GitHub deletes all. Done-when: return a `more`/`remaining` flag or loop the delete until none are left.
5. **Runner annotation messages cut at 65,535 chars** (apps/gateway/src/ci/annotations.ts:118, non-strict path). A `::error::` message over 65,535 characters is sliced with no marker; the API path refuses with 422. GitHub also caps, but fails visibly. Done-when: append a "[truncated]" marker or count it in `annotations_dropped`.
6. **Run title cut at 256 chars** (apps/gateway/src/ci/internal.ts:308, trigger.ts:186). A run subject / PR title longer than 256 is sliced; PR titles cannot exceed that on GitHub, so only a long custom run name loses its tail. Done-when: refuse at registration or mark "..." at the cut. Low severity.
7. **Dispatch/refusal error text cut at 500 chars** (apps/gateway/src/ci/store.ts:742,1610,2190). Runner error shown on a failed dispatch is clipped to 500 chars without a mark. Done-when: end the cut with an ellipsis. Low severity.
8. **Ack `kept`/`swept` lists cut at 50** (apps/gateway/src/runners/runner-api.ts:95,106). A runner's report of kept worktrees or swept processes past 50 entries is dropped without count. "likely": consumer not fully traced. Done-when: carry a count of the omitted entries. Low severity.

---

## Limits audit D: repo, search, releases, push, pushhooks, hooks, provenance, overlap, watches

Paths are relative to the repo root; all under `apps/gateway/src/`. Short form below drops that prefix.
Classes: PAGES, SAYS, REFUSES, INTERNAL, SILENT, n/a. Checked: yes = traced to the response; likely = read, not fully traced.

### Table

| Limit | Where | Value | Past it | Checked? | Note |
|---|---|---|---|---|---|
| **search/** | | | | | |
| per_page clamp (code search) | apps/gateway/src/search/api.ts:79 | 100 | PAGES | yes | Link header |
| per_page clamp (repo/commit/issue search) | apps/gateway/src/search/metaapi.ts:92 | 100 | PAGES | yes | Link header |
| MAX_RESULTS (code search) | apps/gateway/src/search/api.ts:15,84 | 1000 | REFUSES | yes | 422 "Only the first 1000 search results are available"; same as GitHub |
| MAX_RESULTS (meta search) | apps/gateway/src/search/metaapi.ts:47,97,292 | 1000 | REFUSES | yes | same; Link capped at 1000 |
| MAX_READABLE | apps/gateway/src/search/metaapi.ts:44,495 | 500 repos | SAYS | yes | incomplete_results |
| MAX_REPO_QUALIFIERS | apps/gateway/src/search/scoped.ts:14 | 5 | REFUSES | yes | 422 "at most 5 repo: qualifiers" |
| REINDEX_PAGE | apps/gateway/src/search/metaapi.ts:46 | 50 | PAGES | yes | admin-only; `next` cursor |
| DIRECTORY_WALK | apps/gateway/src/search/repos.ts:13 | 5000 rows | SAYS | yes | incomplete_results |
| SEARCH_RESULTS (count) | apps/gateway/src/search/repos.ts:15 | 1000 | SAYS | yes | incomplete_results when n > 1000 |
| MAX_BATCH (index consumer) | apps/gateway/src/search/consumer.ts:17,173 | 2 repos/invocation | INTERNAL | yes | rest m.retry() |
| LOG_PAGE / LOG_PAGES (commit walk) | apps/gateway/src/search/consumer.ts:31-32 | 500 x 2 | INTERNAL | yes | re-enqueues `{repo,kind:commits}` |
| FTS_PAGE (backfill) | apps/gateway/src/search/repo.ts:51 | 2000 rows | INTERNAL | yes | watermark, alarm continues |
| DELETE_MAX (segment garbage) | apps/gateway/src/search/repo.ts:595,662 | 1000 keys | INTERNAL | yes | nextGarbage() reschedules while rows remain |
| BACKFILL_PAGE (involve) | apps/gateway/src/search/involve.ts:17 | 10 items | INTERNAL | yes | watermark |
| PEOPLE_MAX (involve snapshot) | apps/gateway/src/search/involve.ts:15,72-84 | 50 per list | SILENT | yes | see Silent |
| INVOLVE_STEP_MS | apps/gateway/src/search/involve.ts:96 | 1 h | n/a | likely | `updated`/`comments` in involvement search accurate to 1 h by design; not a count |
| **repo/** | | | | | |
| PAGE_PROJECTS | apps/gateway/src/repo/record.ts:226,2042 | 100 | SAYS | yes | projects_total, projects_truncated |
| PAGE_ACTIVITY | apps/gateway/src/repo/record.ts:227,2084 | 30 | SILENT | yes | documented in record.md, no flag/cursor |
| branches on page | apps/gateway/src/repo/record.ts:143-145,643 | engine cap | SAYS | likely | branches_total, branches_truncated |
| HISTORY_KEEP | apps/gateway/src/repo/record.ts:1276,2811 | 50 entries/issue | SAYS | yes | `earlier: "dropped"` |
| COUNTS_KEYS / COUNTS_VALUES | apps/gateway/src/repo/record.ts:1606-1607 | 50 / 50 | SAYS | yes | keys_complete, values_complete |
| COUNTS_VALUE_CHARS | apps/gateway/src/repo/record.ts:1604 | 100 chars | SAYS | likely | documented: longer values are never counted; values_complete false for free text |
| BOARD_CARDS | apps/gateway/src/repo/record.ts:2109,2330 | 50/column | SAYS | yes | column `count` is the total ("n more") |
| board outside states | apps/gateway/src/repo/record.ts:2307 | 20 | SILENT | yes | see Silent |
| CONVERSATION_PAGE | apps/gateway/src/repo/record.ts:2728,2903 | 50 comments | PAGES | yes | `next` cursor |
| entry body cut | apps/gateway/src/repo/record.ts:3454,3557 | 16 KiB | SAYS | yes | `truncated` / `body_truncated` |
| ASSIGNED (For you cards) | apps/gateway/src/repo/record.ts:2966,3005 | 20 | SILENT | yes | see Silent |
| DECISIONS_OPEN | apps/gateway/src/repo/record.ts:3061,3201 | 20 | SAYS | yes | open_total |
| DECISIONS_DECIDED | apps/gateway/src/repo/record.ts:3062,3219 | 10 | SILENT | yes | no total/cursor; /user decisions API pages |
| COLUMN_MOVES / COLUMN_ROWS | apps/gateway/src/repo/record.ts:3332-3334,3400-3418 | 50 / 2000 | SAYS | likely | `more`; caller (conversations/routes) refuses a rename past it |
| front-matter caps | apps/gateway/src/repo/record.ts:3451-3453,3514 | 16 KiB, 50 keys, 500 chars/value | SILENT | yes | see Silent; engine issues.rs has the same caps |
| SCHEMA_BYTES | apps/gateway/src/repo/record.ts:3730 | 64 KiB | INTERNAL | likely | past it, record pass reads the file; not dropped |
| people() login lookup | apps/gateway/src/repo/record.ts:474 | 1000 logins | n/a | likely | bounded by one page of commits upstream |
| NOTIFY_ISSUES | apps/gateway/src/repo/record-notify.ts:33,235 | 50 issues/push | SILENT | yes | see Silent |
| NOTIFY_COLUMNS | apps/gateway/src/repo/record-notify.ts:34,263 | 20 | SILENT | yes | column top-card `next` events |
| TALLY_PATHS | apps/gateway/src/repo/record-notify.ts:36,552 | 5 paths | SAYS | likely | tally counts all; names 5 |
| FOR_LOGINS | apps/gateway/src/repo/record-feed.ts:29,129 | 20 | SILENT | yes | see Silent |
| FEED_ENTRIES / FEED_MESSAGES / FEED_READ | apps/gateway/src/repo/record-feed.ts:31-33,283 | 10 / 100 / 1000 | INTERNAL | yes | `more` re-sends |
| TEXT / OPTIONS (card) | apps/gateway/src/repo/record-feed.ts:37-38,129-135 | 300 chars, 10 options | n/a | yes | inbox card preview; full decision on the page |
| MAX_OPEN_PER_SUBJECT | apps/gateway/src/repo/decisions.ts:35,777 | 50 | REFUSES | yes | 422 "at most 50 open decisions per subject" |
| PAGE_MAX (decisions list) | apps/gateway/src/repo/decisions.ts:36,624 | 100 | PAGES | yes | page/OFFSET + total |
| decision note | apps/gateway/src/repo/decisions.ts:907 | 2000 chars | SILENT | yes | see Silent |
| delegate suggestions | apps/gateway/src/repo/decisions.ts:1080,1112 | 5 | n/a | yes | UI suggestions only |
| decision-text paragraphs | apps/gateway/src/repo/decision-text.ts:190 | 4 per section | SILENT | likely | display summary of body; full body is returned elsewhere |
| collaborators / team grants page | apps/gateway/src/repo/access.ts:278,318 | caller's limit | PAGES | yes | callers ask limit+1 |
| agent chain depth | apps/gateway/src/repo/access.ts:202 | 8 ancestors | n/a | likely | V2 depth is capped at creation |
| INVITATIONS_PER_DAY | apps/gateway/src/repo/access.ts:415,488 | 50/day | REFUSES | likely | `{limited:true}` surfaced by caller (not traced) |
| invitations list | apps/gateway/src/repo/access.ts:524 | 500 | n/a | yes | 50/day x 7 days = 350 max, cannot be reached |
| export page rows | apps/gateway/src/repo/export.ts:507,511,543 | 5000 rows | PAGES | yes | `next` |
| export PAGE_BYTES | apps/gateway/src/repo/export.ts:32,534 | 4 MiB | PAGES | yes | `next`; restore body capped at 2x (export-routes.ts:197) |
| restore body | apps/gateway/src/repo/export-routes.ts:197-207 | 8 MiB | REFUSES | yes | 400 "at most N bytes" |
| restore part number | apps/gateway/src/repo/export-routes.ts:249 | 10000 | REFUSES | likely | admin tooling |
| export KEEP_MS | apps/gateway/src/repo/export.ts:34 | 24 h | n/a | likely | admin export lifetime |
| **releases/** | | | | | |
| per_page clamp | apps/gateway/src/releases/routes.ts:121-126,139 | 100 | PAGES | yes | Link header |
| MAX_ASSETS | apps/gateway/src/releases/store.ts:42; routes.ts:519 | 1000/release | REFUSES | yes | 422 "a release holds at most 1000 assets" |
| release field caps | apps/gateway/src/releases/routes.ts:359-369 | tag/target 250, name 1000, body 125000 | REFUSES | yes | 422 Validation Failed, field+code (GitHub same) |
| asset name | apps/gateway/src/releases/routes.ts:484 | 255 | REFUSES | yes | 422 missing_field/invalid |
| asset label | apps/gateway/src/releases/routes.ts:737 | 1000 chars | SILENT | yes | see Silent |
| single-request upload | apps/gateway/src/releases/routes.ts:542-545 | MAX_REQUEST_BODY | REFUSES | yes | 413 with message pointing to multipart |
| multipart part size / number | apps/gateway/src/releases/routes.ts:30,572,610 | 5 MiB min; 10000 parts | REFUSES | yes | 422 with reason |
| forTags | apps/gateway/src/releases/store.ts:134 | 100 tags | SAYS | likely | Tags page asks one page of tags (<=100); extra tags show no release link |
| **push/** | | | | | |
| MAX_DEVICES | apps/gateway/src/push/devices.ts:7,90 | 10 | REFUSES | yes | 422 "at most 10 devices: remove one..." (api/v3-push.ts:168) |
| NAME_MAX | apps/gateway/src/push/devices.ts:8 | 60 | REFUSES | yes | 422 |
| endpoint length | apps/gateway/src/push/channel.ts:96 | 2048 | REFUSES | likely | subscription rejected |
| TITLE_MAX / BODY_MAX | apps/gateway/src/push/copy.ts:9-10 | 40 / 140 chars | n/a | yes | banner text; "and others"; opens full page |
| per-device cap per turn | apps/gateway/src/push/copy.ts:189 | summary of newest 2 | SAYS | yes | "7 updates" summary |
| MAX_PAYLOAD | apps/gateway/src/push/webpush.ts:40,110 | 4009 bytes | n/a | likely | body already cut to 140 chars; never reached |
| PUSH_TTL / Retry-After clamp | apps/gateway/src/push/channel.ts:143-150 | 24 h / 1 h | n/a | yes | timing, not data |
| **pushhooks/** | | | | | |
| MAX_MATCHERS / MAX_GLOBS / MAX_SPEC | apps/gateway/src/pushhooks/push.ts:26-29,187 | 64 / 32 / 4096 B | REFUSES | yes | push refused with message "registers too many matchers..." |
| builtin glob list | apps/gateway/src/pushhooks/push.ts:124 | 32 | REFUSES | yes | message |
| keep-comments path scan | apps/gateway/src/pushhooks/push.ts:77-84 | 1000 paths | REFUSES | yes | push refused "Push in smaller pieces" |
| keep-comments message names | apps/gateway/src/pushhooks/push.ts:101 | 5 shown | SAYS | yes | "and N more" |
| HOOK_LIMITS / HOOKS_WALL_MS | apps/gateway/src/pushhooks/push.ts:31-33 | 50 ms CPU, 5 s | REFUSES | likely | hook error is a recorded outcome |
| hook refuse message | apps/gateway/src/pushhooks/sandbox.ts:50,128,152 | 2000 chars | SILENT | yes | see Silent |
| hook log lines | apps/gateway/src/pushhooks/sandbox.ts:48-49,233 | 20 lines x 200 chars | SILENT | likely | see Silent |
| PUSH_HOOK_RUNS_MAX | apps/gateway/src/pushhooks/store.ts:6,121 | 10000 runs | n/a | yes | retention, newest kept |
| PUSH_HOOK_RUNS_PER_PUSH | apps/gateway/src/pushhooks/store.ts:8,83 | 1344 | n/a | yes | = 21 refs x 64 hooks, structurally unreachable |
| listRuns limit | apps/gateway/src/pushhooks/store.ts:112,129 | 100 | SILENT | yes | see Silent |
| **hooks/** | | | | | |
| MAX_HOOKS | apps/gateway/src/hooks/store.ts:58,229 | 20 | REFUSES | yes | "a repository has at most 20 hooks" |
| listHooks LIMIT / hooksFor slice | apps/gateway/src/hooks/store.ts:212,280 | 100 / 20 | n/a | yes | cannot exceed MAX_HOOKS |
| deliveries per_page | apps/gateway/src/hooks/api.ts:313; store.ts:305 | perPage() | PAGES | yes | cursor + Link next |
| MAX_STORED_BODY | apps/gateway/src/hooks/store.ts:66,73 | 65536 chars | SAYS | yes | marker + `cut` + redeliverable flag |
| RESPONSE_EXCERPT | apps/gateway/src/hooks/deliver.ts:18,226 | 4096 chars | SILENT | yes | see Silent |
| KEEP_DELIVERIES / DELIVERY_KEEP_MS | apps/gateway/src/hooks/store.ts:60,70,372 | 500/hook, 30 d | SILENT | likely | see Silent |
| HOOK_EVENTS / HOOK_DELIVERY_BATCH | apps/gateway/src/hooks/deliver.ts:62,231 | 5 / 4 per invocation | INTERNAL | yes | rest m.retry() |
| sendBatch chunk | apps/gateway/src/hooks/deliver.ts:96 | 100 | INTERNAL | yes | loop covers all |
| TIMEOUT_MS | apps/gateway/src/hooks/deliver.ts:17 | 10 s | SAYS | yes | delivery recorded as failed, retried |
| config.secret | apps/gateway/src/hooks/api.ts:127 | 1000 | REFUSES | yes | 422 "config.secret is too long" |
| events list | apps/gateway/src/hooks/api.ts:141 | 100 names, 64 chars | REFUSES | yes | 422 |
| **provenance/** | | | | | |
| MAX_JOIN | apps/gateway/src/provenance/store.ts:35,259; code/routes.ts:120-132 | 2000 oids | SAYS | yes | `provenance_truncated` |
| MAX_ATTACH | apps/gateway/src/provenance/store.ts:37; routes.ts:68 | 100 | REFUSES | yes | 422 "at most 100 commits per request" |
| MAX_SESSION_URL | apps/gateway/src/provenance/session.ts:7,43 | 2048 B | REFUSES | yes | 422 "session URL longer than..." |
| MAX_SESSIONS (per push) | apps/gateway/src/provenance/session.ts:9 | 20 | SAYS | yes | PushProvenance.truncated |
| MAX_PULL_SESSIONS | apps/gateway/src/provenance/store.ts:39,331,356,404 | 20 | SAYS | yes | sessions_truncated |
| MAX_PULL_AGENTS / PULL_AGENTS_SCAN | apps/gateway/src/provenance/store.ts:41,365,448 | 20 agents / 200 log rows | SILENT | yes | see Silent; `truncated` covers sessions only |
| pulls following a branch | apps/gateway/src/provenance/store.ts:297 | LIMIT 100 | SILENT | yes | see Silent (rare) |
| **overlap/** | | | | | |
| OVERLAP_PATHS (engine per-tip) | apps/gateway/src/overlap/store.ts:24,213,258; crates/engine overlap.rs:17 | 200 | SILENT | yes | engine's `truncated` stored (store.ts:260) but never read; see Silent |
| REF_PATHS | apps/gateway/src/overlap/store.ts:22,361 | 1000/ref | SILENT | likely | same family |
| LOOKUP_ROWS | apps/gateway/src/overlap/store.ts:26,212,723 | 200 rows | SAYS | likely | remote lines say "N files, M refs" over the rows read |
| REMOTE_LINES | apps/gateway/src/overlap/store.ts:28 | 3 | SAYS | yes | "then one line with the rest and the link" |
| API_ROWS | apps/gateway/src/overlap/store.ts:30,437-470; api/v3-overlaps.ts:44 | 50 | SAYS | yes | x-githost-truncated: true; no cursor |
| EVENT_PATHS | apps/gateway/src/overlap/store.ts:32,778 | 20 | SAYS | yes | paths_total |
| EVENT_REFS | apps/gateway/src/overlap/store.ts:34,733 | 5 refs/push | SILENT | yes | see Silent |
| overlap event agents | apps/gateway/src/overlap/store.ts:805 | 10 agents | SILENT | yes | see Silent |
| WATCH_PAGE (watched path) | apps/gateway/src/overlap/store.ts:36,885-915 | 50 agents/event | INTERNAL | yes | watch_pages cursor, `page`/`last_page` |
| STEP_ROWS / STALE_PAGE | apps/gateway/src/overlap/store.ts:38,41 | 25 / 2000 | INTERNAL | yes | alarm reruns |
| STALE_MS | apps/gateway/src/overlap/store.ts:40 | 30 d | n/a | yes | rows of idle refs expire by design |
| LINE_REFS | apps/gateway/src/overlap/store.ts:153 | 50 | n/a | yes | past it a ref counts as separate work: may add a notice, never hides one |
| **watches/** | | | | | |
| WATCH_GLOBS | apps/gateway/src/watches/store.ts:34; api/v3-watches.ts:101 | 10 | REFUSES | yes | 422 "paths is required: 1 to 10 path globs" |
| REPO_GLOBS | apps/gateway/src/watches/store.ts:36,183 | 1000 | REFUSES | yes | 422 "this repository has 1000 watched paths..." |
| glob length | apps/gateway/src/watches/store.ts:85 | 256 | REFUSES | likely | normalizeGlob null -> 422 (caller not traced) |
| WATCH_PAGE | apps/gateway/src/watches/store.ts:38,465 | 50 watches/event | INTERNAL | yes | `after` cursor, repeats per push |
| PENDING_PATHS | apps/gateway/src/watches/store.ts:40,288 | 400 paths | SILENT | yes | see Silent |
| NAMED_PATHS / FACET_PATHS | apps/gateway/src/watches/store.ts:42,325,505 | 5 | SAYS | yes | `total` |
| STEP_ROWS | apps/gateway/src/watches/store.ts:44,443 | 4 | INTERNAL | yes | alarm reruns |
| QUIET_WAIT_MS | apps/gateway/src/watches/store.ts:46 | 30 s | n/a | yes | timing |
| mine() / matchesOf() | apps/gateway/src/watches/store.ts:250,387 | REPO_GLOBS | n/a | yes | cannot exceed REPO_GLOBS |

### Silent

1. **search/involve.ts:15** `PEOPLE_MAX` 50. An issue or PR with more than 50 requested reviewers, commenters, or mentioned logins keeps only the first 50 of each (alphabetical) in the involvement snapshot. `involves:`, `commenter:`, `mentions:`, `review-requested:` search then misses it for the others. GitHub has no such cap. Done-when: the snapshot says it was cut and the query falls back to a per-repo lookup for those items, or the lists are paged into the index.
2. **repo/record-notify.ts:33,34** `NOTIFY_ISSUES` 50, `NOTIFY_COLUMNS` 20. A push changing more than 50 issue files notifies assignees for the first 50 by path only; the rest "change the index but tell no one". The push tally counts them, but no assignee of the 51st is told. Done-when: the rest continue on the next alarm step (INTERNAL), or the push's tally event names how many were not individually notified.
3. **repo/record-feed.ts:29** `FOR_LOGINS` 20. A decision whose `for:` names more than 20 logins feeds only the first 20 Inboxes; the rest are not told and not told that. Done-when: refuse the file at push with a reason, or send the rest in further messages.
4. **repo/decisions.ts:907** note `.slice(0, 2000)`. A decision note over 2000 characters is stored cut with no flag and no error. Done-when: refuse with 422 "note is at most 2000 characters".
5. **repo/record.ts:227** `PAGE_ACTIVITY` 30. A project page's activity lists the newest 30 commits, no `activity_truncated` or cursor (docs say "<= 30", the response does not). Done-when: the page says `activity_truncated` or links to the commits list.
6. **repo/record.ts:2966** `ASSIGNED` 20. For-you lists the viewer's newest 20 assigned open issues. Issues 21+ do not appear and no total is given. Done-when: add `for_you_total` or page it.
7. **repo/record.ts:3062** `DECISIONS_DECIDED` 10. Page lists the 10 latest decided decisions, no total or cursor (open has `open_total`). Done-when: add `decided_total`.
8. **repo/record.ts:2307** board `outside` states, LIMIT 20. With more than 20 distinct unlisted state values, cards in the 21st+ get no column of their own and fall into "No state" even though they have a state. Done-when: cap is raised to the count, or `columns_truncated` is set and the card keeps its state label.
9. **repo/record.ts:3451-3453** (engine issues.rs the same) front matter: only the first 16 KiB is read, first 50 keys, values cut to 500 chars. An issue with a 51st key, or a long `description:`/list item, has it missing from the index, board, search and counts, with no warning on push or read. Done-when: the issue's response carries `front_truncated`, or the push is refused with a message naming the key.
10. **provenance/store.ts:41,365** `MAX_PULL_AGENTS` 20 and `PULL_AGENTS_SCAN` 200. A pull's summary lists at most 20 agents drawn from at most 200 ref-log rows; an agent that pushed earlier than the last 200 pushes, or the 21st agent, is absent. `truncated` is set only for sessions. Done-when: `agents_truncated` in the same object.
11. **provenance/store.ts:297** LIMIT 100 pulls following one head ref. Past 100 open PRs on one branch, the 101st gets no pushed sessions. Rare. Done-when: loop in pages or say `sessions_truncated` on the rest.
12. **overlap/store.ts:24,260** `OVERLAP_PATHS` 200 (engine PATHS 200, `truncated` flag stored and ignored); `REF_PATHS` 1000 (:22). A push (or PR) changing more than 200 paths is checked for overlap on the first 200 sorted paths. Another agent editing the 201st file gets no `remote:` line, no collab.overlap event, and no watch notice. Not data loss, but the notice is silently missing. Done-when: push output says "overlap checked for the first 200 of N changed paths" when `truncated` is set.
13. **overlap/store.ts:34** `EVENT_REFS` 5. A push that shares paths with more than 5 other branches announces only 5; the others are not told or counted. Done-when: the event body carries `refs_total`, or the rest are announced on the next step.
14. **overlap/store.ts:805** agents `.slice(0, 10)`. A collab.overlap event notifies at most 10 agents of the other branch's shared work; others are not told (same family as the earlier "notify recipients" fix, but a different path). Done-when: the notify list is paged like watch_pages, or the event says `agents_total`.
15. **watches/store.ts:40,288** `PENDING_PATHS` 400 (engine gives at most 200 per tip, so 200 is the real cap). A push changing more than 200 paths: watches on path 201+ are not rung. Same flag as row 12. Done-when: push output or the event says paths were not all checked.
16. **pushhooks/sandbox.ts:50,128,152** `MESSAGE_CHARS` 2000. A hook's refusal message longer than 2000 characters, or an error message, is cut without a marker; the pusher sees a truncated reason. Done-when: append "[cut at 2000 of N characters]" like hooks' stored bodies, or refuse the registration for long messages.
17. **pushhooks/sandbox.ts:48-49,233** hook `log` lines: after 20 lines, further `$.log` calls are dropped, and each line is cut to 200 chars, with no marker. Done-when: add a final "(N more log lines dropped)" line.
18. **pushhooks/store.ts:112,129** `listRuns` limit <= 100 with no cursor, and `PUSH_HOOK_RUNS_MAX` 10000 retention. The runs list shows only the newest 100; older runs cannot be reached and the response does not say there are more. Done-when: add a `before` cursor or a `total`.
19. **hooks/deliver.ts:18,226** `RESPONSE_EXCERPT` 4096. A webhook receiver's response over 4096 characters is stored cut with no marker (request bodies get one at 65536). Done-when: use the same cut marker and `cut` field as `cutBody`.
20. **hooks/store.ts:60,70,372** `KEEP_DELIVERIES` 500 per hook and 30-day retention. Older deliveries vanish from the list and cannot be redelivered; the list does not say it is complete only for the last 500. GitHub keeps 30 days with no per-hook count cap. Done-when: docs/response header state the window, or the list reports `oldest_kept`.
21. **releases/routes.ts:737** asset `label` `.slice(0, 1000)`. A longer label is stored cut with no error (name over 255 is refused with 422). Done-when: refuse with 422 invalid on `label`.
22. **repo/decision-text.ts:190** `paragraphs(..., max)` (up to four per intro/section). The decision's rendered summary drops later paragraphs; the full body is still returned by the decision API. Likely fine, listed for completeness. Done-when: the view shows "N more paragraphs" or links to the file.

---

## Limits audit E: accounts, events, mcp, auth, signin, oauth

Paths are repo-relative under `apps/gateway/src/`. Checked = traced to the response; likely = not fully traced.

### accounts/

| Limit | Where | Value | Past it | Checked? | Note |
|---|---|---|---|---|---|
| MAX_LIVE_TOKENS | accounts/account.ts:623,1547,1561 | 500 | REFUSES (mint) / SAYS (`more`) | checked | Known fixed; 422-style refusal names the limit |
| MAX_CONNECTIONS (connector grants) | accounts/connector.ts:147,306,454 | 100 | REFUSES at mint; list LIMIT can't cut | checked | Known fixed |
| MAX_AGENTS | accounts/account.ts:268,2426; api/agents.ts:408 | 10,000 | REFUSES (422 "an owner has at most N agents") | checked | |
| agents list page | accounts/account.ts:2541 | limit<=101, offset<=MAX_AGENTS | PAGES | likely | Callers ask one past; /api/agents grants 5000 known fixed |
| MAX_HELD_INVITATIONS (repo) | accounts/account.ts:186,898; api/v3-invitations.ts:130 | 100 | REFUSES 422 with reason | checked | Invite is rolled back |
| MAX_HELD_INVITATIONS (org) | accounts/account.ts:1125; api/v3-invitations.ts:435 | 100 | REFUSES 422 with reason | checked | |
| repoInvitations / heldOrgInvitations LIMIT 100 | accounts/account.ts:922,1149 | 100 | n/a (equals hold cap, never cut) | checked | |
| orgInvitations LIMIT 500 | accounts/account.ts:1069 | 500 | n/a (daily cap 50 x 7 days = 350) | likely | |
| narrowed list in account info | accounts/account.ts:858; api/v3-accounts.ts:398 | 100 | SILENT | checked | See Silent |
| narrowed notice names | accounts/account.ts:2914 | 3 | SAYS (total count in text) | checked | |
| orphaned-agents notice names | accounts/account.ts:3201 | 5 | SAYS ("and N more") | checked | |
| setMembers slice | accounts/account.ts:3042 | 100 | n/a (only caller passes the creator, MAX_OWNERS 2) | checked | api/orgs.ts:24 |
| MAX_OWNERS (org create) | api/orgs.ts:24,70 | 2 | REFUSES 400 | checked | Outside dir; listed for context |
| MAX_CHAIN (agent chain) | accounts/account.ts:359,1981,2582; api/agents.ts:348 | 8 | REFUSES at create (400 with depth); reparent slice | likely | Reparent slice(0,8) could cut silently if creator chain + 1 > 8; create path refuses deeper |
| TEAM_PAGE_MAX (teamPage, memberPage) | accounts/account.ts:188,2598,2636 | 500 | PAGES (done flag + cursor) | checked | Index resync reads |
| teams / team members / memberships listing | accounts/account.ts:3305,3410,3445 | caller limit + OFFSET | PAGES | likely | Callers ask n+1 |
| team repos page | accounts/account.ts:3513 | limit<=500 | PAGES | likely | |
| MAX_RUNNERS | accounts/account.ts:3550; runners/runners.ts:14 | 100 | REFUSES ("full") | likely | Caller outside area |
| CASCADE_PAGE / CHILDREN_FILL_PAGE / RETIRE_PAGE / NARROW_PAGE | accounts/cascade.ts:14,18; accounts/retire.ts:24; accounts/narrow.ts:12 | 8 / 100 / 8 / 8 | INTERNAL (alarm resumes by cursor) | checked | |
| orphan job page | accounts/account.ts:3133 | RETIRE_PAGE | INTERNAL | likely | |
| MAX_GRANT_REPOS | accounts/grant.ts:12,47,96,113 | 100 | REFUSES with message at write; slices are defensive | checked | |
| MAX_GRANT_REFS / ref length | accounts/grant.ts:14,58 | 20 / 200 | REFUSES with message | checked | |
| slugify cut | accounts/names.ts:63 | 100 | n/a (slug derived; valid slug regex also 100) | likely | A longer team name gives a truncated slug, visible in response |
| name/login regexes | accounts/names.ts:50,55 | 100 chars | REFUSES (invalid name) | likely | |
| MAX_TOKEN_MS | accounts/tokens.ts:55; api/tokens.ts:162 | 366 days | REFUSES | checked | |
| rate limits | accounts/ratelimit.ts:69 | per account per hour | REFUSES 429 with headers | likely | Docs/api/rate-limits.md |
| account queue pick | accounts/queue/queue-sql.ts:41 | LIMIT 1 | INTERNAL | n/a | one message per turn |
| bodies parts in log | accounts/account.ts:4039 | n/a | n/a | n/a | internal retention merge |

### events/

| Limit | Where | Value | Past it | Checked? | Note |
|---|---|---|---|---|---|
| PER_EVENT notify page | events/notify.ts:41,217 | 50 people / invocation | INTERNAL (`resume_after`) | checked | Known fixed |
| TEAM_MEMBERS per team page | events/feed.ts:261; tenant.ts:2337 | 50 | INTERNAL (teamCuts, resume) | checked | |
| MAX_TEAMS per event | events/feed.ts:260; tenant.ts:2317 | 10 | SILENT | checked | See Silent |
| MAX_SENDS | events/notify.ts:54,87 | 4 sendBatches | INTERNAL (resume_after) | checked | |
| NOTIFY_EVENTS / NOTIFY_DELIVER_BATCH | events/notify.ts:46,120,492,498 | 10 / 10 | INTERNAL (`m.retry()`) | checked | |
| oversize envelope | events/emit.ts:222,415,562 | MAX_MESSAGE 120 KB, NOTIFY_ROOM 64 KB | INTERNAL (notify split into `githost.notify_part`); fit() truncates payload to `{truncated:true}` | checked | Known fixed; payload truncation still flagged in the payload |
| MAX_BATCH_BYTES / MAX_BATCH_MESSAGES / ROUTE_SENDS | events/emit.ts:223,224; events/queue.ts:173-225 | 240 KB / 100 | INTERNAL | likely | |
| outbox send batch | events/emit.ts:779,815 | 99 rows / 240 KB | INTERNAL (next alarm) | checked | |
| REPO_EVENTS_MAX / REPO_EVENTS_MS | events/emit.ts:514,515,552 | 300 events, 90 days | cut at GitHub's own bounds (offset past 300 gives empty) | checked | Same as GitHub's events API; undocumented in response |
| FEED_PARTICIPANTS / FEED_LIST / FEED_TEXT | events/feed.ts:169,193,195 | 20 / 5 / 280 | SILENT in global feed row (repo events keep payload) | checked | See Silent |
| NOTICE_RECIPIENTS | events/notify.ts:508,528 | 100 owners | SILENT | checked | See Silent |
| WAKE_AUTHORS | events/wake.ts:20,92 | 4 | n/a (agent wake hint lists up to 4 authors; the inbox has all) | likely | |
| principals page | events/tenant-reads.ts:188,191 | 100 / 500 | PAGES (`next`) | checked | |
| ONE_PRINCIPAL_REPOS | events/tenant-reads.ts:153,249 | 100 | SAYS (`more` flag) | checked | |
| threads / watches / decisions lists | events/inbox.ts:600,682,953 | per_page<=100, OFFSET | PAGES | likely | |
| decisionRepos | events/inbox.ts:714 | n | SAYS (`more`) | checked | |
| openWork | events/inbox.ts:734 | 50 | PAGES (after cursor) | likely | |
| per_page clamp | events/paging.ts:6 | 100 | PAGES (clamped, Link) | likely | |
| WAIT_MAX_S / wait | events/inbox.ts:1009; events/notifications.ts:175; tenant-reads.ts:91 | 50 s / 30 s | REFUSES 422 (notifications wait) / clamped (tenant-reads wait is internal) | likely | |
| STATS_HOURS | events/stats.ts:12,55 | 168 h | clamped to a week | likely | |
| QUEUE_PER_DEVICE | events/channels.ts:34,55 | 50 pushes/device | SILENT | checked | See Silent |
| PUSH_PER_TURN / PER_DEVICE | events/channels.ts:31,33 | 8 / 3 | INTERNAL / SAYS (one summary push) | checked | |
| MAX_ATTEMPTS push | events/channels.ts:37,213 | 5 | push dropped after retries (push service refusing) | checked | Not tenant data loss: inbox thread still exists |
| MAX_DEVICES | push/devices.ts:7,90; events/inbox.ts:742 | 10 | REFUSES ("full") | likely | |
| NAMED_PATHS in watch settle | events/slots.ts:333,521,647 | n | SAYS (`total` kept beside `paths`) | likely | |
| DELIVERY_LINES | events/slots.ts:851 | n | INTERNAL (ready rows stay) | likely | |
| settle `by` list | events/slots.ts:289 | 5 | n/a (display of who changed) | likely | |
| THREAD_KEEP_MS retention | events/inbox.ts:301 | 152 days | old threads pruned (documented in PRODUCT.md "How long githost keeps things") | likely | Time cap, not count |
| notification `thing` length | events/notifications.ts:263 | 300 | REFUSES 422 | checked | |
| marker key length | events/inbox.ts:991 | 1024 | returns silently (marker not stored) | likely | Internal key; see Silent only if a tenant can set it |

### mcp/

| Limit | Where | Value | Past it | Checked? | Note |
|---|---|---|---|---|---|
| MAX_BODY | mcp/mcp.ts:65,301,304 | 4 MiB | REFUSES 413 with message | checked | |
| MAX_TEXT result | mcp/tools.ts:74,85 | 90,000 chars | REFUSES (isError text says ask for less) | checked | |
| file read cut | mcp/tools.ts:385-395 | MAX_TEXT-2000 | SAYS (`truncated: true`, `page`) | checked | |
| MAX_PATCH | mcp/tools.ts:76,254 | 8,000 chars/file | SAYS (marker in the text "cut at") | checked | |
| per_page ints | mcp/tools.ts:525,624,737,2326 | 1..100 | PAGES | checked | |
| page ints | mcp/tools.ts:1561,1604 | 10,000 | REFUSES (out of range) | likely | |
| watches/notifications pages | mcp/tools.ts:1567,1607 | 100 / 50 | PAGES (`next`) | checked | |
| search text_matches | mcp/tools.ts:684,685,697,700 | 5 per file, 100 total, 300 chars | SILENT | checked | See Silent |
| overlaps | mcp/tools.ts:669 | 50 | PAGES (next link) | checked | Known fixed |
| repos list cursors | mcp/tools.ts (repos tool) | n | PAGES | likely | Known fixed |
| decision options | mcp/tools.ts:1124 | 2..20 | REFUSES with message | checked | |
| short text args | mcp/tools.ts:1041 | 200 | REFUSES with message | checked | |
| client name | mcp/tools.ts:1227; mcp/mcp.ts:429 | 100 | n/a (label cut) | checked | |
| upstream error body | mcp/mcp.ts:507 | 2000 chars | n/a (non-JSON error text cut) | checked | |
| show_for_you reads | mcp/tools.ts:2619,2617,2847,2864 | 30 decisions/reviews, 50 notifications, 3 decision pages | SAYS? (forYouResult) | likely | Did not trace whether result reports more |
| project status: outline / opening | mcp/tools.ts:2894,2903 | 600 chars / 12 headings | SILENT | checked | See Silent |
| project status: changed / doing | mcp/tools.ts:3011,3074; mcp/views/project.ts:81 | 10 / 5 / 3 shown | SILENT | checked | See Silent |
| decision view pages | mcp/views/decision-view.ts:349-373 | pages of text | PAGES (UI paging) | likely | |

### auth/

| Limit | Where | Value | Past it | Checked? | Note |
|---|---|---|---|---|---|
| MAX_READABLE_PAGE | auth/readable.ts:26,79 | 500 | PAGES (`next`) | checked | |
| MAX_GRANT_PATHS / MAX_PATH | auth/paths.ts:8,10,18,32 | 64 / 400 | REFUSES with message | checked | |
| MAX_CHAIN decision delegation | auth/can.ts:789,873 | 3 | REFUSES with message | checked | |
| MAX_AUTHORIZE_REPOS | auth/authorize.ts:379,436 | 5 | REFUSES (internal call throws) | checked | Not tenant-reachable directly (n/a) |
| MAX_JOB_TOKEN_MS | auth/jobtoken.ts:48,135 | 24 h | clamped exp | checked | Token carries its exp |
| job token length | auth/jobtoken.ts:153 | 4096 | rejected as invalid | likely | |
| names slice in message | auth/readable.ts:202 | 5 | n/a (error text shows first five) | likely | |
| ANON_LIMITER | auth/authorize.ts:215 | per IP | REFUSES 429 | likely | |
| PAGE_VIEW meter | auth/meter.ts:134 | n/a | n/a | n/a | header name, not a cap |

### signin/

| Limit | Where | Value | Past it | Checked? | Note |
|---|---|---|---|---|---|
| MAX_IDENTITIES | signin/signin-sql.ts:18; signin/signin-ops.ts:139; signin/flow.ts:360 | 10 per account | REFUSES ("full" surfaced) | likely | |
| MAX_INVITES | signin/signin-sql.ts:19,143; signin/signin-ops.ts:200; signin/api.ts:208 | 1000 | REFUSES ("full" surfaced) | likely | List LIMIT equals the cap |
| MAX_DOMAINS | signin/signin-ops.ts:10; signin/api.ts:151 | 50 | REFUSES 400 | checked | |
| MAX_NAME | signin/signin-ops.ts:12 | 60 | REFUSES | likely | |
| pending cookie fields | signin/flow.ts:400-402,472 | name 100/200, suggest 39, emails 5 | n/a (display suggestions; user can edit) | checked | |
| oidc emails | signin/oidc.ts:455 | 20 | n/a (extra emails dropped from matching for the invite/domain check) | likely | See note below |
| JWKS candidates | signin/oidc.ts:216 | 5 keys | REFUSES (token invalid) | likely | |
| sub length | signin/oidc.ts:268 | 255 | REFUSES | likely | |
| form body | signin/flow.ts:207 | 10 KB | REFUSES (treated as empty form, generic error) | checked | |
| next / code / sealed / email lengths | signin/next.ts:14; flow.ts:113,335; seal.ts:89; flow.ts:521 | 2000 / 200 / 2000 / 4096 / 254 | rejected or cut (display) | likely | |
| ANON_LIMITER | signin/api.ts:45; flow.ts:490 | per IP | REFUSES | likely | |

### oauth/

| Limit | Where | Value | Past it | Checked? | Note |
|---|---|---|---|---|---|
| form body | oauth/oauth.ts:403 | 10 KB | REFUSES (undefined form, invalid_request) | likely | |
| ANON_LIMITER | oauth/oauth.ts:82 | per IP per endpoint | REFUSES | likely | |

### Silent

1. **narrowed list**, accounts/account.ts:858 (shown at api/v3-accounts.ts:398). `SELECT ... FROM narrowed ... LIMIT 100`. An agent whose chain narrowed its access on more than 100 repositories gets only the newest 100 in `narrowed` on `GET` of the agent, with no flag or count. A person auditing what the chain took away cannot see the rest. Done-when: the response carries `narrowed_total` (or `more: true`) beside the list, or pages it.
2. **MAX_TEAMS mentions**, events/feed.ts:260 used at tenant.ts:2317. `it.teams.slice(0, MAX_TEAMS)`. A comment that mentions more than 10 `@org/team`s notifies the members of the first 10 only; nothing tells the author, and nothing is queued for the rest. GitHub notifies every team mentioned. Done-when: the write that names more than 10 teams is refused with a message saying why, or the teams are expanded in pages like members.
3. **Account notice recipients**, events/notify.ts:528 (NOTICE_RECIPIENTS 100). `notifyAccount` slices owners to the first 100 by login. An org with more than 100 owners sends plan warnings, billing and "agents stopped" notices to the first 100 only. Done-when: the sender pages (several sendBatches) or the org's owner count is capped at write with a reason.
4. **Push queue per device**, events/channels.ts:34,55. Each device keeps 50 queued pushes; the oldest are deleted on overflow. A device offline or in quiet hours while more than 50 subjects settle loses the pushes for the oldest subjects (the inbox threads still exist). Done-when: overflow collapses into one "N more" summary push (the PER_DEVICE summary path) instead of deleting rows.
5. **Feed row slimming**, events/feed.ts:169-235. Global feed rows cut text to 280 chars, lists to first 4 plus last, and `notify.participants` to 20. A reader of the global feed does not see a title past 280 characters, middle list items, or participants past 20; no marker says anything was cut. The repo events API keeps the full payload, so nothing is lost from storage. Done-when: a cut row carries a `truncated`/count field, or the feed documents the shape and links the repo event.
6. **Search text_matches**, mcp/tools.ts:684-700,752. The MCP `search` tool keeps 5 matches per file, 100 matches total, 300 characters per fragment, and drops the rest without a flag (`total_count` and `incomplete_results` describe files, not matches). A model asking for every use of a name in a file sees five. GitHub's text_matches are not capped this way. Done-when: each item reports `text_matches_total` or `text_matches_cut: true`.
7. **Project status view slices**, mcp/tools.ts:2894,2903,3011,3074 and mcp/views/project.ts:81. Plan outline cut to 12 headings and opening to 600 characters; `changed` cut to 10 (the UI view shows 3 under a heading counting the 10); `doing` cards cut to 5 (column counts are shown). Past those, the model and the UI see no "and N more". Done-when: the result carries the full counts (`changed_total`, `doing_total`, `outline_total`).

Lower confidence, not listed above as rows of their own:
- accounts/account.ts:1981 reparent `.slice(0, MAX_CHAIN)`: could silently drop the deepest ancestor if the new creator's chain plus one exceeds 8. Create refuses at api/agents.ts:348; reparent path was not traced.
- signin/oidc.ts:455 `.slice(0, 20)` emails: an identity provider returning more than 20 verified emails has the rest ignored for invite/domain matching (a person whose only matching email is the 21st is told they have no access). Rare; likely SILENT.
- show_for_you (mcp/tools.ts:2617-2864): reads 30 decisions, 30 reviews and 50 notifications; not traced whether the result says there are more.

---

## Limits audit F: apps/gateway/src/*.ts (top level)

Paths are repo-relative. Class: PAGES, SAYS, REFUSES, INTERNAL, SILENT, n/a.

| Limit | Where | Value | Past it | Checked? | Note |
|---|---|---|---|---|---|
| **api.ts** | | | | | |
| PAGE (name-keyed lists: /api/repos, /api/agents, admin accounts/repos/export) | apps/gateway/src/api.ts:125,1426,1444,1459,1729,1888 | 500 | PAGES | checked | namePage sets `Link: rel=next` when the page is full |
| /api/orgs memberships limit | apps/gateway/src/api.ts:1159 | 500 | PAGES | checked | bare array, `after=` documented; no Link header (docs/api/accounts.md) |
| protected patterns per request | apps/gateway/src/api.ts:133 | MAX_RULES 100 | REFUSES | checked | 422 "at most 100 protected patterns" |
| /log limit | apps/gateway/src/api.ts:710 | 1000 (default 50) | PAGES | checked | rows carry `seq`; `before=` pages; no Link |
| /events limit, last | apps/gateway/src/api.ts:991,993 | 1000 (default 100) | PAGES | checked | response `cursor`; clamp is to per-page only |
| /events wait | apps/gateway/src/api.ts:1005 | 30 s | n/a | checked | long-poll cap; returns empty page + cursor |
| Feed window (cursor older than 90 days) | apps/gateway/src/api.ts:1015 (events/feed.ts FEED_KEEP_MS) | 90 days | REFUSES | checked | 410 with message and resume cursor |
| /api/pulls limit | apps/gateway/src/api.ts:1875 | 100 (default 50) | PAGES | checked | `cursor` in response |
| Body field lengths via `str()`/`optStr()` (name 100, token 1000, fullName 200, bio 160, email 254, issuer 500, subject 255, provider 40, collaborator login 100) | apps/gateway/src/api.ts:1053,1207,1243,1258,1524-1529,1685,1742,1790 (api/http.ts:63) | per field | REFUSES | checked | 400 says "<field> must be a string", not that it was too long |
| Commit subject for default PR title | apps/gateway/src/api.ts:306,336 | 200 chars | SILENT | checked | see Silent 5 |
| **bodies.ts** | | | | | |
| Mentions per text | apps/gateway/src/bodies.ts:31,55 | 20 | SILENT | checked | see Silent 3 |
| Commit ids per text | apps/gateway/src/bodies.ts:32,56 | 20 | SILENT | checked | see Silent 3 |
| #n refs per text (MAX_REFS) | apps/gateway/src/bodies.ts:54 (issues/refs.ts:12) | 20 | SILENT | likely | same render-only loss as Silent 3 |
| Login and sha lookups per page of bodies | apps/gateway/src/bodies.ts:34,110,111 | 100 each | SILENT | checked | see Silent 3 |
| One engine render call per page (bodiesHtml) | apps/gateway/src/bodies.ts:~120 | one call | SAYS | likely | returns undefined; page shows the body as text |
| **git.ts** | | | | | |
| Push body | apps/gateway/src/git.ts:391,399 (limits.ts:5) | 100,000,000 bytes | REFUSES | checked | 413 with PUSH_TOO_LARGE text, "push in steps" |
| refs/for refs per push | apps/gateway/src/git.ts:369,666 | 20 | REFUSES | checked | whole push refused, message names count and max |
| Side-band line size (remote: lines) | apps/gateway/src/git.ts:192,351 | 65515 / 995 bytes per line | SILENT | checked | see Silent 4 |
| Provenance session trailers per pack | apps/gateway/src/git.ts:305-308,576 (engine) | 20 | SAYS | likely | `sessions_truncated` and `sessions_ignored` carried through |
| Path-grant outside list | apps/gateway/src/git.ts:~340 | first path + "(and N more)" | SAYS | checked | message gives the count |
| Upload/receive capability lists | apps/gateway/src/git.ts:41,57 | n/a | n/a | checked | not limits |
| **index.ts** | | | | | |
| Request body (strict mode) | apps/gateway/src/index.ts:574 (limits.ts:5) | 100,000,000 bytes | REFUSES | checked | 413 with text; production enforced at the edge |
| API/git rate limit (coreMeter) | apps/gateway/src/index.ts:305-345 | per plan | REFUSES | checked | 403/429 with Retry-After and X-RateLimit headers |
| Page-view rate limit (UI) | apps/gateway/src/index.ts:696-725 | per account | REFUSES | checked | 429 with message and retry_after |
| Anonymous page-view limit | apps/gateway/src/index.ts:660-684 | 60 s window | REFUSES | likely | 429 Retry-After 60 |
| Queue BATCHES (per consumer) | apps/gateway/src/index.ts:495 | ROUTER 4, INDEX 6, NOTIFY 6, HOOKS 5, DELIVERY 4, SEARCH, DEAD 8, WAKE 3, COLLAB 1 | INTERNAL | checked | max_batch_size; the rest of a batch retries (hooks/deliver.ts:70) |
| **limits.ts / budget.ts / ceilings.ts / counted.ts** | | | | | |
| MAX_REQUEST_BODY | apps/gateway/src/limits.ts:5 | 100,000,000 | REFUSES | checked | see git.ts, index.ts, releases/routes.ts |
| MAX_OUTGOING_BODY (engine response, strict) | apps/gateway/src/limits.ts:7, budget.ts:159 | 100 MiB | REFUSES | likely | BodyTooLarge thrown, becomes 5xx; internal fan-out bound |
| Subrequest ceilings (BUDGET 16; CEILINGS Repo 32, Account 32, Registry 32, Tenant 16, Inbox 16, RunnerQueue 16, Engine/Runner/egress 16) | apps/gateway/src/ceilings.ts:8-32, budget.ts:20, counted.ts | see value | INTERNAL | checked | design bounds on fan-out, recorded once |
| **imageproxy.ts** | | | | | |
| Image size | apps/gateway/src/imageproxy.ts:33,222-250 | 5 MiB | REFUSES | checked | placeholder with 413 "too large" |
| Redirect hops | apps/gateway/src/imageproxy.ts:31 | 3 | REFUSES | checked | 502 "too many redirects" |
| Upstream timeout | apps/gateway/src/imageproxy.ts:34 | 10 s | REFUSES | likely | 502 |
| Cache age clamp | apps/gateway/src/imageproxy.ts:36-38,159 | 60 s..86,400 s | n/a | checked | cache hint only |
| **imports.ts** | | | | | |
| Import part number | apps/gateway/src/imports.ts:139 | 1..10000 | REFUSES | checked | 400 "part number must be 1..10000" |
| Import part size | apps/gateway/src/imports.ts:141 (packstore.ts:11 PART) | 64 MiB | REFUSES | checked | 411 says the range |
| **engine-auth.ts / engine-size.ts / packstore.ts / container.ts** | | | | | |
| Egress token length | apps/gateway/src/engine-auth.ts:32,200 | 16,384 | REFUSES | likely | internal token; undefined claims, 401/403 |
| Egress token lifetime | apps/gateway/src/engine-auth.ts:31 | 6 h | n/a | checked | internal |
| Engine class object limits (basic 2M, std-1 12M, std-2 18M, std-3 24M objects) | apps/gateway/src/engine-size.ts:30-100 | by class | REFUSES | checked | push refused in git's terms; next push starts a larger class |
| MAX_STREAM_PACKS | apps/gateway/src/packstore.ts:8,148 | 8 | INTERNAL | checked | past it, full clones go through the engine, slower, nothing lost |
| REPACK_MAX_BYTES (frozen packs over half) | apps/gateway/src/packstore.ts:124 | 4 GiB | INTERNAL | checked | reclaim rewrites frozen packs |
| Engine health wait | apps/gateway/src/container.ts:107 | 300 x 100 ms | n/a | checked | start failure surfaces as 5xx |
| **mirror.ts / treemirror.ts / retention.ts / prewarm.ts / patterns.ts / storagewatch.ts** | | | | | |
| MIRROR_KEYS, MIRROR_BYTES, pages per alarm/flush | apps/gateway/src/mirror.ts:54-57,311,431,467,478 | 500 keys, 512 KiB, 8 pages | INTERNAL | checked | outbox drained by alarm; re-armed while rows remain |
| Tree mirror PAGE_ROWS, BYTES_FROM | apps/gateway/src/treemirror.ts:17,19 | 5,000 rows/page; dirs of 1,000+ cached | INTERNAL | checked | tip rebuild continues by `next` |
| Retention page | apps/gateway/src/retention.ts:105,164 | 2,000 rows/pass | INTERNAL | checked | alarm returns at once while a page fills |
| Retention windows (feed 90 d, ci logs 90 d, deliveries 30 d/500 per hook, threads 152 d, tokens 90 d, outbox 7 d) | apps/gateway/src/retention.ts; repo.ts retainBy sites 713-6747 | per class | SAYS | likely | documented in docs/selfhost/retention.md; answers 410 or null `expired_at` |
| PREWARM_BUDGET / REMEMBERED | apps/gateway/src/prewarm.ts:24,26 | 30 repos/min/isolate; 1000 | n/a | checked | best-effort warm only |
| validPattern length | apps/gateway/src/patterns.ts:12 | 256 chars | REFUSES | likely | callers return 400/422 |
| Pattern regex cache | apps/gateway/src/patterns.ts:33 | 1000 | n/a | checked | cache only |
| storagewatch TOP / SIZE_WARN_BYTES | apps/gateway/src/storagewatch.ts:8,12 | 2 GiB; 5 tables | n/a | checked | log warning only |
| **registry.ts / registry-client.ts** | | | | | |
| MAX_LOGINS per account lookup | apps/gateway/src/registry-client.ts:14,20,48; registry.ts:460 | 1000 | INTERNAL | likely | "callers page above it"; callers pass one page (<=100) |
| MAX_TENANT_LOGINS | apps/gateway/src/registry-client.ts:179 | 500 | INTERNAL | likely | consumer batches are small (NOTIFY_BATCH 6) |
| Directory repo page | apps/gateway/src/registry-client.ts:102 | 1000 (api caps at 500) | PAGES | checked | namePage Link |
| exportAccounts / accountPage | apps/gateway/src/registry-client.ts:162, registry.ts:325 | 500 | PAGES | checked | namePage Link |
| REACH_PAGE (setReach logins) | apps/gateway/src/registry.ts:98,681 | 100 | INTERNAL | checked | tenant sends the rest on later alarms |
| forgetFacts ids | apps/gateway/src/registry.ts:657 | 200 | INTERNAL | checked | Tenant.forgetPrivate pages by 200 |
| Directory D1 split trigger | apps/gateway/src/registry.ts:95 | 5 GiB | n/a | checked | warning log only |
| **repo.ts** | | | | | |
| ADVERTISE_PAGE (ref advertisement) | apps/gateway/src/repo.ts:217,3505 | 2000 refs/page | INTERNAL | checked | stream continues until all refs sent |
| ACCESS_PAGE_MAX (accessPage) | apps/gateway/src/repo.ts:222,1064 | 500 | INTERNAL | checked | tenant resync pages by `after` |
| COMMIT_MAX_EDITS | apps/gateway/src/repo.ts:290,4084 | 100 files | REFUSES | checked | 422 "push larger changes with git" |
| COMMIT_MAX_BYTES | apps/gateway/src/repo.ts:291,4091 | 1 MiB | REFUSES | checked | 413 with bytes and "push with git" |
| COMMIT_TRIES | apps/gateway/src/repo.ts:295,4103 | 4 | REFUSES | checked | 409 "is busy; try again" |
| MAX_PUSH_EVENTS / MAX_PUSH_TAG_EVENTS (quietRefs) | apps/gateway/src/repo.ts:533,535,543,3973 | 20 non-default refs; 3 tags | SILENT | checked | see Silent 1 |
| OWNER_FACTS_MAX | apps/gateway/src/repo.ts:588 | 1000 subjects | n/a | checked | memory cache; evicts oldest, refetched |
| LISTED_GRANTS (repo GET collaborators/teams) | apps/gateway/src/repo.ts:591,975-985 | 500 each | SAYS | checked | `grantsMore`/`teamsMore` (api.ts:525); rest via /api/v3 pages |
| Ancestor chain depth | apps/gateway/src/repo.ts:834 (registry-client.ts depth < 8) | 8 | n/a | checked | same bound at the source; agent creation depth |
| Dirty reviews per index flush | apps/gateway/src/repo.ts:1650 | 50 | INTERNAL | checked | `clear` only for sent ids; rest stay dirty |
| Review description in the index | apps/gateway/src/repo.ts:1661 | 2000 chars + "…" | SAYS | checked | full text on the pull request itself |
| Protected patterns per repo | apps/gateway/src/repo.ts:1267 (pulls/protection.ts:27) | 100 | REFUSES | checked | 422 message |
| stateFor names | apps/gateway/src/repo.ts:3351 | 8 names | n/a | likely | internal resolveRef callers pass 1-2 |
| hookTargets events | apps/gateway/src/repo.ts:6677 | 100 | n/a | checked | hooks queue batch is 5 (HOOK_EVENTS) |
| Session attach: open pulls updated | apps/gateway/src/repo.ts:4509 | 100 | SILENT | likely | see Silent 6 |
| commitRefs commits | apps/gateway/src/repo.ts:6942 | 100 | SAYS | likely | matches MAX_PUSH_COMMITS 100 at pulls/consumer.ts:40; engine log capped to the same |
| Fork links on repo delete | apps/gateway/src/repo.ts:5990-6007 (pulls/forks.ts:51) | 5 each | SAYS | checked | `truncated: true`; deleted fork's PR finds its fork lazily |
| forkPullInfo `have` | apps/gateway/src/repo.ts:6108 | 1000 oids | INTERNAL | checked | negotiation hint only; full fetch if short |
| refsPage / listForks / listReleases (limit, offset) | apps/gateway/src/repo.ts:6149,6173,6516 | caller per_page | PAGES | likely | callers (releases/routes.ts:176, forks/routes.ts:204) fetch per+1 and set Link |
| pushHookRunList | apps/gateway/src/repo.ts:3631 (api/v3-pushhooks.ts:14) | 100 | PAGES | likely | newest 100 runs, documented as newest |
| issueKinds numbers | apps/gateway/src/repo.ts:6199 | 2000 | n/a | checked | release-note autolinks, left unfiled |
| Pack/GC batches | apps/gateway/src/repo.ts:639,2576,2603,3031,3084,6557,6567,6603 | 1000 | INTERNAL | checked | re-armed while rows remain |
| overlap/outgoing pulls per ref | apps/gateway/src/repo.ts:3767 | caller limit | INTERNAL | likely | |
| **tenant.ts** | | | | | |
| TEAM_RESYNC_PAGE, RESYNC_PAGE | apps/gateway/src/tenant.ts:123,125,902-931 | 500 | INTERNAL | checked | job `after` cursor, continues next alarm |
| RECHECK_PAGE, RECHECK_PAGES | apps/gateway/src/tenant.ts:172,173,1181-1250 | 100 pairs, 4 pages/alarm | INTERNAL | checked | job cursor resumes |
| DELIVER_HOMES / DELIVER_ITEMS / DELIVER_BYTES (outbox) | apps/gateway/src/tenant.ts:174-176,1348-1375 | 8 homes, 300 items, 200 KiB | INTERNAL | checked | undelivered items stay in the outbox |
| copy job page | apps/gateway/src/tenant.ts:1275,1320 | 100 rows | INTERNAL | checked | `f<seq>`/`r<kind>` cursor |
| forget() feed delete | apps/gateway/src/tenant.ts:1526 | 2000 rows | INTERNAL | checked | reads hide the rest; retention ends them |
| repoPage / ownerRepoPage | apps/gateway/src/tenant.ts:1603,1637 | min(limit, 1101) | PAGES | checked | api caps limit at 500 and sets Link |
| reposByName | apps/gateway/src/tenant.ts:1661 | 101 names | n/a | checked | caller passes one page of <=100 |
| reviewPage limit | apps/gateway/src/tenant.ts:1771 (api.ts:1875) | 100 | PAGES | checked | `cursor` |
| Feed probe limit/last | apps/gateway/src/tenant.ts:1832 | 1000 | PAGES | checked | cursor |
| agentStats | apps/gateway/src/tenant.ts:1876 | 100 agents | n/a | checked | caller passes one page (api/agents.ts:266) |
| Repo search (limit/offset) | apps/gateway/src/tenant.ts:1978 | s.limit/s.offset, `total` returned | SAYS | likely | total in result |
| principals limit | apps/gateway/src/tenant.ts:2029 | 100 | PAGES | checked | `next` cursor |
| PRINCIPAL_SCAN | apps/gateway/src/tenant.ts:317,2065 | 200 candidates | PAGES | checked | `next` resumes |
| PRINCIPAL_REPOS_LISTED / PRINCIPAL_REPOS | apps/gateway/src/tenant.ts:319,320,2073 | 10 / 100 repos per principal | SAYS | checked | per-principal `more` |
| PRINCIPAL_WORK (grantRids) | apps/gateway/src/tenant.ts:322,2183 | 5000 | SAYS | checked | `cut` folds into `more` |
| FACTS_PAGE | apps/gateway/src/tenant.ts:316 | 200 | INTERNAL | likely | facts page continues by cursor |
| readersOf items / logins per item | apps/gateway/src/tenant.ts:2270,2314 | 100 / 500 | INTERNAL | likely | notify batch is 6 events; notify.ts splits recipients (fixed earlier) |
| readersOf teams (MAX_TEAMS) | apps/gateway/src/tenant.ts:2317 (events/feed.ts:260) | 10 per event | SAYS | likely | notify consumer carries `cut`; covered by the notify fix |
| readersOf team members (TEAM_MEMBERS) | apps/gateway/src/tenant.ts:2341 (events/feed.ts:261) | 50 per page | PAGES | checked | `teamCuts` resume_after |
| people (roles) logins page | apps/gateway/src/tenant.ts:2454 | n | PAGES | likely | cursor |
| roles() logins | apps/gateway/src/tenant.ts:2554 | 64 | SILENT | checked | see Silent 2 |
| seq_early prefix | apps/gateway/src/tenant.ts:2941 | 500 rows | INTERNAL | checked | longer run moves on at next event |
| ageGaps / CHECK_CALLS / GAP_MS | apps/gateway/src/tenant.ts:134,144,3053 | 20 repos, 3 calls, 60 s | INTERNAL | checked | quiet-loss resync |
| noteLost | apps/gateway/src/tenant.ts:3159 | DEAD_BATCH 8 | INTERNAL | checked | queue batch size |
| Feed window | apps/gateway/src/tenant.ts:48,503,681 | 90 days | REFUSES | checked | 410 (see api.ts) |
| **Test/admin only** | | | | | |
| devclock R2 list | apps/gateway/src/devclock.ts:91 | 100 keys | n/a | checked | `truncated` returned; dev only |
| internal.ts R2 routes | apps/gateway/src/internal.ts:131 | 411 needs Content-Length | n/a | checked | engine-only |
| acceptance admin routes | apps/gateway/src/index.ts:137-200 | none | n/a | checked | admin token |

### Silent

1. **Push of more than 20 non-default refs or more than 3 tags: refs update but get no events** (apps/gateway/src/repo.ts:533,543,3973). Loss: a push of 25 branches creates push/create events for 20 and no events for the other 5 (and none for any of the tags past 3), so no webhooks, no workflow runs, no feed or notification entries for them, and the pusher's output does not say so. GitHub: same for more than 3 tags, but its branch limit is 5,000. Done when: the push response (a `remote:` line) names how many refs got no events and why, or the branch threshold is raised toward GitHub's.
2. **Ancestor role caps past 64 logins** (apps/gateway/src/tenant.ts:2554; caller apps/gateway/src/api/v3-repos.ts:335-347). Loss: collaborators page of up to 100 bots, each with up to 8 ancestors, asks for up to 800 logins; logins past 64 come back unset, so those agents show no ancestor limit. GitHub: no analog. Done when: roles() takes the whole ask in chunks, or the response says some limits were not resolved.
3. **Mentions, commit ids and #refs past 20 per text, and logins/shas past 100 per page, render as plain text** (apps/gateway/src/bodies.ts:31,32,34,54-56,110,111). Loss: a comment with 25 `@login` mentions links the first 20 in the HTML; the rest look like ordinary text. Same for commit SHAs and #n. GitHub: links all. Done when: lookups page (more engine/D1 calls in bounded rounds) or the body carries a flag that autolinking stopped.
4. **Remote message lines cut at the side-band packet size** (apps/gateway/src/git.ts:351). Loss: a `remote:` line longer than 995 bytes (side-band) or 65,515 (side-band-64k) is cut mid-text, possibly mid-UTF-8, with no ellipsis; long hook or overlap text loses its tail. GitHub: wraps. Done when: long lines are split across packets or end with an ellipsis.
5. **Default pull request title cut at 200 characters** (apps/gateway/src/api.ts:306,336). Loss: a `refs/for` push without `-o title=` whose commit subject is over 200 characters gets a shortened title with no marker. GitHub: titles up to 256, refused beyond. Done when: the title is cut with an ellipsis, or the push is refused naming `-o title=`.
6. **Session attach updates at most 100 open pull requests** (apps/gateway/src/repo.ts:4509; likely, unlikely to reach). Loss: when more than 100 open pull requests have a head among the attached commits, the session link is added to the first 100 only and the response says all attached. Done when: the query pages, or the response reports how many pulls were not updated.

---

## Limits audit G: engine, runner, wire, commit, githostd

Classes: PAGES, SAYS, REFUSES, INTERNAL, SILENT, n/a. "checked" = traced through the gateway; "likely" = read in the crate only.
Gateway "native" routes (apps/gateway/src/code/routes.ts) spread engine JSON through, so engine flags reach callers there. The GitHub-shaped `/repos/.../` routes (apps/gateway/src/code/v3.ts) rebuild the body and drop engine flags.

### crates/engine/src/code.rs

| Limit | Where | Value | Past it | Checked? | Note |
|---|---|---|---|---|---|
| MAX_FILES (commit and compare files) | crates/engine/src/code.rs:24,421 | 300 | native: SAYS (`filesTruncated`, `totalFiles`). v3 `GET /commits/{sha}` and `/compare`: SILENT | checked | v3.ts:560-575 and 640-665 never read `filesTruncated`/`totalFiles`; no file paging. GitHub caps at 300 too, but pages. |
| `stats` of a commit summed over capped files | crates/engine/src/code.rs:468,576 | 300 files | SILENT | checked | additions/deletions/total cover only the first 300 files; v3 passes `stats` as is. |
| MAX_COMPARE_COMMITS (commits per compare page) | crates/engine/src/code.rs:26,511 | 250 | PAGES | checked | v3 and native both give `page` and a Link header. |
| MAX_COUNT (ahead/behind count in compare) | crates/engine/src/code.rs:28,526 | 100,000 | native: SAYS (`countsCapped`). v3: SILENT | checked | v3 `ahead_by`/`total_commits` become a lower bound with no flag. Extreme size only. |
| COMPARE_TIME / COMPARE_COMMITS (merge-base and count walks) | crates/engine/src/code.rs:30-31,538 | 10 s / 300,000 commits | REFUSES (422 "Timeout: ... advice") | checked | Body passed on by gateway. |
| merge_base caps for PR diff, raw diff, changed paths | crates/engine/src/code.rs:492 | same | REFUSES (422 Timeout) | checked | |
| INLINE (contents file inline size) | crates/engine/src/code.rs:33,617 | 1 MiB | SAYS (`content` absent; v3 gives `encoding:"none"`) | checked | Same as GitHub. |
| MAX_BLOB (blob endpoint) | crates/engine/src/code.rs:36,781 | 100 MiB | REFUSES (413; v3 403 `too_large`) | checked | v3.ts:470. |
| MAX_SCAN (commits walked per history request) | crates/engine/src/code.rs:22,215 | 20,000 | PAGES (`next` cursor) | checked | Both route families emit the cursor (v3 Link header; v3.ts:537 refuses deep `page` with a message). |
| history `limit` clamp | crates/engine/src/code.rs:214 | 1000 | PAGES | checked | |
| MAX_BRANCHES (tips read by `branches`) | crates/engine/src/code.rs:133,151 | 100,000 | SILENT | likely | Tips past the 100,000th vanish; `total` is the capped count. Not reachable in practice. Also tips whose commit can't be read are `continue`d silently (:153). |
| branches per_page clamp | crates/engine/src/code.rs:166 | 100 | PAGES | checked | |
| MAX_BRANCH_COUNT (ahead/behind per branch) | crates/engine/src/code.rs:136,162 | 1,000 | SAYS (`countsCapped`, `aheadCapped`, `behindCapped`) | likely | Native route spreads it; no TS consumer reads it by name. |
| HL_BUDGET (highlight bytes per diff response) | crates/engine/src/code.rs:311,338 | 512 KiB | SILENT (no `hl` tokens for later files; patch text intact) | checked | Cosmetic; no GitHub equivalent. |
| highlight MAX_BYTES (blob highlighted) | crates/engine/src/highlight.rs:16,141 | 128 KiB | SILENT (rendered plain) | likely | Cosmetic. GitHub also stops highlighting big files. |
| highlight MAX_LINE | crates/engine/src/highlight.rs:18,195 | 5,000 bytes per line | SILENT (line plain) | likely | Cosmetic. |
| markdown code-block highlight budget | crates/engine/src/markdown.rs:176 | 128 KiB per render | SILENT (later blocks plain) | likely | Cosmetic. |
| MAX_BLOBS (paths per `blobs` call) | crates/engine/src/code.rs:633,648 | 100 | REFUSES (422 "at most 100 paths") | checked | Caller is gateway only (conversations/routes.ts:412 batches). |
| MAX_BLOB_TEXT / MAX_BLOBS_TEXT | crates/engine/src/code.rs:635-636,662 | 256 KiB per file, 4 MiB per call | SAYS (`text: null` with oid) | likely | Gateway-internal (suggestions). |
| MAX_WORKFLOWS / MAX_WORKFLOW_BYTES / MAX_WORKFLOWS_BYTES | crates/engine/src/code.rs:674-677,700-707 | 100 files, 512 KiB each, 4 MiB total | SAYS (`truncated`); runner turns it into an invalid-run message | checked | crates/runner/src/gateway.rs:196,506; dispatch.rs:108. |
| tree/contents dir `limit` (MAX_TREE) | crates/engine/src/code.rs:603-614; crates/engine/src/api.rs:320 | 100,000 entries | SAYS (`truncated`, `total`; v3 `x-githost-truncated` header and `truncated` in git/trees) | checked | v3.ts:326; matches GitHub. |
| git tree recursive walk | crates/engine/src/code.rs:807 | 100,000 entries | SAYS (`truncated: true`) | checked | Same as GitHub. |
| README_MAX | crates/engine/src/code.rs:823,877 | 512 KiB | native: SAYS (`truncated`). v3 `Accept: html`: SILENT | checked | v3.ts readmeAt drops the flag. GitHub also cuts at 512 KiB and says so. |
| BLAME_TIME / BLAME_COMMITS | crates/engine/src/code.rs:995-996 | 10 s / 50,000 commits | REFUSES (422 Timeout, with cap and advice) | checked | Matches GitHub. |
| MAX_DOCS / MAX_DOC (markdown action) | crates/engine/src/code.rs:1481-1494 | 512 docs, 128 KiB each | SILENT (docs past 512 dropped, long doc cut) | likely | Gateway-internal; PR/issue bodies are capped smaller upstream (bodies.ts), so unreachable unless that cap rises. |
| MAX_SHAS (markdown autolink commits) | crates/engine/src/code.rs:1483,62 | 100 | SILENT (extra SHAs unlinked) | likely | Gateway already slices to 100 (bodies.ts MAX_LOOKUPS). |
| archive ARCHIVE_TTL | crates/engine/src/code.rs:39 | 12 h | INTERNAL (rebuilt with `force`) | likely | |

### crates/engine/src/api.rs

| Limit | Where | Value | Past it | Checked? | Note |
|---|---|---|---|---|---|
| log LOG_TIME / LOG_COMMITS | crates/engine/src/api.rs:137-138 | 10 s / 100,000 commits read | REFUSES (422 Timeout with advice) | checked | |
| log `limit` clamp | crates/engine/src/api.rs:~160 | 1000 | PAGES (`after`) | checked | |
| PATCH_LIMIT (per-file patch) | crates/engine/src/api.rs:322,346-352 | 1 MiB patch, or 4 MiB combined sides | SAYS (`patch: null` with additions/deletions counts) | checked | Same as GitHub omitting `patch`. |
| MAX_TREE | crates/engine/src/api.rs:320 | 100,000 | SAYS (`truncated`) | checked | see code.rs. |
| MAX_DIFF_PAGE (PR diff files per call) | crates/engine/src/api.rs:431,464 | 100 | PAGES (`totalFiles` gives the Link header) | checked | pulls/routes.ts:1438-1455. |
| merge `sessions` taken | crates/engine/src/api.rs:498 | 20 | SILENT | likely | Gateway already limits to 20 (provenance MAX_PULL_SESSIONS); the merge commit shows a truncated trailer elsewhere. |
| REBASE_LIMIT (rebase commits) | crates/engine/src/merge.rs:84,302; crates/engine/src/api.rs:812 | 5,000 | REFUSES (typed error "more than 5000 commits to rebase"; mergeability marks rebase unavailable) | likely | |
| REBASE_LIMIT in trailer collection | crates/engine/src/merge.rs:175 | 5,000 commits read | SAYS (`Agent-Session-Truncated: true` trailer) | likely | |

### crates/engine/src/rawdiff.rs

| Limit | Where | Value | Past it | Checked? | Note |
|---|---|---|---|---|---|
| MAX_FILES (.diff/.patch) | crates/engine/src/rawdiff.rs:15,203 | 300 files | REFUSES (406 `too_large`) | checked | pulls/routes.ts:238 documents it; matches GitHub. |
| MAX_BYTES | crates/engine/src/rawdiff.rs:17,204 | 3 MiB | REFUSES (406) | checked | Same as GitHub. |
| MAX_COMMITS (.patch) | crates/engine/src/rawdiff.rs:19,234 | 250 commits | REFUSES (406) | checked | Same as GitHub. |

### crates/engine/src/search.rs and search_query.rs

| Limit | Where | Value | Past it | Checked? | Note |
|---|---|---|---|---|---|
| MAX_TEXT (blob indexed as text) | crates/engine/src/search.rs:45,642 | 1 MiB | SILENT (path-only: content never matches) | checked | `Built.skipped` counted but not shown. GitHub skips files over 384 KB, also silently. |
| binary sniff (NUL in first 8 KiB) | crates/engine/src/search.rs:47,508 | 8 KiB | SILENT (path-only) | checked | Same as GitHub. |
| MAX_AVG_LINE (minified) | crates/engine/src/search.rs:49,508 | 4,096 bytes/line | SILENT (path-only) | checked | GitHub also skips minified files. |
| MAX_SEGMENTS | crates/engine/src/search.rs:43,747 | 8 per repo | INTERNAL (segments merged) | likely | |
| RUN_PAIRS spill | crates/engine/src/search.rs:56 | 4M pairs | INTERNAL (spill to disk) | likely | |
| MAX_MAPPED (segment cache) | crates/engine/src/search.rs:772 | 256 | INTERNAL | likely | |
| COMMITS_REPOS / COMMITS_OIDS | crates/engine/src/search.rs:903-904 | 5 repos, 100 commits | REFUSES (error) | likely | Gateway asks within it. |
| query repos / per_page / segments | crates/engine/src/search_query.rs:~775-790 | 100 repos, per_page 100, 16 segments | REFUSES (422 text) | checked | |
| DEADLINE | crates/engine/src/search_query.rs:30,727 | 2 s | SAYS (`incomplete_results`) | checked | search/api.ts:123,175 and metaapi.ts:171 pass it on. |
| MAX_LINES (matches per file) | crates/engine/src/search_query.rs:31,648 | 5 lines | SILENT | checked | Result shows at most 5 match lines per file, no count. GitHub also shows a few fragments. |
| MAX_LINE (line text) | crates/engine/src/search_query.rs:35,664 | 1,000 bytes | SILENT (line cut around first match) | likely | Ranges stay valid. |
| MAX_COUNT (scoring) | crates/engine/src/search_query.rs:33,743 | 100 matches | n/a | likely | Ranking only. |
| span scan per file | crates/engine/src/search_query.rs:642 | 1,000 spans | SILENT (later spans not highlighted) | likely | Cosmetic. |
| regex size_limit | crates/engine/src/search_query.rs:291 | 4 MiB | REFUSES (422 invalid query) | likely | |

### crates/engine/src/record.rs and record/issues.rs (board, status, decisions index)

| Limit | Where | Value | Past it | Checked? | Note |
|---|---|---|---|---|---|
| MAX_BRANCHES (summary branches) | crates/engine/src/record.rs:33,280 | 100 | SAYS (`branches_total`; gateway `branches_truncated`) | checked | repo/record.ts:643. |
| MAX_TIPS | crates/engine/src/record.rs:35,102 | 10,000 | SILENT | likely | `branches_total` is the capped count. |
| MAX_COUNT / MARK_COUNT (ahead/behind) | crates/engine/src/record.rs:39-41 | 1,000 / 10,000 | SAYS (`capped`, `ahead_capped`, `behind_capped`) | checked | |
| MAX_PROJECTS, DETECT_*, WALK_*, BRANCH_* budgets | crates/engine/src/record.rs:45-54 | 500 projects; 20k trees / 400k entries (detect); 60k / 1M (walk); 40k / 600k (branch) | SAYS (`projects_truncated`) | checked | repo/record.ts:635. Walk and branch budget exhaustion gives null `last` ("unknown, never guessed"). |
| STATUS_BYTES / PROJECT_STATUS_BYTES / PROJECT_STATUS_TOTAL | crates/engine/src/record.rs:58-59,70,556-570 | 64 KiB / 16 KiB per project / 2 MiB total | SAYS (`truncated`) | checked | record.ts:2858,2956. |
| BLOB_MAX (status, plan, notes blob) | crates/engine/src/record.rs:84,509 | 1 MiB | SILENT (file treated as absent) | likely | A status or plan file over 1 MiB shows as missing, not as too big. |
| LINE_CHARS / STATUS_LINE | crates/engine/src/record.rs:72-74,444,541 | 500 / 200 chars | SILENT (cut) | likely | Display lines (subjects, headings, status line). |
| PROJECT_COMMITS, PROJECT_AUTHORS, NOTE_COMMITS, NOTES, ACTIVITY, ACTIVITY_SCAN, BRANCH_SCAN | crates/engine/src/record.rs:55-68 | 20, 5, 20, 20, 30, 2,000, 2,000 | SILENT | likely | "Recent work" window by design; no flag says more exists. `notes.count` is passed for note paths only. |
| FOR_OWNER / FOR_OWNER_PER_FILE | crates/engine/src/record.rs:81-82,257,721,1001 | 50 total, 20 per file | SILENT | checked | "For you" items past the caps vanish with no flag. |
| issues MAX_FILES | crates/engine/src/record/issues.rs:43,346 | 500 per page or diff | PAGES (`next` cursor); a diff over the bound becomes a rebuild | checked | |
| issues index `truncated` (budgets) | crates/engine/src/record/issues.rs:299-364 | tree budgets | SAYS (`truncated`) | likely | |
| FRONT_BYTES | crates/engine/src/record/issues.rs:45,960 | 16 KiB read for front matter | SILENT | likely | Front matter that ends past 16 KiB is not parsed. |
| FRONT_KEYS | crates/engine/src/record/issues.rs:47,1071 | 50 keys | SILENT (extra keys dropped) | checked | Board fields past the 50th key vanish. |
| VALUE_CHARS | crates/engine/src/record/issues.rs:48,1024,1057,1079,1082 | 500 chars per value, per list item, title | SILENT (cut) | checked | A long `title`, label or assignee value is stored cut. |
| BODY_BYTES | crates/engine/src/record/issues.rs:51,635 | 16 KiB body | SAYS (`body_truncated`; gateway keeps a U+0000 marker) | checked | repo/record.ts:1019,3254. |
| OPTIONS (decision options) | crates/engine/src/record/issues.rs:50,623 | 20 | SILENT | likely | |
| SCHEMA_BYTES | crates/engine/src/record/issues.rs:176,600 | 64 KiB | SAYS (`body_truncated: true`, empty text) | likely | Gateway handling of a cut schema not traced. |
| SETTER_RANGE / SETTER_HISTORY / SETTER_TREES / SETTER_ENTRIES | crates/engine/src/record/issues.rs:54-57 | 500 / 2,000 commits; 20k trees; 400k entries | SAYS (`decided_by`, `added_by`, `changed` null = unknown) | likely | |
| HISTORY_PER_SUBJECT | crates/engine/src/record/issues.rs:61,880 | 50 entries per subject per pass | INTERNAL (gateway keeps last 50 across passes) | likely | Older history dropped by design. |
| NOTE_PATHS | crates/engine/src/record/issues.rs:968,567 | 5 paths | SAYS (`count`, `truncated`) | likely | |

### crates/engine/src/owners.rs, pathgrant.rs, pushhooks.rs, overlap.rs, protect.rs, cut.rs, mirror.rs, session.rs, main.rs

| Limit | Where | Value | Past it | Checked? | Note |
|---|---|---|---|---|---|
| CODEOWNERS file size (MAX_FILE) | crates/engine/src/owners.rs:22,239 | 3 MiB | SILENT | checked | Engine answers `error: "CODEOWNERS is over 3 MB: ignored"` with no sets; gateway (pulls/owners.ts) never reads `error`, so no owner review is required and nothing says why. GitHub also ignores it but shows an error in the UI. |
| MAX_SETS / MAX_PATHS / MAX_STEPS | crates/engine/src/owners.rs:24-30,299 | 50 sets, 100,000 paths, 10M glob steps | SAYS (`truncated`; gate says "too many code-owner sets") | checked | pulls/gate.ts:293. |
| SAMPLE (unowned sample) | crates/engine/src/owners.rs:159 | 3 | n/a | likely | Sample by design; `unowned` gives the count. |
| path grants: BUDGET / COMMITS / REFS / CANDIDATES | crates/engine/src/pathgrant.rs:22-28 | 20,000 trees, 20,000 commits, 21 refs, 1,000 candidates | REFUSES (`unknown`, gateway refuses saying so) | checked | git.ts:327-345, fail closed. |
| path grant REPORT | crates/engine/src/pathgrant.rs:30,164 | 5 paths | SAYS (`count`; refusal says "and N more") | checked | git.ts:340. |
| path grant SCOPES / ENTRIES | crates/engine/src/pathgrant.rs:32-33,48 | 16 scopes, 64 entries | REFUSES (message) | likely | |
| push hooks PATHS / SIDE / TOTAL / BUDGET / REFS | crates/engine/src/pushhooks.rs:27-35 | 1,000 changes; 64 KiB per side; 1 MiB per push; 20,000 trees; 21 refs | SAYS (`omitted`, `cut`; gateway refuses rather than pass what it could not see) | likely | Module doc says "never cut silently". |
| MATCHERS / GLOBS | crates/engine/src/pushhooks.rs:37-38,66 | 64 matchers, 32 globs each | REFUSES (message) | likely | |
| GLOB_STEPS | crates/engine/src/pushhooks.rs:40 | 2M | SAYS (cut) | likely | |
| REGISTER_MAX | crates/engine/src/pushhooks.rs:42,515 | 128 KiB | SAYS (`error`: "register.ts is over 128 KiB") | likely | |
| overlap PATHS | crates/engine/src/overlap.rs:17,218 | 200 paths per tip | SAYS (`truncated`; X-GitHost-Truncated on overlaps list) | checked | overlap/store.ts:253. |
| overlap reverted (`back`) paths | crates/engine/src/overlap.rs:~213 | 200 | SILENT | likely | Reverted-path list stops at 200 with no flag. |
| overlap TIPS / BUDGET | crates/engine/src/overlap.rs:20-22 | 21 tips, 20,000 trees | SILENT (path list `null` = unknown; no overlap or watch notice for that ref) | likely | Fail open: no warning is raised for refs past the 21st or past budget. |
| protect ANCESTRY_CAP / MERGES_CAP / BUDGET | crates/engine/src/protect.rs:13-19 | 200,000 / 10,000 / 1,000,000 commits | REFUSES on protected refs ("couldn't verify linear history within N commits") | checked | pulls/push.ts:18-36, fail closed. |
| protect MAX_REFS | crates/engine/src/protect.rs:17; crates/engine/src/main.rs:343 | 1,000 updates checked | REFUSES for a protected ref ("too many updates in one push to check") | checked | pulls/push.ts:26. |
| MAX_REF_UPDATES / MAX_COMMANDS | crates/engine/src/main.rs:866-871 | 5,000 updates; 1 MiB command list | REFUSES (message via git ng line, "push fewer refs at a time") | checked | |
| WORKFLOW_TIPS | crates/engine/src/main.rs:1075,1307 | 64 tips | INTERNAL (`workflows` unknown, dispatch as before) | likely | |
| PushTooLarge (object count vs engine start-up) | crates/engine/src/main.rs:898 | engine-sized | REFUSES (message, push again) | likely | |
| repack cap R_max | crates/engine/src/main.rs:1978-2004 | 4 GiB (env override) | REFUSES (error; repack skipped) | likely | Background; not tenant-visible. |
| PART / UPLOAD_PART | crates/engine/src/main.rs:591,597 | 64 MiB, 16 MiB | INTERNAL (chunked) | likely | |
| STAGING_MAX_AGE | crates/engine/src/main.rs:510 | 1 h | INTERNAL (sweep) | likely | |
| cut MAX_COMMITS / MAX_TREES / MAX_BOTTOM | crates/engine/src/cut.rs:22-27 | 10,000 / 10,000 / 32 | INTERNAL (pack not a "cut"; fetch falls back to engine) | likely | |
| mirror MAX_DIRS | crates/engine/src/mirror.rs:22,60 | 64 | REFUSES (422) | likely | Gateway-internal. |
| mirror MAX_ROWS | crates/engine/src/mirror.rs:23,81 | 20,000 rows | PAGES (`next`) | likely | Gateway-internal. |
| session MAX_URL / MAX_PER_COMMIT | crates/engine/src/session.rs:9-11 | 2,048 chars; 8 per commit | SAYS (`sessions_ignored` shown as a `remote:` push note) | checked | git.ts:852-860. |
| session MAX_DISTINCT | crates/engine/src/session.rs:13,219 | 20 per push | SAYS (`sessions_truncated`; pull shows `sessions_truncated`) | checked | git.ts:576; events/feed.ts:128. |
| tags oids | crates/engine/src/tags.rs:13 | 100 | REFUSES (error) | likely | Gateway batches. |
| repo name length | crates/engine/src/main.rs:451 | 100 chars | REFUSES (400 "invalid repo") | likely | Gateway validates first. |
| review.rs binary sniff | crates/engine/src/review.rs:73 | 8,000 bytes | n/a | likely | Binary detection only. |
| other: filter blob:limit | crates/engine/src/filter.rs:93 | client-set | n/a | likely | Git partial-clone filter, caller's own parameter. |

### crates/wire, crates/commit

| Limit | Where | Value | Past it | Checked? | Note |
|---|---|---|---|---|---|
| pkt-line length | crates/wire/src/lib.rs:72 | 65,520 | REFUSES (protocol error "too long") | likely | Git protocol maximum. |
| SIDEBAND_MAX / SIDEBAND_64K_MAX | crates/wire/src/lib.rs:11-12 | 995 / 65,515 | INTERNAL (split into packets) | likely | |
| ref name length | crates/wire/src/lib.rs:90 | < 1,024 bytes | REFUSES (ref rejected as invalid) | likely | |
| commit path length | crates/commit/src/commit.rs:121 | 4,096 bytes | REFUSES (error naming the path) | likely | Server-side commit API; message passed by gateway. |

### crates/runner, crates/githostd

| Limit | Where | Value | Past it | Checked? | Note |
|---|---|---|---|---|---|
| MAX_TIMEOUT_MINUTES (job and step) | crates/runner/src/job.rs:230,234 | 360 min | SILENT (clamped; `timeout-minutes: 1000` runs 360) | checked | Matches GitHub's 6 h ceiling, but GitHub documents it; here no warning in the log. |
| job without timeout | crates/runner/src/job.rs:458-463 | 360 min | SAYS (log line "exceeded its maximum execution time of N minutes") | checked | job.rs:523. |
| MAX_ANNOTATIONS | crates/runner/src/job.rs:139,1026 | 1,000 per job | SAYS (counted `ann_dropped` at gateway) | likely | ci/annotations.ts:8,169; display of the count not traced. |
| ANNOTATION_MESSAGE_MAX | crates/runner/src/job.rs:143,1051 | 4,096 bytes | SILENT (cut; GitHub allows 64 KB) | checked | |
| annotation title | crates/runner/src/job.rs:1056 | 255 chars | SILENT (cut) | checked | Same as GitHub. |
| SUMMARY_STEP_MAX / SUMMARY_MAX | crates/runner/src/job.rs:166-168,1076 | 1 MiB | SAYS (appended "truncated at 1 MiB" line) | checked | |
| log PART_MAX / WHOLE_MAX | crates/runner/src/log.rs:11-13,155 | 1 MiB part; 64 MiB whole | PART: INTERNAL; WHOLE: SAYS (warning line in log) | checked | |
| artifact MAX_ARTIFACT_BYTES | crates/runner/src/artifact.rs:18,201,285 | ~4 GiB | REFUSES (step error "the artifact is over N MiB; split it") | checked | |
| artifact MAX_FILES | crates/runner/src/artifact.rs:19,165,185 | 65,000 | REFUSES (step error) | checked | |
| hashFiles MAX_FILES | crates/runner/src/workflow/hashfiles.rs:21,142 | 100,000 | REFUSES (step error) | checked | |
| matrix MAX_COMBINATIONS | crates/runner/src/workflow/matrix.rs:7,46,75 | 256 jobs | REFUSES (invalid-run message with count) | checked | GitHub allows 256 too. |
| workflows per commit | crates/runner/src/gateway.rs:196,506 | see code.rs | REFUSES (invalid-run message) | checked | |
| process rlimits (CPU, file size, open files, AS, NPROC) | crates/runner/src/exec.rs:280-295,340-349 | 6 h CPU; 8 GiB file; 4,096 fds; AS and NPROC unset | SAYS (process killed; signal shows in step log) | likely | Job-level behavior of the OS limits, not a gateway response. |
| dispatch body | crates/runner/src/main.rs:183 | 1 MiB | SILENT (read cut off, then JSON parse fails: 400 "invalid dispatch") | likely | Caller is the gateway only. |
| commit subject | crates/runner/src/dispatch.rs:478 | 256 chars | SILENT (cut) | likely | Display subject for runs. |
| JOB_UIDS | crates/runner/src/exec.rs:50 | 10,000 uids | n/a | likely | Runner-host allocation. |
| gateway HTTP timeout (runner to gateway) | crates/runner/src/gateway.rs:350 | 120 s | n/a | likely | Retried. |
| ended worktree file_bytes / total_bytes / files | crates/githostd/src/ended.rs:43-45,660-664,744-760 | 50 MiB per file; 512 MiB; 200,000 files | SAYS (note lists counts left out) | likely | Agent-side snapshot, not an HTTP path. |
| githostd harness and API timeouts | crates/githostd/src/harness.rs:165,226,259,276; crates/githostd/src/api.rs:106; crates/githostd/src/runner.rs:123 | 60-600 s | n/a | likely | Local daemon. |
| runner.rs transcript chunk | crates/githostd/src/runner.rs:1013 | 4 MiB | INTERNAL (next chunk) | likely | |
| sweep / helper / config bounds (command 200 chars, socket path 100, helper line 4096, min_free_bytes 5 GiB, reclaim grace 24 h) | crates/githostd/src/sweep.rs:73; helper.rs:45,98; config.rs:59-60 | various | n/a | likely | Local daemon housekeeping. |

### Silent

1. v3 commit and compare `files` past 300 (crates/engine/src/code.rs:421,451,576; gateway apps/gateway/src/code/v3.ts:560-575,640-665). Loss: a commit or compare with 1,000 changed files returns 300 with no flag, no `Link`, and no way to page; `stats` for a commit counts only those 300. GitHub: same 300 cap on the first page but it pages up to 3,000 and its stats are whole. Done-when: v3 commit and compare either page the files (`?page` with a Link header) or return `stats` over all files and a visible truncation signal (an `x-githost-truncated` header like git/trees).
2. v3 compare `total_commits`/`ahead_by` past 100,000 (crates/engine/src/code.rs:28,526; v3.ts:649-654). Loss: counts become lower bounds silently (native route sends `countsCapped`). GitHub has no cap. Done-when: v3 sends `x-githost-truncated` (or equivalent) when `countsCapped` is true.
3. v3 README html past 512 KiB (crates/engine/src/code.rs:823,877; v3.ts:380-395). Loss: rendered README is cut with no note. GitHub says so in the page. Done-when: the v3 html path appends a visible "README truncated" note or header when `truncated` is true.
4. CODEOWNERS over 3 MiB (crates/engine/src/owners.rs:239; apps/gateway/src/pulls/owners.ts). Loss: the whole file is ignored, the `error` field is not read, and a repo that requires code-owner review lets pull requests merge with no owner approval and no message. GitHub ignores it too but shows an error. Done-when: the gateway reads `error` and the merge gate refuses (or the pull shows) "CODEOWNERS is over 3 MB: ignored".
5. Search indexing skips (crates/engine/src/search.rs:45,508,642). Loss: files over 1 MiB, binary, or minified are findable by path only; a content query never matches them and `Built.skipped` is not shown. GitHub skips >384 KB files the same way, undocumented in results. Done-when: the search response or docs state the cutoffs, or `incomplete_results` is not needed but a per-repo `skipped` count is available.
6. Search match lines per file (crates/engine/src/search_query.rs:31,648). Loss: only 5 matching lines per file are returned, with no count of the rest. GitHub also shows only a few fragments. Done-when: each item carries a `matches_total` (or `more: true`).
7. Board index front matter (crates/engine/src/record/issues.rs:45,47,48,50,1071). Loss: an issue/decision file's front matter past 16 KiB, keys past the 50th, values or list items over 500 chars, and decision options past 20 are dropped or cut with no flag, so a board shows partial labels/assignees/titles. GitHub: n/a (githost's own format). Done-when: a `front_truncated` flag per file reaches the board API or a push-time warning names the file.
8. Record view windows (crates/engine/src/record.rs:55-68,257,721,1001,84,509,72-74). Loss: activity (30), per-project commits (20), notes (20), "for you" items (50 / 20 per file) are windows with no "more" flag; a status/plan/notes blob over 1 MiB is shown as missing; display lines are cut at 500/200 chars. Done-when: each list carries a `total` or `more` flag, and an over-size blob is reported as "too large", not absent.
9. Overlap reverted paths and unknown tips (crates/engine/src/overlap.rs:20,213). Loss: reverted-path list stops at 200 with no flag; refs past the 21st per push, or past the tree budget, get no overlap or watch notice and nothing says the check was skipped. Done-when: the push's remote note says "overlap not checked for N refs" and `reverted` carries a `truncated` flag.
10. Runner annotation message and title (crates/runner/src/job.rs:143,1051,1056). Loss: a `::error` message over 4,096 bytes is cut with no marker (GitHub allows 64 KB); title cut at 255 (same as GitHub). Done-when: the cut message ends with a visible "[truncated]" marker, or the limit is raised to GitHub's.
11. Runner `timeout-minutes` clamp (crates/runner/src/job.rs:230,234). Loss: a value over 360 runs as 360 with no log line. GitHub: same ceiling. Done-when: the job log prints a warning when the value was clamped.
12. Markdown action caps (crates/engine/src/code.rs:62,1481-1497). Loss: past 512 docs, 128 KiB per doc, or 100 commit prefixes, text is dropped or cut. Gateway callers stay under it today (bodies.ts), so it is latent. Done-when: the action returns `truncated` or refuses with 422 past the caps.
13. Highlight cutoffs (crates/engine/src/code.rs:311; crates/engine/src/highlight.rs:16,18; crates/engine/src/markdown.rs:176). Loss: files over 128 KiB, lines over 5,000 bytes, and diff highlights past the 512 KiB budget render plain. Cosmetic; GitHub does the same for big files. Done-when: not needed, or `hl` carries a `skipped` flag.
14. Branch listing tips (crates/engine/src/code.rs:133,151,153; crates/engine/src/record.rs:35,102). Loss: branches past 100,000 (list) or 10,000 (record) are dropped, and unreadable tips are skipped, with `total` showing the reduced count. Latent. Done-when: `total` counts all refs given, with a `capped` flag.

---

## Limits audit H: apps/web/src

Classes: PAGES, SAYS, REFUSES, SILENT, n/a. "checked" = read the fetch and the render; "likely" = read the caller, not the gateway.
All paths are under `apps/web/src/` (shown in full, repo-relative).

### Table

### apps/web/src/islands

| Limit | Where | Value | Past it | Checked? | Note |
|---|---|---|---|---|---|
| Live feed keeps newest N rows | apps/web/src/islands/ActivityFeed.tsx:436,517 | MAX=200 | SILENT | checked | Live feed drops the oldest rows off the bottom once 200 are held; no "older" link anywhere. |
| Poll page size | apps/web/src/islands/ActivityFeed.tsx:480 | limit=100 | n/a | likely | Cursor advances each poll, so a burst over 100 is picked up on the next poll. |
| Device name input | apps/web/src/islands/ThisDevice.tsx:193 | maxLength 60 | REFUSES | checked | Browser stops typing at 60. |

### apps/web/src/components

| Limit | Where | Value | Past it | Checked? | Note |
|---|---|---|---|---|---|
| Search result pages | apps/web/src/components/SearchView.astro:69 | 1000 results, 50 pages | SAYS | likely | Heading shows full total and "page n of 50"; results past 1000 unreachable (GitHub does the same). |
| "Not indexed yet" repo names | apps/web/src/components/SearchView.astro:123 | 3 names | SAYS | checked | "and N more aren't indexed yet". |
| Merge box overlapping work | apps/web/src/components/collab/MergeBox.astro:84,242 | 3 pull requests | SAYS | checked | "and N more". |
| Overlap paths per pull request | apps/web/src/components/collab/MergeBox.astro:236 | 3 paths | SAYS | checked | "+N". |
| Requested reviewer avatars on a row | apps/web/src/components/collab/PullRow.astro:62 | 3 avatars | SAYS | checked | Tooltip and screen-reader text list all reviewers. |
| New label name input | apps/web/src/components/collab/Sidebar.astro:76 | maxlength 50 | REFUSES | checked | Native input cap. |
| Code home: open pulls in sidebar | apps/web/src/components/CodeHome.astro:47-49 | 5 | SAYS | checked | "moreReviews" link to the pulls list. |
| Code home: recent activity | apps/web/src/components/CodeHome.astro:91 | 5 | SAYS | checked | "Ref log" link in the section head. |
| Code home README | apps/web/src/components/CodeHome.astro:71 | engine's README cap | SAYS | checked | "longer than the part shown" with link to the file. |
| Rendered Markdown preview | apps/web/src/components/Document.astro:44 | engine's preview cap | SAYS | checked | Link to the plain file. |
| Board columns, compact | apps/web/src/components/record/BoardColumns.astro:41,66 | 3 cards per column | SAYS | checked | "and N more"; board page has the rest. |
| Record home: recent notes | apps/web/src/components/record/RecordHome.astro:65 | 6 notes | SILENT | checked | Notes 7+ not shown, no count or link. |
| Record home: projects (root side column) | apps/web/src/components/record/RecordHome.astro:259 | 8 | SAYS | checked | "All projects" link. |
| Record home: sub-projects | apps/web/src/components/record/RecordHome.astro:203,206-210 | 8 then fold | SAYS | checked | "N more projects" details. |
| Record projects not returned by API | apps/web/src/components/record/RecordHome.astro:72,211 | API cap (projects_total) | SAYS | checked | "and N more not listed here". |
| Record home: latest changes | apps/web/src/components/record/RecordHome.astro:89,223-225 | 10 | SAYS | likely | Section is titled latest; no link to older. Minor. |
| Changes per project group | apps/web/src/components/record/Changes.astro:43-46 | PER_PROJECT | SAYS | checked | "N more in <project>" details. |
| For you list | apps/web/src/components/record/ForYou.astro:32-33 | 5 then fold | SAYS | checked | Rest in a "more" details. |
| Issue file comment cut | apps/web/src/components/record/IssueFile.astro:147,151 | 16 KiB per comment | SAYS | checked | "Read the whole comment" link; edit hidden for cut comments. |
| Issue file children | apps/web/src/components/record/IssueFile.astro:138 | children.more | SAYS | checked | "N more below these, on the board". |
| Binary or huge file diff (commit, compare) | apps/web/src/components/Diff.astro:58-59 | patch null | SAYS | checked | "Binary file, not shown" / "Diff too large to show." |
| Binary or huge file diff (pull request) | apps/web/src/components/collab/FileDiff.astro:66 | patch missing | SAYS | checked | "Binary file, or a diff too large to show." |
| Agent login / name inputs | apps/web/src/components/AgentsPanel.astro:52,57 | maxlength 39 / 255 | REFUSES | checked | Native input cap. |
| Pagination component | apps/web/src/components/Pagination.astro:23 | n/a | PAGES | checked | Used by list pages below. |

### apps/web/src/lib

| Limit | Where | Value | Past it | Checked? | Note |
|---|---|---|---|---|---|
| Labels list | apps/web/src/lib/collab.ts:621 | per_page=100, page 1 only | SILENT | checked | Used by issues/index (filter menu, label colors) and issues/new (checkboxes); Link ignored. |
| Milestones list | apps/web/src/lib/collab.ts:623 | per_page=100, page 1 only | SILENT | checked | Same two pages. |
| Assignees list | apps/web/src/lib/collab.ts:625 | per_page=100, page 1 only | SILENT | checked | Same two pages (assignee filter, new-issue assignee list, author mark kinds). |
| Sidebar menus bundle (`triageLists`) | apps/web/src/lib/collab.ts:551-560 | gateway first page (100) | SILENT | likely | Labels/milestones/assignees menus on issue and pull pages; no next signal read. |
| Issue conversation bundle: comments | apps/web/src/lib/collab.ts:535-548 | 100 comments (page 1; `issuePage(name,n)` never passes `page`) | SILENT | checked | Pages issues/[n].astro:42 and pull/[n]/index.astro:55 never read `comments.next`. |
| Issue conversation bundle: events | apps/web/src/lib/collab.ts:547 | 100 events | SILENT | checked | Timeline events (labels, merges, references) past 100 dropped. |
| Pull bundle: reviews | apps/web/src/lib/collab.ts:657 | 100 reviews | SILENT | checked | `many()` yields `next` but page ignores it. |
| Pull bundle: review (line) comments | apps/web/src/lib/collab.ts:658 | 100 comments | SILENT | checked | Inline threads past 100 vanish from Conversation and Files. |
| Pull commits | apps/web/src/lib/collab.ts:674 | per_page=100, page 1 | SILENT | checked | pull/[n]/commits.astro:20 knows `next` only to hide the count; no link. |
| Pull files | apps/web/src/lib/collab.ts:680 | 100 per page | PAGES | checked | pull/[n]/files.astro:67 Pagination. |
| `issueComments`, `issueEvents`, `pullReviews`, `reviewComments` helpers | apps/web/src/lib/collab.ts:595,602,682,747 | per_page=100 | n/a | checked | No page calls them (bundles are used). |
| Workflows list | apps/web/src/lib/api.ts:1081 | per_page=100 | SILENT | checked | Left-hand workflow list on Actions; workflows past 100 can't be picked. |
| Jobs of a run | apps/web/src/lib/api.ts:1115 | per_page=100 | SILENT | likely | Run page stage graph; total_count unused. |
| Check runs on a commit | apps/web/src/lib/api.ts:1162 | per_page=100 | SILENT | checked | Commit page, pull merge box, ChecksSummary; `total_count` and Link unused. |
| Combined statuses on a commit | apps/web/src/lib/api.ts:1184 | per_page=100 | SILENT | checked | Same consumers. |
| Check annotations | apps/web/src/lib/api.ts:1171 | first 100 | SAYS | checked | files.astro:60 "N more annotations not shown here". |
| Commit rollup states | apps/web/src/lib/api.ts:1179 | 100 shas | n/a | checked | Commits page is 50 per page. |
| Decisions held by viewer (`decisionsForMe`) | apps/web/src/lib/api.ts:1305 | per_page=100 | SILENT | likely | Only marks the tab; count past 100 undercounted. Minor. |
| Decisions asked on home | apps/web/src/pages/index.astro:67 (api.ts:1292) | 10 | SAYS | checked | index.astro:259 "Showing the N ... of total". |
| Viewer's watches everywhere | apps/web/src/lib/api.ts:1445 | per_page=100, page 1 (`myWatches()` default) | SILENT | checked | Settings > Watching and Notifications "This device" read only the first 100. |
| Account notices | apps/web/src/lib/api.ts:1388 | per_page=20 | SILENT | likely | Notices on first notifications page. |
| Repo people list | apps/web/src/lib/api.ts:1693 | 100 per page, `after` cursor | PAGES | checked | people.astro:45 Next link. |
| File history | apps/web/src/lib/api.ts:1676 | cursor | PAGES | checked | commits.astro Pagination. |
| Owned agents list | apps/web/src/lib/agents.ts:61 | per_page=100 | SILENT | checked | Doc comment: "the API pages by after"; pages/agents/index.astro and orgs agents page never page. |
| Org members | apps/web/src/lib/orgs.ts:88-89 | per_page=100 | SILENT | checked | People page and settings; also owners lookup (members past 100 mislabeled "member"). |
| Org teams | apps/web/src/lib/orgs.ts:119 | per_page=100 | SILENT | checked | Teams page, org settings, repo access "add team" list. |
| Team members | apps/web/src/lib/orgs.ts:193 | per_page=100 | SILENT | checked | Org settings team panel. |
| Account/org repositories | apps/web/src/lib/users.ts:125 | per_page=100&sort=pushed | SILENT | checked | pages/[org].astro Repositories list. |
| Repo collaborators (settings) | apps/web/src/lib/access.ts:108 | per_page=100 | SILENT | checked | access.astro:146 prints "N with direct access" from the first page only. |
| Repo teams (settings) | apps/web/src/lib/access.ts:180 | per_page=100 | SILENT | likely | access.astro teams list. |
| Job names for required-check suggestions | apps/web/src/lib/protection.ts:101 | per_page=100 | SILENT | likely | Branch protection suggestions; a typed name still works. Minor. |
| Token list | apps/web/src/lib/tokens.ts:89 | server cap (x-githost-truncated) | SAYS | checked | settings/tokens.astro:191 says older ended tokens aren't shown. |
| Code home log and open pulls | apps/web/src/lib/code-home.ts:50-51 | log 30; pulls 100 | SILENT | likely | Only feed "Compare & pull request" suggestions and the open-PR sidebar; PR count in tab is dropped when `next` set (CodeHome.astro:55). With over 100 open pulls a branch that has a PR may still be suggested. Minor. |
| Compare & PR suggestions | apps/web/src/lib/propose.ts:85 | SHOWN | SAYS | checked | `more` count rendered. |
| Feed text clip | apps/web/src/lib/feed.ts:25, apps/web/src/lib/feedrows.ts:127 | 240 chars / max | SAYS | checked | Ellipsis. |
| Docs search words / sections per page | apps/web/src/lib/docs/search.ts:85,176 | 8 words, 3 per page | SAYS | likely | Docs page says "Showing the best N. Add a word to narrow it down." (docs/search.astro:39). |
| Sign-in name | apps/web/src/lib/signin.ts:42 | 254 chars | n/a | likely | Redirect/next sanitizing, not content. |

### apps/web/src/pages

| Limit | Where | Value | Past it | Checked? | Note |
|---|---|---|---|---|---|
| Home: pending reviews | apps/web/src/pages/index.astro:27,282 | CAP=30 | SAYS | checked | "Showing the 30 least recently updated. See all pull requests." |
| Home: agent activity | apps/web/src/pages/index.astro:69,81 | last 500 events; 200 when no read marker | SILENT | checked | "N agents active since your last visit" counts only the newest 500 (200 with no marker); no hint it is partial. |
| Pull requests (all repos) | apps/web/src/pages/pulls.astro:22,64 | limit 50, cursor | PAGES | checked | Older/Newest. |
| Repositories list | apps/web/src/pages/repos.astro:19 | `api.repos()` unpaged | n/a | likely | Gateway returns all the viewer can see; not read. |
| Repositories: latest events strip | apps/web/src/pages/repos.astro:20,23 | 8 | SAYS | checked | Labeled "Latest events"; no link to older. |
| Activity page | apps/web/src/pages/activity.astro:14 | newest 50 | SILENT | checked | No older link; live additions cap at 200 (above). Side panel counts only those 50. |
| Agent profile: activity | apps/web/src/pages/agents/[name].astro:59,130,187 | newest 50 (10 on overview) | SILENT | checked | Stats are labeled "latest N events"; the feed has no older link. |
| Agents list: last act and owner | apps/web/src/pages/agents/index.astro:27,32,98 | last 200 events | SILENT | likely | An agent with no event in the newest 200 shows no "last" line or "for <org>". Minor. |
| Repo Search (all) | apps/web/src/pages/search/index.astro:20,30,37,52 | 20 per page, page cap 50, MAX_REPOS 5 | SAYS | likely | Recent-repos shortcuts (5) are shortcuts only; result pages same as SearchView. |
| Repo search (scoped) | apps/web/src/pages/[owner]/[repo]/search.astro:25,29 | 20 per page, page cap 50 | SAYS | likely | See SearchView. |
| Docs search query | apps/web/src/pages/docs/search.astro:16, search.json.ts:10 | 200 chars | n/a | checked | Query silently clipped; no real use. |
| Issues list | apps/web/src/pages/[owner]/[repo]/issues/index.astro:34,135 | 50 per page | PAGES | checked | Older/Newer; counts from `list.counts`. |
| Issues: title inputs | apps/web/src/pages/[owner]/[repo]/issues/new.astro:53, issues/[n].astro:95 | maxlength 1024 | REFUSES | checked | Native cap. Same on pull title (pull/[n]/index.astro:133) and compare (compare.astro:155). |
| Issue/PR row assignee avatars | apps/web/src/pages/[owner]/[repo]/issues/index.astro:128 | 3 avatars | SAYS | checked | Tooltip lists all. |
| Pull requests list | apps/web/src/pages/[owner]/[repo]/pulls/index.astro:31,99 | 25 per page | PAGES | checked | Link-driven prev/next; counts from per_page=1 `last`. |
| Pull requests: open pulls for suggestions | apps/web/src/pages/[owner]/[repo]/pulls/index.astro:37 | per_page=100 | SILENT | likely | Same minor case as code-home. |
| Pull files | apps/web/src/pages/[owner]/[repo]/pull/[n]/files.astro:35,67 | 100 per page | PAGES | checked | |
| Pull provenance list | apps/web/src/pages/[owner]/[repo]/pull/[n]/index.astro:197 | first 20 | SAYS | checked | "The first 20 are shown." |
| Compare: commits | apps/web/src/pages/[owner]/[repo]/compare.astro:184 | engine cap | SAYS | checked | "the first N of M". |
| Compare: files | apps/web/src/pages/[owner]/[repo]/compare.astro:190 | engine cap | SAYS | checked | "the first N of M files". |
| Commit page files | apps/web/src/pages/[owner]/[repo]/commit/[oid].astro:60 | engine's per-commit file list | n/a | likely | CommitDetail has no truncated flag; engine side not read. |
| Commits list | apps/web/src/pages/[owner]/[repo]/commits.astro:22,60 | 50 per page | PAGES | checked | Cursor/after; too-deep walk says so (line 54). |
| Ref log | apps/web/src/pages/[owner]/[repo]/log.astro:12,19 | PAGE | PAGES | checked | |
| Branches | apps/web/src/pages/[owner]/[repo]/branches.astro:27,85 | server page | PAGES | checked | |
| Tags | apps/web/src/pages/[owner]/[repo]/tags.astro:20,46 | server page | PAGES | checked | |
| Releases | apps/web/src/pages/[owner]/[repo]/releases/index.astro:19,58 | 10 per page | PAGES | checked | |
| Folder listing | apps/web/src/pages/[owner]/[repo]/tree.astro:23,57,73-81 | 1000 entries | SAYS | checked | "The other N aren't listed here"; links to tree API. |
| File view | apps/web/src/pages/[owner]/[repo]/blob.astro:82 | engine size cap | SAYS | checked | "File too large to show here. Use the raw link." |
| Blame | apps/web/src/pages/[owner]/[repo]/blame.astro:28-36,84 | engine walk caps; size | SAYS | checked | Flash with ways on; "File too large to show here." |
| Branch pickers (commits, blame, tree) | apps/web/src/pages/[owner]/[repo]/commits.astro:57, blame.astro:78 | all refs from `api.refs` | n/a | likely | Not paged in the UI; gateway refs cap not read. |
| Settings: default branch suggestions | apps/web/src/pages/[owner]/[repo]/settings/index.astro:76 | 100 branches | SILENT | checked | Datalist offers the first 100 branches; typing any name still works. Minor. |
| Repo description / name / about inputs | apps/web/src/pages/[owner]/[repo]/settings/index.astro:105; apps/web/src/pages/new.astro:65,71 | 350 / 100 | REFUSES | checked | Native caps. |
| Decisions "Hand to" list | apps/web/src/pages/[owner]/[repo]/decisions/[...path].astro:132 | per_page=100 | SILENT | checked | Writers past the first 100 people not offered. Minor. |
| Decision body | apps/web/src/pages/[owner]/[repo]/decisions/[...path].astro:257 | engine cap | SAYS | checked | Link to whole file. |
| Decision answer input | apps/web/src/pages/[owner]/[repo]/decisions/[...path].astro:214 | maxlength 200 | REFUSES | checked | Native cap. |
| People page | apps/web/src/pages/[owner]/[repo]/people.astro:45 | page by login | PAGES | checked | Also says when trimmed. |
| Actions runs | apps/web/src/pages/[owner]/[repo]/actions/index.astro:26,35,126 | 25 per page, page cap 40 | SILENT | checked | Beyond run 1000 (page 40) Older vanishes with no note; filters narrow it. GitHub's UI reaches all. |
| Actions workflows list | apps/web/src/pages/[owner]/[repo]/actions/index.astro:39 | see api.ts:1081 | SILENT | checked | Counted above. |
| Run page jobs | apps/web/src/pages/[owner]/[repo]/actions/runs/[id].astro:59 | see api.ts:1115 | SILENT | likely | Counted above. |
| Job log | apps/web/src/pages/[owner]/[repo]/actions/jobs/[id].astro:39,56 | log cut when runner went quiet | SAYS | checked | `cut` flag shown. |
| Notifications inbox | apps/web/src/pages/notifications/index.astro:27,162,307 | 50 per page | PAGES | checked | Older/Newer. |
| Notifications repo filter | apps/web/src/pages/notifications/index.astro:79,97 | per_page=100 threads | SILENT | checked | Repo/org filter list derives from the first 100 threads; a repo with older threads is missing (unless currently selected, line 99). |
| Settings: tokens | apps/web/src/pages/settings/tokens.astro:105,191 | name maxlength 100; list cut | REFUSES / SAYS | checked | |
| Settings: watching | apps/web/src/pages/settings/watching.astro:37 | first 100 watches | SILENT | checked | Counted above. |
| Settings: profile inputs | apps/web/src/pages/settings/profile.astro:72,76 | name 255, bio 160 | REFUSES | checked | Native caps. |
| Settings: notifications device name | apps/web/src/pages/settings/notifications.astro:175 | maxlength 60 | REFUSES | checked | |
| Settings: instance sign-in name | apps/web/src/pages/settings/instance/sign-in.astro:77 | maxlength 60 | REFUSES | checked | |
| Settings: agents / org agents | apps/web/src/pages/settings/agents.astro, apps/web/src/pages/orgs/[org]/agents.astro | via lib/agents.ts:61 | SILENT | checked | Counted above. |
| Org overview repositories | apps/web/src/pages/[org].astro:18,47 | via lib/users.ts:125 | SILENT | checked | Counted above. |
| Org people / teams | apps/web/src/pages/orgs/[org]/people.astro:11, teams/index.astro:11 | via lib/orgs.ts | SILENT | checked | Counted above. |
| Repo invitations (viewer) | apps/web/src/pages/[owner]/[repo]/invitations.astro:49 | gateway answers up to 100 (v3-invitations.ts doc) | SILENT | likely | Link not read; only matters at over 100 pending. Minor. |
| Sign-in username | apps/web/src/pages/signin/username.astro:11,37 | 39 chars | REFUSES | checked | Native cap. |

### Silent

1. apps/web/src/lib/collab.ts:547-548 (issues/[n].astro:42, pull/[n]/index.astro:55): comments and events past 100 on an issue or pull request are dropped; the person sees a conversation that ends at comment 100, with no "next". GitHub's UI shows everything (it loads more). Done when: the page follows `comments.next`/`events.next` (page links or load more) or says "showing the first 100 of N" with a link to the rest.
2. apps/web/src/lib/collab.ts:657-658 (pull/[n]/index.astro:58, files.astro): reviews and inline review comments past 100 vanish from Conversation and Files (threads, review state counts, "participants"); GitHub shows all. Done when: the pull page pages through reviews and review comments or states the cut with a link.
3. apps/web/src/lib/collab.ts:674 (pull/[n]/commits.astro:20): a pull request with over 100 commits lists only the first 100 with no link; GitHub pages. Done when: the commits tab has Older/Newer or says "first 100 of N".
4. apps/web/src/lib/collab.ts:621-625, 551-560 (issues/index.astro:44-46, issues/new.astro:39, issue and pull sidebars): labels, milestones and assignees past 100 are missing from filter menus, new-issue checkboxes and sidebar pickers; a person can't filter by or apply label 101. GitHub's pickers search the full list. Done when: the lists follow `next` (or the picker says "100 of N" with a way to type any name).
5. apps/web/src/lib/api.ts:1162,1184 (commit/[oid].astro:20-21, pull/[n]/index.astro:71): checks and statuses past 100 are not shown or counted in the commit and merge box summaries, so "all checks passed" can be stated over a partial set. Done when: the summary uses `total_count` and says "N more not shown" or follows Link.
6. apps/web/src/lib/api.ts:1081, 1115 (actions/index.astro:39, runs/[id].astro:59): workflows past 100 can't be selected on Actions; jobs past 100 are missing from a run's graph. Done when: both follow `next` or say "first 100 of N".
7. apps/web/src/pages/[owner]/[repo]/actions/index.astro:35,126: run pages stop at 40 (run 1,000) with the Older link just disappearing. GitHub pages through all runs. Done when: the page says "Showing the newest 1,000 of N; filter to narrow" at page 40.
8. apps/web/src/lib/agents.ts:61: a person with over 100 agents (or an org) sees only 100 on Agents and Settings > Agents, with no pager; the rest cannot be revoked from the UI. Done when: the list follows `after` or says "100 of N" with a link.
9. apps/web/src/lib/orgs.ts:88-89,119,193: org members, teams and team members past 100 are missing from People, Teams and org settings (and members past 100 of owners are mislabeled "member" because the owners call is also capped). GitHub pages. Done when: each list pages (or says it is cut) and owners are matched on the full set.
10. apps/web/src/lib/users.ts:125 (pages/[org].astro:18): an org's overview lists only its first 100 repositories (by push time) with no "more". GitHub pages. Done when: the page pages or says "100 of N" with a link.
11. apps/web/src/lib/access.ts:108,180 (settings/access.astro:146): repository access lists only the first 100 collaborators and teams, and the heading "N with direct access" counts only those. Done when: the list pages or the count and a "more" line come from the API's Link.
12. apps/web/src/lib/api.ts:1445 (settings/watching.astro:37, settings/notifications.astro:83): watches past 100 are neither listed nor removable. Done when: `myWatches` follows `page` or the page says "first 100 of N".
13. apps/web/src/pages/notifications/index.astro:79,97: the Repositories/Organizations filter is built from the newest 100 threads, so a repo whose threads are all older never appears as a filter. Done when: the filter lists every repo with threads (from a dedicated call) or says it is partial.
14. apps/web/src/pages/activity.astro:14 and apps/web/src/islands/ActivityFeed.tsx:436,517 (and agents/[name].astro:59): Activity and an agent's activity show only the newest 50 events and the live feed trims to 200; older events are unreachable and the side panel counts only the 50. GitHub's feed has "Load more". Done when: the feed offers "Older" from the cursor or says "Showing the latest 50".
15. apps/web/src/pages/index.astro:69,81: "Agent activity" and "N agents active since your last visit" are computed from the newest 500 events (200 without a read marker); with more activity the tally silently undercounts. Done when: the section says "of the latest 500 events" or the call pages back to the marker.
16. apps/web/src/components/record/RecordHome.astro:65: "Recent notes" shows 6 with no count or link. Done when: it shows "N more" with a link to the rest. (Minor.)
17. apps/web/src/pages/agents/index.astro:27: only the newest 200 events decide each agent's "last act" and "for <org>"; quieter agents show neither. Done when: the page says the line is from recent activity only, or the API gives it per agent. (Minor.)
18. apps/web/src/lib/api.ts:1388 (notices, 20), apps/web/src/lib/api.ts:1305 (decisionsForMe, 100), apps/web/src/pages/[owner]/[repo]/settings/index.astro:76 (branch suggestions, 100), apps/web/src/pages/[owner]/[repo]/decisions/[...path].astro:132 (hand-to list, 100), apps/web/src/lib/protection.ts:101 (check-name suggestions, 100), apps/web/src/lib/code-home.ts:51 and apps/web/src/pages/[owner]/[repo]/pulls/index.astro:37 (open pulls for push suggestions, 100), apps/web/src/pages/[owner]/[repo]/invitations.astro:49: first-page-only reads for suggestions and minor lists (a typed value still works for the suggestion ones). Done when: each follows its `next`, or says "first N shown".

# Metadata search: repositories and commits (then issues, PRs)

## 2026-12-10, search-gateway: design, before building

**Where.** The Search DO (singleton) gets SQLite FTS5 next to `code_index`. A query is auth + one Registry call (the readable repositories, today's grants; platform's `authorize`/Index DO through `search/seam.ts` later) + **one Search DO call**: 3 subrequests, whatever the data size.

**One table pair per kind, not one table with a kind column.** Each kind has typed columns its qualifiers filter and sort on (`pushed_at` for repositories; author/committer email and dates, parent count for commits; later state, labels, assignee for issues). A row table per kind (`repos`, `commits`, later `issues`) carries those columns with plain indexes; an FTS5 table per kind (`repos_fts(name, description)`, `commits_fts(message)`, later `issues_fts(title, body)`) holds only the text, external-content keyed by the row table's rowid. Separate FTS tables also keep bm25 statistics per kind, so a repository's name doesn't compete with commit messages. Issues/PRs add one pair and one route; the query planner, readable-repo filter, paging and Link headers are shared.

**Feeding, one queue.** The `githost-search` queue carries `{repo}` (and platform's `push` envelopes). The consumer, per `{repo}`: code index (≤5 subrequests) + repo row upsert (1) + enqueue `{repo, kind: "commits"}` (1). Repository creation enqueues `{repo}` too, so empty repositories are searchable by name.
Commits message: commit state + Repo DO tip (2), then up to 2 pages of the engine's `log` (500 commits each; engine + one DO insert per page = 4), then re-enqueue with the cursor if not done (1): ≤7, batch of 2 ≤ 14. A walk runs from the default-branch tip back until a page adds nothing new (it reached history already indexed) or history ends; then `indexed_tip` moves. A new push during a walk restarts it from the new tip (insert-or-ignore makes the overlap cheap).
Known gap: commits that a force push removes from the default branch stay searchable until a reindex. Repository `description` doesn't exist yet in the data model (column kept, null).

**Backfill.** `POST /api/v3/search/reindex` (administrators): enqueues `{repo}` for up to 100 repositories after `?after=<name>` with one `sendBatch`; answers `{queued, next}` so the caller drives the cursor. Bounded: Registry 1 + queue 1.

**API (GitHub shapes).**
- `GET /api/v3/search/repositories?q=&sort=updated&order=desc&page&per_page`: free text matches name (and description); `in:name`, `in:description`; `user:`/`org:` (`acceptance` today); `repo:`; `pushed:` with `>`, `>=`, `<`, `<=`, `a..b`, a date. Items are GitHub repository objects plus `score`. Qualifiers alone are a valid query (as GitHub).
- `GET /api/v3/search/commits?q=&sort=author-date|committer-date&order`: free text matches the message; `repo:`, `org:`/`user:`, `author-name:`, `author-email:`, `committer-name:`, `committer-email:`, `author:`/`committer:` (our accounts don't map to git identities yet, so these match the name or email), `author-date:`, `committer-date:`, `merge:true|false`, `hash:` (prefix). Items are GitHub commit search items (`sha`, `commit{author,committer,message}`, `parents`, `repository`, `score`).
- Free text becomes FTS5 phrase tokens (each term quoted), so user input can't inject FTS syntax.

## 2026-12-09 22:45, search-gateway: issues and pull requests, design before building

**Source.** collab keeps issues and PRs in the Repo DO (`issues` table, one number sequence; `pull=1` rows joined to `reviews` for merged/draft; `issue_labels`, `issue_assignees`, `comments`). Every change bumps `issues.updated_at` (store.ts `touch`, state, edit, milestone). Events go through `Repo.emit()` → `events` table → `flush()` → one `Registry.index()` call; platform's events router is not on main yet.

**Feed (same seam as push).** `flush()` already runs after every collab write (and from the alarm) with a bounded batch of ≤500 events. If any flushed row has type `issues`, `pull_request`, `issue_comment`, `pull_request_review`, `pull_request_review_comment` or `label`, it also sends `{repo, kind: "issues"}` to `SEARCH_INDEX` (delaySeconds 10, so bursts coalesce by the consumer's de-dup key `i:<repo>`). One more subrequest in the DO, fixed. That's a three-line hook in collab's repo.ts: I'll ask collab-model before touching it. When plat-events' router lands, the consumer also accepts those envelopes (`target()` gains the event types), and the hook goes.

**Consumer, `kind: "issues"`.** The Search DO keeps `issue_walk(repo, updated_at, number)`, a cursor. One Repo DO RPC `searchIssues({after: [updated_at, number], limit: 100})` returns issues changed since the cursor, ordered by (updated_at, number), each with labels, assignees, merged/draft, comment count, commenter logins, and comment text (concatenated, cut at 32 KB/issue; body cut at 64 KB). Then one Search DO call upserts them and moves the cursor; if the page was full, re-enqueue (1). ≤4 subrequests per message, ≤8 per batch of 2. A label rename touches no `updated_at`, so `label` events reset the cursor to 0 for that repo (bounded by the same paging).
Backfill: `POST /api/v3/search/reindex` already enqueues `{repo}`; the `{repo}` handler also enqueues `{repo, kind: "issues"}` after the commits one. No unbounded work anywhere.

**Search DO tables (the metadata pattern, one pair per kind).** `issues(repo, number, pull, state, state_reason, merged, draft, title, body, author, labels JSON, assignees JSON, comments, created_at, updated_at, closed_at, merged_at, PK(repo, number))` + `issues_fts(title, body, comments, contentless_delete=1)`; `issue_people(repo, number, login, role)` with role ∈ author/assignee/mention/commenter, indexed by (login, role), for `author:`, `assignee:`, `mentions:`, `commenter:`, `involves:` (any role); `issue_labels(repo, number, name COLLATE NOCASE)` for `label:` (repeatable, AND; `-label:` later). Upsert = delete the rowid from FTS and side tables, insert again.

**API.** `GET /api/v3/search/issues?q=&sort=created|updated|comments&order&page&per_page`: free text over title/body/comments; `in:title|body|comments`; `is:issue|pr`, `type:issue|pr`, `is:open|closed|merged|unmerged|draft`, `state:open|closed`; `author:`, `assignee:`, `mentions:`, `commenter:`, `involves:`, `label:`; `repo:`, `org:`/`user:`; `created:`, `updated:`, `closed:`, `merged:` (date ranges as commits); `comments:` (number range); `no:label|assignee`. Items: GitHub issue search items (issue object: `number, title, body, state, state_reason, user{login}, labels[{name,color}], assignees, comments, created_at, updated_at, closed_at, html_url, url, repository_url, pull_request{url, html_url, merged_at}` for PRs, `score`). `/search/issues` without `is:issue`/`is:pr` answers both, as GitHub (GitHub now 422s that; we keep the older lenient form and document it).

**Permissions.** Issues need `issues:read`, PRs `pulls:read`. One query: `repo:` → `authorize()` per named repo and `can()` both actions (1 Registry call per repo, ≤5); otherwise `readableRepos` once per action needed (`is:issue` or `is:pr` → 1, neither → 2), each repo's issues filtered by the issues set and PRs by the pulls set inside the one Search DO call. Subrequests: 3 (one kind) or 4 (both). Fixed.

**UI.** /search gets an "Issues" tab (one tab for both, `is:pr` to narrow, as GitHub); Box rows with state Label, title, `#n` in repo, labels, author, updated Time. On components and tokens; ui-shots entry; axe check in test:web.

**Tests.** test:api: open an issue and a PR with labels/assignee/comment mentioning someone → searchable within 30 s; `is:pr is:merged`, `label:`, `assignee:`, `mentions:`, `involves:`, `in:comments`, `sort=comments`; outsider 0 / 422 on `repo:`; anonymous 401; subrequests 3 and 4; consumer stats ≤16. test:web: Issues tab with results, empty and invalid states, axe-clean.

**Cost estimate.** Feed hook + consumer + Repo RPC ~$3; Search DO tables/query + API shapes ~$4; UI tab ~$2; tests and gate runs (each full gate ~$1 of my attention, expect 3) ~$4; docs ~$1. About $14, within the ~$15 search-lead expects.

## 2026-12-10 00:40, search-gateway: plan for owners other than `acceptance` (after plat-accounts increment 2)

Where search assumes one owner today: `query.ts` OWNER (repo: strips `acceptance/`, any other owner becomes an impossible name); `metaapi.ts`/`api.ts` repoObj (`full_name`, urls); `message.ts` target() strips `acceptance/` from push envelopes; `seam.ts` readableNames() strips the org from readableRepos' `full_name`; consumer.ts upsertRepo(owner: OWNER); `canRepos*` call authorize(ACCEPTANCE_ORG, name).
Plan:
1. Key everything by `owner/name`: Search DO rows (`repos.repo`, `commits.repo`, `issues.repo`, `code_index.repo`), queue messages, R2 segment prefixes `search/<owner>/<name>/`. A one-time migration in the Search DO constructor rewrites bare names to `acceptance/<name>` (bounded: it's one table UPDATE per kind, in a single DO, done once). R2 keys of existing segments stay valid, since the manifest stores full keys.
2. `repo:owner/name` resolves through authorize(owner, name); a bare `repo:name` keeps meaning `acceptance/name` until the caller's default owner is defined. `org:`/`user:` filter on `repos.owner` (column exists) for every kind via the owner join already in where().
3. Repo DO stubs: use whatever the increment introduces for (owner, name) → Repo DO; the consumer gets owner/name from the message.
4. Shapes: repoObj takes owner and type (User/Organization) from the row; html_url goes through the same path helpers as the UI.
5. Tests: a second owner in test:api (repo:, org:, results in both), the existing checks unchanged.
Cost: about $4–5. I'll start once increment 2's SHA is on main and I've read its Repo DO addressing.

Addendum (search-lead): the code index is in scope too: Search DO code_index keys, the engine call's repo path (/repos/<repo>/search/*, /log), segment keys search/<repo>/…, the engine's valid_repo and the /internal/search key regex (no slash today). Proposed to search-engine: percent-encoded owner%2Fname in the path, validated as two names; segments under search/<owner>/<name>/. To be matched with code-lead's pack key scheme once owner/name lands.

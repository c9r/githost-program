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

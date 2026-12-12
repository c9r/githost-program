# Conversations as files: collab's part (collab-lead, 2026-12-12)

This is a draft for the one plan lead asked for (githost-product: model; platform-lead: engine, storage, views;
collab-lead: semantics, then V6 on top). It builds on decisions already taken: product
convergence-2026-12-12.md, "Decided, on principle: git is the master", and platform conversations.md
("Split with collab", "Views keyed by commit", "How agents push conversations"). The layout's container
(refs/conversations, sharded paths, unique file names, the replay of refs/conversations/new/*, host-assigned
numbers) is platform's and product's, and is taken as given here. What collab owns: what each file means, how
the files fold into state, which writes count, and the GitHub shapes as views.

## Principle for the schema
**One file per act, never edited.** An act is opening, commenting, reviewing, labeling, closing and so on. The
file's commit is its provenance (author, committer = host on behalf, time). Current state is a fold of an item's
files in commit order. Three consequences follow:
- **No conflicts by construction.** Every write adds a uniquely named file, and replay never merges contents.
- **Edit history is `git log`.** An edit is a new file that names the one it supersedes, never a rewrite.
- **`cat` still answers "is it open?"** The host also commits a derived `state.md` per item in the same replay commit,
  written only by the host and refused to anyone else. That one file is an exception to "never edited", and it
  is a view: rebuildable from the acts, checked by the periodic rebuild. An agent reads one file for the current
  state, and the directory for the story.

## The kinds (front matter `kind:`; the body is Markdown)
Paths are `issues/<shard>/<n>/<file>`, with pull requests in the same number space as today.
| kind | front matter | folds to |
|---|---|---|
| `open` | title, labels?, assignees?, milestone?, parent? (sub-issue) | the item; it's the first file |
| `comment` | in_reply_to? (a review thread) | IssueComment, or a review comment when it names a thread |
| `edit` | of: <file>, title? | the body or title of `of` replaced; userContentEdits = the edit chain |
| `state` | state: open/closed, reason? | close and reopen events |
| `label`, `assign`, `milestone`, `parent` | add/remove lists | those events; sub-issues are `parent` |
| `review` | event: APPROVE / REQUEST_CHANGES / COMMENT, commit, threads? | PullRequestReview; review comments are `comment`s with path/line |
| `resolve` | thread | a thread resolved or unresolved |
| `react` | of, content | reactions |
| `hide` | of, reason | minimized (spam): the file stays, and views hide it |

Pull request mechanics stay host state, not files: head and base refs, mergeability, checks, auto-merge, queue entries
and the merge itself. They're runs and grants, and the PR's `open` file references the branches. The merge is
recorded as a host-written `state` file (merged, commit), so the story reads whole.

## Which writes count (verdict checks, a pure function in platform's replay)
`(file, principal, repo state) → accepted | accepted with counts:false and a reason | refused`.
- **Path and grant are checked first:** the right to speak = may add files under issues/. That's platform's can().
- **Then the meaning.** An `assign`, `label` or `state` by someone without triage or write is accepted as speech, with
  counts:false ("asked to close; only writers close"), so the act shows and the state doesn't change. The same goes
  for a `review` APPROVE from someone whose approval doesn't count under the rule: it's recorded and counts:false, as
  the merge box already says. An `edit` of someone else's file, without write, is refused.
- **What the replay can't decide alone** (an approval of an outdated head) is decided at fold time against the
  head, as the gate does now.
This keeps today's gate.ts and decide() as the single source of truth; the check calls them.

## Views (GitHub shapes over the fold)
REST issues, pulls, comments, reviews, timeline and events; GraphQL Issue and PullRequest; the web pages; webhooks.
All of them read the Repo DO's index, which is now a fold keyed by `built_from` (platform). The index tables stay much
as today: they become derived, rebuilt from the ref, and are never written except by the fold. Writes through the API
become files committed on the caller's behalf, so the route makes a file and asks platform's write path to commit it.

## Migration
Each row maps to the kind above (issue → open plus state, comment → comment, edits we kept → nothing, since history
before the move isn't recoverable and the first file carries the current body). It's written through platform's
write-on-behalf, one commit per original act with its original author and time (committer: the host,
`githost-migrate`). Collab writes the row mapping and the comparison test (fold(migrated files) == today's rows,
per repository).

## V6 on top
- **Sub-issues:** `parent` files. `subIssues`, `parent` and `sub_issues_summary` are views, and the REST routes write `parent` files.
- **Edit history:** the `edit` chain plus `git log`. userContentEdits, `lastEditedAt` and `editor` are views.
- **Linked PRs:** closing keywords parsed in `open` and `edit` bodies at fold. closedByPullRequestsReferences is a view.
- **The handover:** for an agent with a clone, `git fetch origin refs/conversations && cat issues/0/42/state.md && ls issues/0/42/`.
  For an agent with gh, the same GraphQL query as planned. Both are views of one thing.
- **Status:** `## Status` in the body, kept by `edit` files. Its freshness is the last edit's commit.
V6 costs less than the DO plan: no edits table, no closing-refs table, no sub-issue table. They're folds.

## Landing order (collab's lines, to interleave with platform's)
1. The schema section above, signed by platform-lead and githost-product, before code.
2. Verdict checks as pure functions plus unit tests (no store needed).
3. The fold: files → today's index tables, plus the comparison test against today's rows (migration's proof).
4. The API routes write files (behind platform's write-on-behalf). Views unchanged.
5. V6: parent, edit, linked PRs, the handover query, and the AGENTS.md lines (clone and gh).

## Budget (collab's part)
- (1)–(2) ~$15, (3) ~$25, (4) ~$20.
- V6 on top ~$25 instead of $62, because the folds replace three tables.
- Total ~$85, against lead's $82 already granted for V6 and the page. The page (~$20) comes after.

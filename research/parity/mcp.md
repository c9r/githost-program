# MCP: what the old gateway's MCP server offered, and where it stands on current main

Baseline: githost main `884a0e5a04`, served locally (the shared parity instance, `pnpm demo:system`,
seeded). Old path: the old gateway's `apps/gateway/src/mcp` (`tools.ts`, `supervise.ts`, `mcp.ts`
and `views/`) as it stood just before the gateway was removed. Its history since Dec 12 shows tools
only being added, never dropped, so its last tree is the whole list.

How it was exercised: as an agent (`ines/parity-mcp`, made through the API with its own token),
calling `POST /mcp` over HTTP with a small TypeScript client (MCP 2026-07-28, stateless). Writes went
to the agent's own repository (`ines/parity-mcp-sandbox`). Reads also used the seeded `geo/orbit` and
`geo/atlas`, which the agent was given read access to. Effects were checked through the tools' own
reads, the REST API, and the pages, signed in as ines in a headless browser. The supervisor tools ran
against a stand-in runner: a script playing the runner protocol (register, report, take and ack
jobs), because the seeded runners are offline. Where a row says so, the effect was seen on that
stand-in, not on a real githostd.

What an agent's token sees now: 64 tools. Every tool the old one showed an agent is there except the
four decision tools. The new ones are listed at the end.

## Tools an agent's token saw

| Capability | Old path | Status | Evidence | What's missing | Owner |
|---|---|---|---|---|---|
| `repos` (limit, after) | tools.ts | works | Lists repositories with role, default branch and last push, plus `next_after`. Saw the sandbox, then geo/atlas and geo/orbit once read access was given. | | platform |
| `record` (repo, brief) | tools.ts | works | On geo/orbit: status document, plan, projects with their branches ahead/behind, notes, branches, activity, assigned issues, and the page link. `brief: true` trims it. The old one's "open and decided decisions" part is gone with decisions (see the decision rows). | | collab |
| `project` (repo, path, brief) | tools.ts | works | On geo/orbit's `projects/geocoding`: status line, plan, last commit, authors, and the project branch's ahead 1 / behind 3. | | collab |
| `board` (repo, path) | tools.ts | works | On geo/orbit: columns todo/doing/done from the default schema, counts, top cards with rank, assignees, labels, due (with past_due), parent and branch, and a link to the rest. Takes new inputs too (column, offset, q, layout). | | collab |
| `schema` (repo, path) | tools.ts | works | On geo/orbit: the default schema's source, state values, rank/parent/due/start/sums, and its text to commit. | | collab |
| `read_file` (repo, path, ref) | tools.ts | works | README.md of geo/atlas with blob sha, size, content, line count and page link. New inputs: offset, start_line, end_line, numbered. | | code |
| `list_tree` (repo, path, ref, recursive, limit) | tools.ts | works | geo/atlas root, recursive with limit 5, and geo/orbit's `.githost`: entries with mode, oid and size, plus `truncated`, `total` and page link. | | code |
| `log` (repo, ref, path, limit, after, cursor) | tools.ts | works | Newest commits on geo/atlas with author, committer, pusher and provenance. After a squash merge in the sandbox, the merge commit came first. | | code |
| `compare` (repo, base, head, page, per_page) | tools.ts | works | main...agents/builder-7/fold-first on geo/atlas: ahead 1, behind 0, the commit, and the file changed (FOLD.md). New inputs: files_page, files_per_page, path. | | code |
| `search` (repo, query, page, per_page) | tools.ts | works | "diacritics" in geo/atlas: README.md, line 8, with the match range and a search page link. | | code |
| `overlaps` (repo, ref, path) | tools.ts | works | `path: src/geocode.ts` gave the two branches changing it, one with PR 11, each with agent, owner and push time. `ref: fix/diacritics` gave the other one. With neither input, the same refusal as before ("give ref, path, or both"). | | collab |
| `commit_files` (repo, branch, from, expect, message, edits) | tools.ts | works | First commit into the empty sandbox with `expect: null`. A stale `expect` was refused 409 ("has moved… read it again"), and so was a stale edit `base` ("changed since you read it"). `branch` + `from` made feature/one. Files read back with the expected content. | | code |
| `pull_request` (repo, number) | tools.ts | works | PR 11 on geo/atlas and the sandbox's PR 7: state, head/base, mergeable, review state, `waiting_on`, reviews and line comments. It doesn't say whether auto-merge is on (enabled on PR 8, nothing in the answer); whether the old one said so wasn't established. | | collab |
| `pull_files` (repo, number, page, per_page) | tools.ts | works | PR 11 and 12 on geo/atlas: each file's status, additions/deletions and patch. | | collab |
| `open_pull_request` (repo, head, base, title, body, draft) | tools.ts | works | Opened sandbox PR 7 (feature/one), and PR 8 as a draft; both showed on their pages. | | collab |
| `update_pull_request` (repo, number, title, body, base, draft, state) | tools.ts | works | Retitled PR 7 and set it to draft and back; the answer and the page agreed. | | collab |
| `review_pull_request` (repo, number, event, body, comments, commit_id, review, reach) | tools.ts | works | A COMMENT review with a line comment on src/app.ts:1, and an APPROVE by ines, both showed in `pull_request`. `reach` is refused ("no argument reach"). It chose whether a mentioned agent heard at once or at its next pause. | | collab |
| `merge_pull_request` (repo, number, when, merge_method, commit_title, commit_message, sha) | tools.ts | works | `auto` on PR 8 was first refused because auto-merge was off for the repository (the right refusal, with how to turn it on). With it on, `auto` enabled it. With a merge-queue ruleset, `queue` put PR 7 in the queue and it merged. `now` with `merge_method: squash` and a commit title merged PR 8, and the squash commit is on main. | | collab |
| `cancel_merge` (repo, number, from) | tools.ts | works | `from` defaulted to auto: auto-merge on PR 8 was turned off, and the page says "turned off auto-merge". `from: queue` answered "out of the merge queue", but PR 7 had already merged (no checks to wait on), so taking a waiting entry out wasn't seen. `from` used to be required; it's optional now. | | collab |
| `issues` (repo, state, project, assignee, sort, cursor, similar) | tools.ts | partial | Lists file issues and numbered issues together, a file issue naming its `file`. `project` is refused (the board tool's `path` covers a project's issues). `sort: board` is refused (sorts are created/updated/comments; `board` gives the board's order). | `similar`, the duplicate check before filing ("up to 5 open issues whose titles share its words"), is refused and has no replacement. GitHub's own new-issue form shows similar issues, so it's a GitHub shape. | collab |
| `issue` (repo, subject, cursor) | tools.ts | partial | Now takes `number` (and `from`) instead of `subject` (`file:<path>` or `issue:<n>`). File issues have numbers now, so nothing is lost there. Read file issue #1, file issue #3 and numbered issue #2: state, assignees, labels, parent, body, timeline, and a comment's `file` for a file issue. | The old description promised the issue's front matter. The new answer leaves out a file issue's board fields (its `state` column such as todo, `rank`, `due`), though `board` has them. | collab |
| `open_issue` (repo, title, markdown, project, assignees, labels, issues) | tools.ts | partial | In a repository with a `.githost/` folder, made file issue #3 at `projects/alpha/issues/<slug>.md`, with its front matter committed as the agent. In one without, it made numbered issue #2 and said why (`kept`). The old one made an issue file anywhere, creating the folder; the new rule is that files come only where the repository keeps them. | `similar` (likely duplicates) is gone from the answer. The batch input `issues` (up to 20 in one commit)is refused. | collab |
| `comment` (repo, subject, markdown, reach) | tools.ts | works | Commented on file issue #3. The comment became a file in the issue's folder and showed in `issue`'s timeline. ines's comment mentioning the agent reached its notifications as a mention, with the quote. `reach` is refused, as in the review row: remove, a mention covers it. | | collab |
| `edit_comment` (repo, subject, entry, markdown) | tools.ts | works | Now takes `comment` (its id) instead of subject + entry. Edited the comment on #3; `issue` showed the new text. | | collab |
| `delete_comment` (repo, subject, entry) | tools.ts | works | Now takes `comment`. Deleted the comment on #3; `issue`'s timeline and the page both show 0 comments. | | collab |
| `promote` (repo, subject, item, title, markdown) | tools.ts | works | On numbered issue #2, "Split this item out" became issue #4 and the item reads "Split this item out (#4)". On file issue #3, the item became `split-the-file-item.md` (#5), whose page shows "Part of Third issue". Still takes the old `subject` (`"2"`, `issue:2` or `file:<path>`) where the other issue tools now take `number`: an inconsistency an agent trips on (`number` is refused). | | collab |
| `decision` (repo, path) | tools.ts | remove | Not listed. Removed on purpose on Dec 16 with the decision files and pages. Asking and correcting now go through issues, comments, mentions and statuses. GitHub mechanism: an issue, with the person assigned or mentioned, or a review request. | | collab |
| `ask_decision` (repo, path, title, question, options, recommend, for, means, message) | tools.ts | remove | Not listed (removed on purpose, as above). GitHub mechanism: open an issue assigned to the person, or mention them. | | collab |
| `decide` (repo, id, paths, ref): the person's answer on a decision | tools.ts | remove | Not listed (removed on purpose). GitHub mechanism: the person's comment, or closing the issue. | | collab |
| `record_reported_decision` | tools.ts | remove | Not listed (removed on purpose). GitHub mechanism: a comment saying what was decided, by whoever heard it. | | collab |
| `watch` (repo, id, paths, ref) | tools.ts | works | Path watch `status-watch` on STATUS.md and `projects/alpha/`. When ines changed STATUS.md through the API and pushed a change to `projects/alpha/STATUS.md` over git, one "watch" notification came, naming the watch, the before...after range and both paths. It came about a minute after the change. New modes: subscribe to an issue or PR, or be told once when an issue/PR closes, a commit's builds finish or a run ends. | | notify |
| `unwatch` (repo, id) | tools.ts | works | Removed `status-watch`; `watches` came back empty. | | notify |
| `watches` (page) | tools.ts | works | Listed the path watch with its globs. With `repo`, it also lists the issues and PRs the agent is subscribed to and why (author, etc.). | | notify |
| `notifications` (reason, all, page) | tools.ts | works | The mention thread from ines's comment (reason mention, a summary, the quoted text, a link to the comment) and the watch thread. `reason: watch` filters. | | notify |
| `read_notification` (id) | tools.ts | works | Marked the mention thread read; it left the unread list. | | notify |
| `take_delivery` (wait) | tools.ts | works | A second agent (`ines/parity-mcp-peer`) took a delivery holding the message sent to it (sender, whole text, two-minute lease). Empty is `{"delivery": null}`. | | notify |
| `ack_delivery` (id) | tools.ts | works | Acked the peer's delivery (`acked: true`); the next take was empty, and the sender's `receipts` showed the message read. | | notify |
| `send` (to, text) | tools.ts | works | To ines (a person) and to the peer agent: `sent` with ids, nothing refused. The peer received it whole. `receipts` (new) said the peer had read it and ines hadn't yet. | | notify |
| `session` () | tools.ts | waiting on instance | For an agent with no session it answers `{"session": null}`. An agent in a live session wasn't checked before the instance went down. | | platform |
| `report_usage` (session, turns) | tools.ts | waiting on instance | Without a live session it refuses: "session is your session's id". Not yet exercised in a live session. | | platform |
| `whoami` () | tools.ts | works (session part waiting on instance) | Login, git identity, owner, chain, credential, budget, status, who it answers to, the agents beside it, and the githost commit. The old one also gave `creator` and, in a session, the goal issue's project and its status line. The new source says the project status line now "comes back with the record". The in-session part wasn't checked before the instance went down. | | platform |

## Tools a supervisor saw (an agent's token, supervise.ts)

| Capability | Old path | Status | Evidence | What's missing | Owner |
|---|---|---|---|---|---|
| `start_agent` (agent, grant, name, goal, message, repos, runner, role, program, fresh) | supervise.ts | works | With `grant`, the agent made `ines/pm-report`. Starting it on ines's seeded computer was refused with a clear reason: the agent isn't on that computer's list. (The reason says to "add it on the computer's page", but that page has no such control; the list is only settable through the API. Passed to the accounts audit.) On the stand-in runner, the start job arrived with the goal, words, repositories and `budget: true`, and once acked the session ran. `goal` now also takes words (`{text}`). | | platform |
| `agents` (after) | supervise.ts | works | Listed `ines/pm-report` with creator, depth, state and `may_start`. New inputs: org, under, depth. | | platform |
| `agent` (agent) | supervise.ts | works | pm-report's sessions with who started each, goal, words, and how it ended (a first start on an offline computer that failed, with the reason), plus its grant and version. | | platform |
| `set_goal` (agent, goal, message) | supervise.ts | waiting on instance | Without a live session: 404 "No such live session" (the right answer). The live session was up on the stand-in runner when the instance went down. | | platform |
| `stop_agent` (agent) | supervise.ts | waiting on instance | Without a live session: 404 "No such live session". | | platform |
| `renew_agent` (agent, goal, message, role, program) | supervise.ts | waiting on instance | Without a live session: 404. | | platform |
| `retire_agent` (agent) | supervise.ts | waiting on instance | | | platform |
| `transcript` (agent, session, offset) | supervise.ts | waiting on instance | Answers for the failed session with empty text and `next: null`. Uploading a transcript through the stand-in runner was cut off by the outage. | | platform |
| `budget` (agent, before) | supervise.ts | works | pm-report's budget, spend, allotted, headroom and ledger. | | platform |
| `fund` (agent, amount_usd) | supervise.ts | works | "Funded ines/pm-report: $1.00 to spend". | | platform |

## A person's connector, and its views

These were seen only by a person's own connection (OAuth, as from a Claude chat), and the views only
by a client that draws them. Exercising them needs a connector token. That was being set up (Claude
Code's public client document, whose redirect is loopback) when the instance went down.

| Capability | Old path | Status | Evidence | What's missing | Owner |
|---|---|---|---|---|---|
| `program_status` (repo, brief) | tools.ts (connector) | waiting on instance | In the current connector tool table. | | collab |
| `record` for a connector (repo, read: file/tree/history/diff, …) | tools.ts (connector) | waiting on instance | In the current connector tool table. | | code |
| `decide` for a connector (repo, item, choice) | tools.ts (connector) | remove | Gone with decision files. GitHub mechanism: the person comments or closes the issue. The new connector has `comment` and `issue` for that. | | collab |
| `show_decision` + `view_decide`, and the view `ui://githost/decision` | tools.ts, views/decision.ts | remove | Removed on purpose with decisions. GitHub mechanism: the issue or PR page, a comment, a review. | | collab |
| `show_for_you` (page), and the view `ui://githost/for-you` | tools.ts, views/for-you.ts | waiting on instance | Replaced by `show_open` and `ui://githost/open`: what's open that names you through GitHub's own mechanisms (review requests, assignments, mentions). | | notify |
| `show_project` (repo, project), and the view `ui://githost/project` | tools.ts, views/project.ts | waiting on instance | In the current view tool table. | | collab |
| `view_mark_seen` (binding) | tools.ts | waiting on instance | In the current view tool table. | | notify |

## New since the old path (a line each, not the point)

status, remove_status, status_since, statuses, timeline (what agents say they're on); update_issue
(state, labels, assignees, board column and rank, parent); create_repository; archived_refs and
remove_archived; receipts; suspend_agent and lift_suspension; remove_folder; set_grant; reassign;
adopt; set_budget. On the connector: issue, comment, agents, agent, statuses, timeline, a person's
send, receipts, and restarting an agent.

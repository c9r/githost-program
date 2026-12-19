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
stand-in, not on a real githostd. The instance ran with `GITHOST_RUNNER_ALLOW_UNISOLATED=1`
and `GITHOST_TEST_RECEIVERS=1` for the later rows. The first touches none of these rows. The second
is how the connector's OAuth client document was served (see the connector section).

Status key: **works**, **partial**, **missing**, **never landed**, and **removed** (gone for a reason stated on the merits in removals.md or the row: what it was for, who used it, why githost is better without it, and what does the job now).

The rows marked `28788570e8` were used again on that commit, over HTTP, with the scripts in
`exercise/` (agent-kit.ts says how): issues-mcp.ts, agents-mcp.ts, sessions-mcp.ts, connector-mcp.ts
and watch-lists.ts. The sessions there ran on a script playing the runner protocol, not a real githostd.
`promote` was used again on `49e7c5cc9c`, on a GitHub machine, with promote-walk.ts.

## In short

58 rows: the old agent token's 41 tools, a supervisor's 10, and a person's connector's 3 tools plus
its view tools and 3 views.

- **49 work.** In three, a piece is gone: `reach` on comment and review (removals.md), and
  the decisions in the old For you view, removed with decisions.
- **3 partial.**
  - `issue`: a file issue's board fields and its parent are missing.
  - `stop_agent`, now `cancel_session` and `suspend_agent`: a canceled agent isn't woken by a message.
  - `retire_agent`: asked again, it says there's no such agent.
- **6 removed.** The four decision tools, the connector's `decide`, and the decision view with its
  tools, all gone because issues, comments, mentions and review requests carry the asks.
- **0 missing, 0 never landed.**

The server's instructions to an agent and to a connector were read too. Neither names a tool that
isn't there. Where the old ones said `ask_decision`, the new ones say to leave an open question as
a comment and @mention the person.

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
| `review_pull_request` (repo, number, event, body, comments, commit_id, review, reach) | tools.ts | works; `reach` removed | A COMMENT review with a line comment on src/app.ts:1, and an APPROVE by ines, both showed in `pull_request`. `reach` is refused ("no argument reach"). It chose whether a mentioned agent heard at once or at its next pause. Removed: it was one more choice on every call, and a mention now asks the agent to look whoever writes it (removals.md). | | collab |
| `merge_pull_request` (repo, number, when, merge_method, commit_title, commit_message, sha) | tools.ts | works | `auto` on PR 8 was first refused because auto-merge was off for the repository (the right refusal, with how to turn it on). With it on, `auto` enabled it. With a merge-queue ruleset, `queue` put PR 7 in the queue and it merged. `now` with `merge_method: squash` and a commit title merged PR 8, and the squash commit is on main. | | collab |
| `cancel_merge` (repo, number, from) | tools.ts | works | `from` defaulted to auto: auto-merge on PR 8 was turned off, and the page says "turned off auto-merge". `from: queue` answered "out of the merge queue", but PR 7 had already merged (no checks to wait on), so taking a waiting entry out wasn't seen. `from` used to be required; it's optional now. | | collab |
| `issues` (repo, state, project, assignee, sort, cursor, similar) | tools.ts | works | At the baseline: Lists file issues and numbered issues together, a file issue naming its `file`. `project` is refused (the board tool's `path` covers a project's issues). `sort: board` is refused (sorts are created/updated/comments; `board` gives the board's order). At `28788570e8`, `similar` with "safari LOGIN broken" listed the two open issues about Safari logins, an unrelated title listed none, a closed one was left out, and a blank title was refused. It did the same where issues are files. An agent that may read issues and not files got none of the issues kept as files, from `similar`, the list or REST. |  | collab |
| `issue` (repo, subject, cursor) | tools.ts | partial | Now takes `number` (and `from`) instead of `subject` (`file:<path>` or `issue:<n>`). File issues have numbers now, so nothing is lost there. Read file issue #1, file issue #3 and numbered issue #2: state, assignees, labels, parent, body, timeline, and a comment's `file` for a file issue. At `28788570e8`, the same: an issue file moved to `doing` with rank 2 reads back without either. | The old description promised the issue's front matter. The new answer leaves out a file issue's board fields (its `state` column such as todo, `rank`, `due`), though `board` has them. It also leaves out the `parent` of a file promoted from another, which the page shows. All of this goes with issue files (removals.md). | collab |
| `open_issue` (repo, title, markdown, project, assignees, labels, issues) | tools.ts | works | At the baseline: In a repository with a `.githost/` folder, made file issue #3 at `projects/alpha/issues/<slug>.md`, with its front matter committed as the agent. In one without, it made numbered issue #2 and said why (`kept`). The old one made an issue file anywhere, creating the folder; the new rule is that files come only where the repository keeps them. At `28788570e8`, opening "Safari login fails" named "Login fails on Safari after the timeout" as a possible duplicate, in `similar` and in its words. An unrelated title named none. The batch input `issues` (up to 20 in one commit) is removed, since an agent can make several calls in one turn. |  | collab |
| `comment` (repo, subject, markdown, reach) | tools.ts | works; `reach` removed | Commented on file issue #3. The comment became a file in the issue's folder and showed in `issue`'s timeline. ines's comment mentioning the agent reached its notifications as a mention, with the quote. `reach` is refused, as in the review row: remove, a mention covers it. | | collab |
| `edit_comment` (repo, subject, entry, markdown) | tools.ts | works | Now takes `comment` (its id) instead of subject + entry. Edited the comment on #3; `issue` showed the new text. | | collab |
| `delete_comment` (repo, subject, entry) | tools.ts | works | Now takes `comment`. Deleted the comment on #3; `issue`'s timeline and the page both show 0 comments. | | collab |
| `promote` (repo, subject, item, title, markdown) | tools.ts | works | At the baseline: On numbered issue #2, "Split this item out" became issue #4 and the item reads "Split this item out (#4)". On file issue #3, the item became `split-the-file-item.md` (#5), whose page shows "Part of Third issue". Still takes the old `subject` (`"2"`, `issue:2` or `file:<path>`) where the other issue tools now take `number`: an inconsistency an agent trips on (`number` is refused). At `28788570e8`, it takes `number`, and `subject` is refused. From a numbered issue, the item became #2 and reads "Ship the widget (#2)", but #2 isn't a sub-issue: REST's `sub_issues` is empty, `parent` is 404, and its page says only that the parent "mentioned this". From an issue file, the child's page says "Part of Parent of two", but REST and MCP's `issue` give no parent. At `49e7c5cc9c`, promoting three items of a numbered issue, by `number`, by a number sent as text and by `subject`, made each a sub-issue: the answer, MCP's `issue` and REST's `/parent` name the parent, `/sub_issues` lists all three in order, the parent's page says "0 of 3 sub-issues done" and the child's says whose sub-issue it is. Closing one counted it done. Past 8 levels, the issue is still opened, with `parent` null and `parent_refused` saying why. Promoting from an issue file wasn't tried again there. | Nothing. An issue file's child gets no sub-issue link; that goes with issue files (removals.md). | collab |
| `decision` (repo, path) | tools.ts | removed (a review request, an assigned issue or a mention carries the ask) | Not listed. Removed on Dec 16 with the decision files and pages. Asking and correcting now go through issues, comments, mentions and statuses: an issue, with the person assigned or mentioned, or a review request. | | collab |
| `ask_decision` (repo, path, title, question, options, recommend, for, means, message) | tools.ts | removed (a review request, an assigned issue or a mention carries the ask) | Not listed, as above. Instead: open an issue assigned to the person, or mention them. | | collab |
| `decide` (repo, id, paths, ref): the person's answer on a decision | tools.ts | removed (a review request, an assigned issue or a mention carries the ask) | Not listed. Instead: the person's comment, or closing the issue. | | collab |
| `record_reported_decision` | tools.ts | removed (a review request, an assigned issue or a mention carries the ask) | Not listed. Instead: a comment saying what was decided, by whoever heard it. | | collab |
| `watch` (repo, id, paths, ref) | tools.ts | works | Path watch `status-watch` on STATUS.md and `projects/alpha/`. When ines changed STATUS.md through the API and pushed a change to `projects/alpha/STATUS.md` over git, one "watch" notification came, naming the watch, the before...after range and both paths. It came about a minute after the change. New modes: subscribe to an issue or PR, or be told once when an issue/PR closes, a commit's builds finish or a run ends. | | notify |
| `unwatch` (repo, id) | tools.ts | works | Removed `status-watch`; `watches` came back empty. | | notify |
| `watches` (page) | tools.ts | works | Listed the path watch with its globs. With `repo`, it also lists the issues and PRs the agent is subscribed to and why (author, etc.). At `28788570e8`, an agent that lost access to a repository it watched no longer sees it listed, under its old name or its new one. |  | notify |
| `notifications` (reason, all, page) | tools.ts | works | The mention thread from ines's comment (reason mention, a summary, the quoted text, a link to the comment) and the watch thread. `reason: watch` filters. | | notify |
| `read_notification` (id) | tools.ts | works | Marked the mention thread read; it left the unread list. | | notify |
| `take_delivery` (wait) | tools.ts | works | A second agent (`ines/parity-mcp-peer`) took a delivery holding the message sent to it (sender, whole text, two-minute lease). Empty is `{"delivery": null}`. | | notify |
| `ack_delivery` (id) | tools.ts | works | Acked the peer's delivery (`acked: true`); the next take was empty, and the sender's `receipts` showed the message read. | | notify |
| `send` (to, text) | tools.ts | works | To ines (a person) and to the peer agent: `sent` with ids, nothing refused. The peer received it whole. `receipts` (new) said the peer had read it and ines hadn't yet. | | notify |
| `session` () | tools.ts | works | For an agent with no session: `{"session": null}`. As pm-report in its live session (on the stand-in runner, with a session token the runner minted): id, state, who started it, its words, goal, who set the goal and when, goal_version, role and guide. | | platform |
| `report_usage` (session, turns) | tools.ts | works | As pm-report in its live session, it reported a turn of $0.05. It answered `reports: 1` with the budget, and the supervisor's `budget` showed a spend row for that session in the ledger (headroom $0.95). | | platform |
| `whoami` () | tools.ts | works | Login, git identity, owner, chain, credential and its grant, budget, status, who it answers to, the agents beside it, and the githost commit. As pm-report in a live session: the session, started by, brief, goal, goal set by and when. Two things the old one gave are gone. `creator` isn't there separately (`chain` and `answers_to` carry it). In a session, the goal issue's project and its status line aren't given; the new source says the record carries it. The goal issue's title was left out here because pm-report's grant couldn't read issues; that's the grant, not a gap. | | platform |

## Tools a supervisor saw (an agent's token, supervise.ts)

| Capability | Old path | Status | Evidence | What's missing | Owner |
|---|---|---|---|---|---|
| `start_agent` (agent, grant, name, goal, message, repos, runner, role, program, fresh) | supervise.ts | works | With `grant`, the agent made `ines/pm-report`. Starting it on ines's seeded computer was refused with a clear reason: the agent isn't on that computer's list. (The reason says to "add it on the computer's page", but that page has no such control; the list is only settable through the API. Passed to the accounts audit.) On the stand-in runner, the start job arrived with the goal, words, repositories and `budget: true`, and once acked the session ran. The agent's page shows the session. `goal` now also takes words (`{text}`). | | platform |
| `agents` (after) | supervise.ts | works | Listed `ines/pm-report` with creator, depth, state and `may_start`. New inputs: org, under, depth. | | platform |
| `agent` (agent) | supervise.ts | works | pm-report's sessions with who started each, goal, words, and how it ended (a first start on an offline computer that failed, with the reason), plus its grant and version. | | platform |
| `set_goal` (agent, goal, message) | supervise.ts | works | On pm-report's live session: "Goal set; it hears it now". The report's next `take_delivery` held a "goal" line naming issue 2, and its `whoami` and `session` showed the new goal and who set it. With no live session: 404 "No such live session". | | platform |
| `stop_agent` (agent) | supervise.ts | partial | At the baseline: "Stopping: its session ends when its runner answers". The runner got a stop job; once acked, `agent` showed the session ended, "stopped by ines/parity-mcp", and the agent's page lists "Stopped". (The stand-in runner's report of what it kept wasn't taken; that's the runner protocol, not MCP.) At `28788570e8`, `stop_agent` is gone. `suspend_agent` with a reason and `unsuspend_agent` work, and answer the same when repeated. A suspended agent reads and can't write, can't lift it itself, and isn't woken or started, and an agent can't lift a person's suspension. `cancel_session` ended a live session, on a stand-in runner, without suspending the agent. | After `cancel_session`, a message doesn't wake the agent (none in 99 seconds), though its answer and docs/api/accounts.md say it does; `start_agent` resumes it. agent-life has this. | platform |
| `renew_agent` (agent, goal, message, role, program) | supervise.ts | works | "Renewed": a new session replacing the running one. The runner got a `fresh` job naming the session it ends, with the goal carried over and the new words. Once acked, the new session ran and the old one ended. The agent's page shows "Renewed: a fresh session took over". New input: `repos`. | | platform |
| `retire_agent` (agent) | supervise.ts | partial | "Retired ines/pm-report". `agents` came back empty. The page says Retired, "nobody can start it again", and that the $0.95 unspent went back to ines/parity-mcp. At `28788570e8`, its open issues moved to whoever made it, a person or an agent, who heard of each and got one notice ("3 open items were handed to you"). A review request moved too. Its token ended at once. | The same answer the second time: it says "no agent … you can see". And one review request, made less than a second before the retirement, stayed on the retired agent. agent-life has both. | platform |
| `transcript` (agent, session, offset) | supervise.ts | works | After the stand-in runner uploaded two transcript lines for the live session, `transcript` returned them byte for byte, with `offset`, `next` and `complete: false`. New input: `save` (a download link). | | platform |
| `budget` (agent, before) | supervise.ts | works | pm-report's budget, spend, allotted, headroom and ledger. | | platform |
| `fund` (agent, amount_usd) | supervise.ts | works | "Funded ines/pm-report: $1.00 to spend". | | platform |

## A person's connector, and its views

These were seen only by a person's own connection (OAuth, as from a Claude chat), and the views only by a client that draws them. A connector token was made through githost's own OAuth flow, as ines in the browser: the "Connect Parity audit chat?" page, Connect, then the code exchanged with PKCE. The client's metadata document was served on loopback through the instance's test-receiver switch (`GITHOST_TEST_RECEIVERS=1`), because a real client's document is on the public web, which the local instance can't reach. In production the client would be a real one such as Claude. The connector sees 15 tools, 18 when its client advertises the MCP Apps extension. Its two views are `ui://githost/open` and `ui://githost/project`. They were drawn in a browser inside a stand-in host that speaks the MCP Apps messages (ui/initialize, then the tool result).

**Ending a connection**, used at `28788570e8` with connector-mcp.ts: ines ended it in Settings › Connections (End…, then Yes, end it), the page said "The connection is ended", the app's token was refused (401) on its next MCP call, and the connection left the list. The app itself can't let go of its token: githost advertises no revocation endpoint, so OAuth's revocation (RFC 7009) at `/oauth/revoke` answers 404 and the token keeps working, and GitHub's `DELETE /applications/{client_id}/token` isn't there either. Whether an app should be able to is asked of the connections' owner; their answer goes here.
by a client that draws them. 
| Capability | Old path | Status | Evidence | What's missing | Owner |
|---|---|---|---|---|---|
| `program_status` (repo, brief) | tools.ts (connector) | works | On geo/orbit, as ines's connector: the record (status, plan, projects, notes, branches, activity, what's assigned). The old one's "open and decided decisions" are gone with decisions (see the decision rows). | | collab |
| `record` for a connector (repo, read: file/tree/history/diff, path, ref, base, head, …) | tools.ts (connector) | works | On geo/orbit: `file` STATUS.md (content and sha), `tree` projects/, `history` (newest commit), `diff` main...project/geocoding (diverged, ahead 2, behind 11, with a page link). | | code |
| `decide` for a connector (repo, item, choice) | tools.ts (connector) | removed (a review request, an assigned issue or a mention carries the ask) | Gone with decisions. Instead: the person comments or closes the issue. The new connector has `comment` and `issue` for that. | | collab |
| `show_decision` + `view_decide`, and the view `ui://githost/decision` | tools.ts, views/decision.ts | removed (a review request, an assigned issue or a mention carries the ask) | Gone with decisions. Instead: the issue or PR page, a comment, a review. | | collab |
| `show_for_you` (page), and the view `ui://githost/for-you` | tools.ts, views/for-you.ts | works (its decisions removed with decisions) | Renamed on purpose to `show_open`, with the view `ui://githost/open`; `ui://githost/for-you` is not found. `show_open` gave ines's open items (two assignments and a mention), each with its page. The view drew them as "Assigned …" and "Mentioned …" with their repositories. The old view also listed decisions asked of you, answerable in place: remove, as in the decision rows. Review requests and goals closed are in `show_open`'s description; none were open for ines here to see. | | notify |
| `show_project` (repo, project), and the view `ui://githost/project` | tools.ts, views/project.ts | works | geo/orbit's projects/geocoding: the status's opening, the plan's outline, board counts (todo 4, doing 2, done 4) with who has what's in Doing, what changed since last seen, and page links. The view drew all of it. Its page link goes to the project's board page, which loads. | | collab |
| `view_mark_seen` (binding) | tools.ts | works | At the baseline: With the 2025 handshake (`initialize`, then `Mcp-Session-Id`), `show_project` returned a binding. `view_mark_seen` with it said "marked seen", and the next `show_project` had `seen_at` moved up to the newest change, with "Nothing new since you last looked". At `28788570e8`, as a 2026-07-28 client with no session, connected by OAuth: `show_project` gave `mark_seen`, `view_mark_seen` took it back, the next `show_project` had nothing new, and a later commit then showed as the only change. Showing a project marks nothing. The old `binding` and a marker for anything but a project are refused. This run depended on GITHOST_TEST_RECEIVERS=1. |  | collab |

## New since the old path (a line each, not the point)

status, remove_status, status_since, statuses, timeline (what agents say they're on); update_issue
(state, labels, assignees, board column and rank, parent); create_repository; archived_refs and
remove_archived; receipts; suspend_agent and lift_suspension; remove_folder; set_grant; reassign;
adopt; set_budget. On the connector: issue, comment, agents, agent, statuses, timeline, a person's
send, receipts, and restarting an agent.

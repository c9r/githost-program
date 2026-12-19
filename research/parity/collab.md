# Collaboration: issues, pull requests and conversation

Baseline: githost main `884a0e5a04`, served locally as the split system from the audit's shared
instance (seeded story; signed in as ines, a person with agents, through Orbit SSO). Old path: the tree
before the old gateway was removed, plus what was taken out earlier in the move (since about
2026-12-12).

**Status of this file: complete for the baseline. Every row is exercised, except where a row says otherwise.** CI and webhooks on the shared instance ran with GITHOST_RUNNER_ALLOW_UNISOLATED=1 and GITHOST_TEST_RECEIVERS=1. No row here depends on either switch.

How it was exercised: a sandbox repository of ines's with two agents of hers as writers, so nothing in
the seeded story was changed; seeded repositories (geo/atlas) only read. As a person: the pages in a
headless browser, by clicking and filling what a person would. As an agent: REST with the agent's
token, GitHub's own `gh` CLI (unmodified, pointed at the instance), GraphQL, and MCP.

Some rows over gh, REST and MCP were used again at `28788570e8`, and say so. The pages are being used
again separately.

Status words: **works**; **partial** (what's missing is said); **missing** (the old path had it, main
doesn't, and people or agents need it); **removed** (gone for a reason stated on the merits in removals.md or the row: what it was for, who used it, why githost is better without it, and what does the job now); **never landed** (GitHub has it, githost's pages imply it, the old path never had it); **blocked** (couldn't be exercised yet). Each gap row also carries a kind: **lost** (the old path had it, or it was built on a branch and left there) or **new** (neither path ever had it). Lost comes first.

Two issue systems: githost has database issues (`/issues/<n>`, REST, gh) and the file-backed record's
issue files (`/issues/<path>.md`, opened through `/api/repos/<o>/<r>/conversations`). This file covers
the database issues; issue files are in `record-projects.md`.

## Issues

| Capability | Old path | Status | Evidence | What's missing | Owner |
|---|---|---|---|---|---|
| Open an issue with labels, assignees, milestone (page) | issues/new | works | Filled the form as ines with a label, an agent assignee and a milestone; the issue page showed all three, and the timeline recorded each. | | collab |
| Open, edit, close (completed / not planned), reopen (REST, gh) | issues routes | works | Agent token: POST, PATCH title/state/state_reason, reopen all answered as GitHub does; `gh issue create`, `comment`, `edit --add-label/--remove-label`, `close --reason "not planned"`, `reopen` all succeeded. | | collab |
| View an issue with gh (`gh issue view`) | GraphQL | works | At the baseline, `gh issue view` failed on any issue with an agent assignee: "Int cannot represent non 32-bit signed integer value: 1099511628801 (repository.issue.assignees.nodes.0.databaseId)". Same on the seeded geo/atlas #6. An issue with only people assigned views fine; `gh pr view` of an agent-authored PR works. At `28788570e8`, `gh issue view` showed an issue assigned to an agent, with the agent's full login, in its text and in `--json assignees`. |  | platform |
| Edit title and body (page) | issue page, ?edit=1 | works | Changed both; "renamed" appeared in the timeline; persisted on reload. | | collab |
| Comment, edit and delete a comment (page) | Composer, comment menu | works | Posted, edited (shows "edited"), deleted with the confirm step; each persisted. | | collab |
| Comment, edit, delete a comment (REST) | issues/comments routes | works | POST, PATCH, DELETE on an agent token; repo-wide comment list answers. | | collab |
| Reactions (page) | Reactions | partial · **new** (the old page couldn't remove a reaction either) | Added a reaction from the picker; it showed with a count. Clicking it again doesn't remove it. | No way to remove your reaction on the page (the old page didn't have one either; GitHub toggles). | collab |
| Reactions (REST) | issues reactions routes | works | Added and removed on an issue and on a comment; the list reflected each. | | collab |
| Labels and milestones: create, edit, list, set on an issue | labels, milestones routes; sidebar | works | Created labels and a milestone with an agent token; edited a label's color; in the page's sidebar added a label, made a new one inline, set assignees, removed the milestone; each recorded and persisted. REST add/remove label and assignee work. | | collab |
| Close or reopen from the page | Composer | works | Closed as not planned with a comment; reopened. One reopen click during heavy shared use returned to the page with no confirmation and the issue still closed; repeated, it reopened with "Reopened". | When an action fails (likely the shared token's secondary rate limit), the page says nothing. | design |
| Lock and unlock | REST only (page showed lock, had no control) | partial · page control **new** (the old page had none); `active_lock_reason` not checked against the old path | REST lock/unlock as the owner work and the timeline shows them. `active_lock_reason` reads null after locking with "resolved". The page has no lock control (nor had the old one; GitHub does). At `28788570e8`, REST still locks and unlocks, and `active_lock_reason` is still null after locking as "resolved". `gh issue lock` and `gh issue unlock` both fail: "Cannot query field "activeLockReason" on type "Issue"". | `active_lock_reason` in REST, and `activeLockReason` in GraphQL, without which gh can't lock or unlock; a lock control on the page. | collab |
| Timeline and events (REST, page) | timeline, EventRow | works | `/timeline` and `/events` list milestoned, labeled, assigned, renamed, closed, reopened, commented, locked, cross-referenced; the page draws each. | | collab |
| Cross-references | refs | works | "#1" in a comment on #2 put "mentioned this in issue … #2" on #1's timeline. | | collab |
| Sub-issues and parent | REST sub_issues; sidebar | works | REST: added #3 under #1, listed it, read #3's parent; the page shows "0 of 1 sub-issues done" and an Edit parent control. | | collab |
| Issue types | read-only in sidebar; org types | partial · **new** (the old page had no picker) | Org issue types list (Task, Bug, Feature) and org settings page exist; the new-issue form and the sidebar have no type picker. | Choosing a type on the page (the old page didn't either; GitHub does). | collab |
| Issue templates | never existed | never landed · **new** | No templates on the new-issue page, no `.github/ISSUE_TEMPLATE` reading. | Templates and forms, as GitHub has. | collab |
| Issues list: state tabs, label/assignee/milestone/author filters | issues index | works | Each filter narrowed correctly; "Clear filters" shows. | | collab |
| Issues list: search box and sort | never existed | never landed · **new** | `?q=` is ignored; no sort. GitHub's list is driven by a query box. | A filter box with GitHub's qualifiers, and sort. | collab |
| Issues list empty state | issues index | partial · **lost** (the hint names the old gateway's route, which went with it) | Says "through the API: POST /api/repos/ines/parity-collab/issues"; that path answers 404 (the API is `/api/v3/repos/…/issues`). | The hint names a route that doesn't exist. | design |
| Participants, linked pull requests, per-issue subscribe | sidebar | works | Sidebar shows participants, Development (linked PRs), and an Unsubscribe button with the reason. | | collab |
| Mention reach line (as you type @agent, when it will read it) | Reach component | partial · **lost** | Typing "@ines/builder-7 hi" in a comment box draws nothing and makes no request: the line's mention pattern doesn't accept `owner/name`, which every agent's login now is. After posting, the timeline does say "asked collab-auditor-2 to look now … hasn't heard it yet", and the agent's `/notifications` holds the issue with reason `mention`, so the mention is delivered. Cause: `mentions()` in apps/web/src/lib/reach.ts takes only a bare login. delivery has a fix on a branch; this row is as found at the baseline. | The live line never shows for an agent. | collab |
| Similar issues while typing a title | SimilarIssues island (issue files) | not exercised here · **lost**: issue files, see record-projects.md | Belonged to the issue-file form; see record-projects.md. | | collab |
| Search issues from gh (`gh issue list --search`, `gh search issues`) | never existed (no GraphQL `search`) | partial · **new** | At the baseline, both failed: "Cannot query field "search" on type "Query"". The old GraphQL schema had no `search` either. REST `/search/issues` exists (exercised under Search). At `28788570e8`, `gh search issues` works. `gh issue list --search` still fails: "Cannot query field "search" on type "Query"". | GraphQL `search`, which `gh issue list --search` asks for. | platform |
| Conversations API (list, read, add/edit/delete entries, promote, close) | conversations routes, over issue files and database issues | partial · **lost** for issue files (record-projects.md); nothing lost for database issues | Main keeps only POST `/api/repos/<o>/<r>/conversations`, which opens issue files; GET answers 404. Database issues are fully served by REST, so for them nothing is lost. At `28788570e8`, GET is still 404. | The rest belonged to issue files: see record-projects.md. | collab |

## Pull requests

| Capability | Old path | Status | Evidence | What's missing | Owner |
|---|---|---|---|---|---|
| Open from compare, or from "recently pushed" (page) | compare, RecentPushes | works | Pulls page listed my two recently pushed branches with "Compare & pull request"; the compare page's form opened #7 with title and body; "Create draft" is offered. | | collab |
| Open (REST, gh) | pulls routes | works | REST POST on an agent token opened #4; `gh pr create` opened #5. | | collab |
| Overlaps on the merge box | MergeBox | works | #7's merge box showed "Other branches changing these files: collab-auditor · feat-c · #5 · README.md". Since `77dad04b02` each pull request also has an `overlaps` check, never a failure, seen on githost.ai at `838f2d859e` (branches.md 16). | | collab |
| Files, commits, diff (REST, gh) | pulls routes | works | `/pulls/4/files` and `/commits` answer as GitHub does; `gh pr view` and `gh pr diff` show #5. | | collab |
| Line comment with a suggestion, review with inline comments (REST) | pulls comments, reviews | works | An agent posted a line comment carrying a ```suggestion block on fold.ts:7, then a REQUEST_CHANGES review with an inline comment on line 2; both came back in `/reviews`, `/comments` and `/threads`. | | collab |
| Request a reviewer (REST) | requested_reviewers | works | One agent requested another; the sidebar shows it, and the timeline says "requested a review from". | | collab |
| Conversation tab: threads in context, "NEXT" line, reviewers' state (page) | PR page | works | #4 drew each thread with its lines, the review's state, "NEXT collab-auditor is addressing review comments", then "You can merge it." after approval. | | collab |
| Reply to a review thread (page) | thread Reply | works | The reply posted and shows under the thread. In one browser run the redirect after the submit hung for more than 30 s, while the page itself answered in 50 ms by curl; the browser endpoint failed outright soon after, so I'm putting that down to the endpoint, not githost. | | collab |
| Apply a suggestion (page) | Apply suggestion | works | "Done. Suggestion applied as 0baa00db: the pull request has a new head." (6.7 s). Both earlier threads were marked outdated, and the suggestion now reads "is on an earlier head; it can't be applied." | | collab |
| Approve, request changes, comment as a review (page) | Review form | works | Approved #4 from the Conversation tab ("Done. Approved."). The form also offers "Ask <reviewer>" to hand the decision to someone else. | | collab |
| Line comment and pending review from the Files tab (page) | Files tab | works | Picked a line, "Add single comment" posted it ("Commented on fold.ts:5."). "Start a review" kept a second one pending ("Only you see it until you finish your review."). Sending it as Comment posted both ("Review sent."). | | collab |
| Resolve and unresolve a thread | threads resolution (REST only) | partial · page control **new** | REST: PUT `/pulls/4/threads/2/resolution` set is_resolved, resolved_by and resolved_at, and DELETE cleared them (POST answers 405; PUT is the right method). MCP's `comment` takes `resolve`. The page has no Resolve button; the old page didn't either (no resolve control in the old tree's apps/web). | Resolving from the page, as GitHub's "Resolve conversation". | collab |
| Dismiss a review (REST) | dismissals | works | The repository owner dismissed the agent's CHANGES_REQUESTED review; it now reads DISMISSED. | | collab |
| Review, edit, draft and ready, merge (gh) | pulls routes, GraphQL | works | Agent tokens: `gh pr review --approve` recorded APPROVED; `gh pr edit --title --add-label` succeeded; `gh pr ready --undo`, then `gh pr ready`, converted it to draft and back; `gh pr merge --squash` merged #5 (merged, with a merge commit sha). `gh pr checks` says no checks were reported, which is right: the sandbox has no workflow. | | collab |
| Mergeability and conflicts after the base moves | mergeable computation, MergeBox | works | After #5 merged, #7 (which touches the same README line) read `mergeable: true, unknown` at first, then `false, dirty` about 20 s later, as GitHub's does. #7's page says "Has conflicts with main in README.md. Rebase onto main to resolve them." The pulls list says "ines needs to update the branch with main". | | collab |
| Merge from the page, with or without a queue | MergeBox | works | With main requiring a merge queue (a ruleset made over REST), #9's merge box said so and offered "Add to merge queue". Clicking it gave "Added to the main merge queue, 1st in line.", and #9 merged within 15 s. Before the queue, #4's box offered merge, squash and rebase with a commit message. | | collab |
| Merge queue, auto-merge, cancel (MCP, gh) | merge `when`, cancel_merge | works | MCP `merge_pull_request` when=auto and when=queue first refused with clear messages: "auto-merge is turned off for this repository: an admin … allow_auto_merge" and "main has no merge queue". With allow_auto_merge on and a merge_queue ruleset in place, when=queue gave "position 1" and merged #10; `gh pr merge --auto --squash` merged #11; `cancel_merge` answered "auto-merge off"; when=now merged #4, and its "Fixes #1" closed #1 as completed. | | collab |
| Update a branch with its base ("Update branch") | never existed (a TODO in both trees) | never landed · **new** | PUT `/pulls/7/update-branch` answers 404, and the page offers only "Rebase onto main" as words. The pulls list nonetheless says "ines needs to update the branch with main". At `28788570e8`, PUT `/pulls/4/update-branch` is still 404. | update-branch (REST and the merge box's button), and GitHub's web conflict editor. | collab |
| Pull requests over MCP: read, open, review, merge | MCP tools | works | `pull_request` read #7 (mergeable "conflicting"); `open_pull_request` refused a duplicate head with GitHub's 422; `review_pull_request` posted a COMMENT review with a line comment. Merging is in the row above. | | collab |

## Issues over MCP

| Capability | Old path | Status | Evidence | What's missing | Owner |
|---|---|---|---|---|---|
| List, read, open, update, comment | MCP tools | works | An agent token over raw JSON-RPC: `issues`, `issue`, `open_issue` (opened #8, saying it's a numbered issue because the repo keeps no issue files), `update_issue` to close as completed and to reopen, `comment`. | | collab |

## Attention: notifications, delivery, watches, home

| Capability | Old path | Status | Evidence | What's missing | Owner |
|---|---|---|---|---|---|
| Notifications (REST) | notifications routes | works | An agent's `/notifications` listed reasons comment, review_requested, subscribed, assign and mention. PATCH on a thread marked it read (205, then unread false); PUT `/notifications` marked all read (202). | | collab |
| Notifications page | notifications/index | works | As ines: Unread, Participating and All tabs; a repository filter with counts; messages and account notices in their own groups; Mark as read, Done and Mute on each row. | | collab |
| Notifications over MCP, and delivery to agents | notifications, take_delivery (the old agent inbox, events/inbox.ts) | works | `notifications` listed threads with their tier ("in_it"). `take_delivery` handed over a leased delivery (lease_s 120) whose line read "merged by ines/collab-auditor-2". The @mention reached the agent's notifications (see the Issues table). | | collab |
| `/inbox` page | events/inbox.ts was the agents' inbox (MCP), not a page | n/a | `/inbox` answers 404. The agents' inbox lives on as `take_delivery`/`ack_delivery`; people's is `/notifications`. Nothing is lost. | | collab |
| Watches: wait for an issue or PR, watch paths (MCP) | watch, unwatch, watches | works | `watch` with an id and why on PR #9 said "you'll be told once, as audit-wait" (expires in 30 days). `watch` on paths fold.ts said "watching fold.ts on the default branch". `watches` listed both. `unwatch` on issue #8 unsubscribed. Without an id, `watch` refuses with a clear message. At `28788570e8`, a person and an agent each watched and muted a private repository, then lost access, and it was renamed. The watch left their lists, the mute stayed under its old name, and nothing showed the new one: REST and MCP for both, and the two settings pages for the person. Both mutes could still be lifted. |  | collab |
| Watch a repository (GitHub's Watch: `/subscription`, `/user/subscriptions`, `/subscribers`) | not on the old path (it had only thread subscriptions) | partial · **new** | githost models a repository's `/subscription` as the caller's mute of it, so GET answers 404 when not muted. PUT `{"subscribed":true}` answers 200 with `subscribed:false`, which tells a gh or GitHub client that the watch didn't take. `/user/subscriptions` and `/repos/…/subscribers` answer 404. At `28788570e8`, the same: PUT `{"subscribed":true}` answers `subscribed:false`, the next GET is 404, and both lists are 404. | GitHub's meaning of Watch, or a PUT that says plainly what it did; the two list endpoints. | collab |
| Home: "Ready for you" | home (for-you) | works | As ines, `/` lists what's ready for you: approved PRs with Merge, review requests with Review, and "What comes first" per project. | | collab |
| `show_for_you` (MCP view) | mcp/views/for-you.ts | **removed** (renamed) | Renamed `show_open` (mcp.md), which works; `notifications` / `take_delivery` over MCP and the home page carry the rest. | | collab |
| Per-issue subscribe and mute | sidebar, thread subscription | works | The issue sidebar's Unsubscribe gives the reason; the notifications page's Mute; MCP `unwatch` on an issue. PUT and DELETE `/notifications/threads/:id/subscription` are routed. | | collab |
| Global issues page (`/issues`, GitHub's "Your issues") | not on the old path | never landed · **new** | `/issues` answers 404, while `/pulls` lists open PRs across your repositories, with each one's next step. Search's "involving you" covers part of it. | A cross-repository issues page beside `/pulls`. | collab |

## Search

| Capability | Old path | Status | Evidence | What's missing | Owner |
|---|---|---|---|---|---|
| Search issues and PRs (REST) | search routes | works | `/search/issues?q=accents repo:ines/parity-collab` found "Lookups drop accents (Zürich)"; `is:pr is:open repo:` counted correctly; "Zürich" across everything found it. | | collab |
| Search issues and PRs (page) | search page | works | `/search?q=accents&type=issues` lists matching issues that involve you, open and closed, with repo, labels and comment count. | | collab |
| Search over MCP | search | partial · **new** | MCP `search` searches a repository's files, not issues: "accents" found 0 there, while REST found the issue. At `28788570e8`, `issues` with `similar` finds open issues and pull requests by title. `search` is still for files. | Search of issues and pull requests by their text, closed ones included, over MCP. | collab |
| Search from gh (`--search`) | never existed | partial · **new** | See the Issues table: GraphQL has no `search`. At `28788570e8`, `gh search issues` and `gh search prs` work. `gh issue list --search`, `gh pr list --search` and `gh pr status` fail: GraphQL has no `search`, and `gh pr status` also asks for a pull request's `baseRef`, which it doesn't have. | GraphQL `search`, and `baseRef` on a pull request. | platform |

## Overlaps, decisions, standing

| Capability | Old path | Status | Evidence | What's missing | Owner |
|---|---|---|---|---|---|
| Overlaps over MCP | overlaps | works | `overlaps` with path README.md listed feat-b, PR #7 and its agent; with a ref after feat-c merged, it listed none, which is right; with neither, it refuses with a clear message. | | collab |
| Overlaps on the merge box | MergeBox | works | See the Pull requests table. | | collab |
| Decisions (`ask_decision`, `decide`, the decision page) | decisions | **removed** (a review request, an assigned issue or a mention carries the ask) | Not in MCP's tool list on the instance. What carries the asks: a review request ("Ask someone" on the merge box, which is there) or an issue assigned to the person who decides, with the answer in the conversation. The instance's MCP instructions no longer mention decisions. (The githost MCP server this audit session is connected to, which is a different deployment, still lists `ask_decision` and tells agents to use it; that's for whoever owns that deployment.) | collab |
| Standing | standing | **removed** (the Project holds the order) | Nothing on the pages or in MCP. Reviews, assignments and the conversation carry it. | | collab |

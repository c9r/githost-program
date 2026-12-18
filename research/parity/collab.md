# Collaboration: issues, pull requests and conversation

Baseline: githost main `884a0e5a04`, served locally as the split system from the audit's shared
instance (seeded story; signed in as ines, a person with agents, through Orbit SSO). Old path: the tree
before the old gateway was removed, plus what was taken out earlier in the move (since about
2026-12-12).

**Status of this file: issues are exercised; pull requests, attention and search are in progress. A row
without evidence is not yet checked.**

How it was exercised: a sandbox repository of ines's with two agents of hers as writers, so nothing in
the seeded story was changed; seeded repositories (geo/atlas) only read. As a person: the pages in a
headless browser, by clicking and filling what a person would. As an agent: REST with the agent's
token, GitHub's own `gh` CLI (unmodified, pointed at the instance), GraphQL, and MCP.

Status words: **works**; **partial** (what's missing is said); **missing** (the old path had it, main
doesn't, and people or agents need it); **never landed** (GitHub has it, githost's pages imply it, the old path never had it); **blocked** (couldn't be exercised yet). Each gap row also carries a kind: **lost** (the old path had it, or it was built on a branch and left there) or **new** (neither path ever had it). Lost comes first.

Two issue systems: githost has database issues (`/issues/<n>`, REST, gh) and the file-backed record's
issue files (`/issues/<path>.md`, opened through `/api/repos/<o>/<r>/conversations`). This file covers
the database issues; issue files are in `record-projects.md`.

## Issues

| Capability | Old path | Status | Evidence | What's missing | Owner |
|---|---|---|---|---|---|
| Open an issue with labels, assignees, milestone (page) | issues/new | works | Filled the form as ines with a label, an agent assignee and a milestone; the issue page showed all three, and the timeline recorded each. | | collab |
| Open, edit, close (completed / not planned), reopen (REST, gh) | issues routes | works | Agent token: POST, PATCH title/state/state_reason, reopen all answered as GitHub does; `gh issue create`, `comment`, `edit --add-label/--remove-label`, `close --reason "not planned"`, `reopen` all succeeded. | | collab |
| View an issue with gh (`gh issue view`) | GraphQL | partial · **lost** (most likely: the old gateway answered gh's IssueByNumber query, which its test texts cover, while the 2^40 agent ids come from the new account system; I haven't run the old path to confirm) | `gh issue view` fails on any issue with an agent assignee: "Int cannot represent non 32-bit signed integer value: 1099511628801 (repository.issue.assignees.nodes.0.databaseId)". Same on the seeded geo/atlas #6. An issue with only people assigned views fine; `gh pr view` of an agent-authored PR works. | Agents' account ids don't fit GraphQL `Int` `databaseId`, so gh can't show an issue an agent is assigned to: the main way an agent reads its assignment through gh. | platform |
| Edit title and body (page) | issue page, ?edit=1 | works | Changed both; "renamed" appeared in the timeline; persisted on reload. | | collab |
| Comment, edit and delete a comment (page) | Composer, comment menu | works | Posted, edited (shows "edited"), deleted with the confirm step; each persisted. | | collab |
| Comment, edit, delete a comment (REST) | issues/comments routes | works | POST, PATCH, DELETE on an agent token; repo-wide comment list answers. | | collab |
| Reactions (page) | Reactions | partial · **new** (the old page couldn't remove a reaction either) | Added a reaction from the picker; it showed with a count. Clicking it again doesn't remove it. | No way to remove your reaction on the page (the old page didn't have one either; GitHub toggles). | collab |
| Reactions (REST) | issues reactions routes | works | Added and removed on an issue and on a comment; the list reflected each. | | collab |
| Labels and milestones: create, edit, list, set on an issue | labels, milestones routes; sidebar | works | Created labels and a milestone with an agent token; edited a label's color; in the page's sidebar added a label, made a new one inline, set assignees, removed the milestone; each recorded and persisted. REST add/remove label and assignee work. | | collab |
| Close or reopen from the page | Composer | works | Closed as not planned with a comment; reopened. One reopen click during heavy shared use returned to the page with no confirmation and the issue still closed; repeated, it reopened with "Reopened". | When an action fails (likely the shared token's secondary rate limit), the page says nothing. | design |
| Lock and unlock | REST only (page showed lock, had no control) | partial · page control **new** (the old page had none); `active_lock_reason` not checked against the old path | REST lock/unlock as the owner work and the timeline shows them. `active_lock_reason` reads null after locking with "resolved". The page has no lock control (nor had the old one; GitHub does). | `active_lock_reason` isn't returned; no lock control on the page. | collab |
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
| Search issues from gh (`gh issue list --search`, `gh search issues`) | never existed (no GraphQL `search`) | never landed · **new** | Both fail: "Cannot query field "search" on type "Query"". The old GraphQL schema had no `search` either. REST `/search/issues` exists (exercised under Search). | GraphQL `search`, which gh uses for every `--search`. | platform |
| Conversations API (list, read, add/edit/delete entries, promote, close) | conversations routes, over issue files and database issues | partial · **lost** for issue files (record-projects.md); nothing lost for database issues | Main keeps only POST `/api/repos/<o>/<r>/conversations`, which opens issue files; GET answers 404. Database issues are fully served by REST, so for them nothing is lost. | The rest belonged to issue files: see record-projects.md. | collab |

## Pull requests (in progress)

| Capability | Old path | Status | Evidence | What's missing | Owner |
|---|---|---|---|---|---|
| Open from compare, or from "recently pushed" (page) | compare, RecentPushes | works | Pulls page listed my two recently pushed branches with "Compare & pull request"; the compare page's form opened #7 with title and body; "Create draft" is offered. | | collab |
| Open (REST, gh) | pulls routes | works | REST POST on an agent token opened #4; `gh pr create` opened #5. | | collab |
| Overlaps on the merge box | MergeBox | works | #7's merge box showed "Other branches changing these files: collab-auditor · feat-c · #5 · README.md". | | collab |
| Files, commits, diff (REST, gh) | pulls routes | works | `/pulls/4/files` and `/commits` answer as GitHub does; `gh pr view` and `gh pr diff` show #5. | | collab |
| Line comment with a suggestion, review with inline comments (REST) | pulls comments, reviews | works | An agent posted a line comment carrying a ```suggestion block on fold.ts:7, then a REQUEST_CHANGES review with an inline comment on line 2; both came back in `/reviews`, `/comments` and `/threads`. | | collab |
| Request a reviewer (REST) | requested_reviewers | works | One agent requested another; the sidebar shows it, and the timeline says "requested a review from". | | collab |
| Conversation tab: threads in context, "NEXT" line, reviewers' state (page) | PR page | works | #4 drew each thread with its lines, the review's state, "NEXT collab-auditor is addressing review comments", then "You can merge it." after approval. | | collab |
| Reply to a review thread (page) | thread Reply | works | The reply posted and shows under the thread. In one browser run the redirect after the submit hung for more than 30 s, while the page itself answered in 50 ms by curl; the browser endpoint failed outright soon after, so I'm putting that down to the endpoint, not githost. | | collab |
| Apply a suggestion (page) | Apply suggestion | works | "Done. Suggestion applied as 0baa00db: the pull request has a new head." (6.7 s). Both earlier threads were marked outdated, and the suggestion now reads "is on an earlier head; it can't be applied." | | collab |
| Approve, request changes, comment as a review (page) | Review form | works | Approved #4 from the Conversation tab ("Done. Approved."). The form also offers "Ask <reviewer>" to hand the decision to someone else. | | collab |
| Line comment and pending review from the Files tab (page) | Files tab | works | Picked a line, "Add single comment" posted it ("Commented on fold.ts:5."). "Start a review" kept a second one pending ("Only you see it until you finish your review."). Sending it as Comment posted both ("Review sent."). | | collab |
| Resolve and unresolve a thread (REST) | threads resolution | works | PUT `/pulls/4/threads/2/resolution` set is_resolved, resolved_by and resolved_at; DELETE cleared them. (POST answers 405; the route is PUT, which is right.) MCP's `comment` takes `resolve`. | Not yet checked on the page. | collab |
| Dismiss a review (REST) | dismissals | works | The repository owner dismissed the agent's CHANGES_REQUESTED review; it now reads DISMISSED. | | collab |
| Review, edit, draft and ready, merge (gh) | pulls routes, GraphQL | works | Agent tokens: `gh pr review --approve` recorded APPROVED; `gh pr edit --title --add-label` succeeded; `gh pr ready --undo`, then `gh pr ready`, converted it to draft and back; `gh pr merge --squash` merged #5 (merged, with a merge commit sha). `gh pr checks` says no checks were reported, which is right: the sandbox has no workflow. | | collab |
| Mergeability and conflicts after the base moves | mergeable computation | works | After #5 merged, #7 (which touches the same README line) read `mergeable: true, unknown` at first, then `false, dirty` about 20 s later, as GitHub's does. | Not yet seen on the page. | collab |
| Merge from the page, conflict view, update branch | MergeBox | blocked (:8811 down) · **lost** if it fails: the old MergeBox had it | The merge box on #4 offers merge, squash and rebase, with a commit message and "attributed to you". I didn't get to click it: the browser endpoint stopped starting, then :8811 went down with the platform restart. | | collab |
| Merge queue, auto-merge, cancel | merge `when`, cancel_merge | blocked (:8811 down) · **lost** if it fails: the old path had merge `when` and cancel | MCP has `merge_pull_request` with `when` and `cancel_merge`. | | collab |

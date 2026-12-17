# Collaboration: issues, pull requests and conversation

Baseline: githost main `884a0e5a04`, served locally from the audit's shared instance (split system,
seeded story, signed in as ines with Orbit SSO). Old path: the tree before the old gateway was removed,
plus what was taken out earlier in the move (since about 2026-12-12).

Status is from exercising: through the page in a browser as a person, and through REST, GraphQL, gh
and MCP as an agent. Status words: **works**, **partial** (what's missing is said), **missing** (the
old path had it, main doesn't), **removed on purpose** (taken out by a recorded product decision; the
row says which, so the owner can judge whether that was right), **never landed**, **not exercised**
(and why).

_In progress: the inventory below is complete; rows are being exercised._

## Inventory (old path), to be exercised

Issues: list (state tabs, label/assignee/milestone/author filters, paging), new issue (labels,
assignees, milestone for triagers), issue page (edit title/body, comments edit/delete, reactions,
close completed / not planned, reopen, sidebar assignees/labels/milestone, type read-only, linked PRs,
participants, timeline with cross-references, lock shown), the @mention reach line, issue types (org
settings), labels and milestones (REST), sub-issues (REST/GraphQL), similar issues while typing.

Pull requests: list (repo and /pulls), new from compare and recent pushes, page header and whose-move,
edit, conversation with reviews and line threads, files view with line comments (single / start a
review), suggestions and apply, pending comments, review form (approve, request changes, ask someone,
comment, discard), draft / ready, merge box (methods, commit message, conflicts, overlaps, checks,
approve and run), merge queue (enqueue, dequeue, queue page), auto-merge, ask to rebase, close /
reopen, commits tab; REST threads/resolution, dismissals, requested reviewers, suggestions.

Conversation, notifications and attention: home ("for you": decisions asked of you, awaiting review,
ready to merge, in progress), /activity, /notifications (views, repo filter, read, done, mute, read
all, messages), message page and reply, new message, settings/notifications (devices, quiet hours,
mutes), watches (file/folder/repo/project buttons, settings/watching), conversations API, mentions.

Decisions and overlaps: ask_decision / decide / decision / record_reported_decision and the decision
page; decisions REST; overlaps (merge box and REST/MCP).

Search: /search involving-you tab with qualifiers, repo search issues and pulls tabs, REST
search/issues, MCP search.

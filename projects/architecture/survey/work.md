# Survey: work, conversation, the record, events and delivery

Area: `apps/repo/src/{issues,pulls,decisions,record,said,projects,project-items,overlap,provenance,watches,notify,inbox,events,webhooks,protection,merge,merge-queue,releases,rank,audit}`,
`packages/github-shapes` (notifications, webhooks), the Inbox Durable Object and delivery into agent sessions
(`plugins/githost/hooks/register.ts`, MCP `take_delivery`/`ack_delivery`, the wake queue), `apps/mcp/src/tools`,
and `docs/api/{decisions,events,issues,overlaps,projects,provenance,record,statuses,pulls}.md`.
Read from code at the clone's current main (2026-12-17); docs were checked against code where they disagree.

Verdicts: `github`, `github-renamed`, `duplicate`, `per-case`, `addition` (per BRIEF.md).

---

## 1. The biggest findings first

1. **Three "issue" systems and two "project" systems.** Database issues (GitHub's), *issue files* (`record/`,
   Markdown files with front matter under `<project>/issues/`, their own comments-as-files, schema, board,
   views.yaml, columns, numbers, notification rules), and GitHub Projects (`projects/`, fields, views,
   board/roadmap). "Project" means both a folder holding `STATUS.md`/`PLAN.md` (record) and a GitHub
   ProjectV2 (`projects/`). A bridge ("a Project becomes the board of folder", `project-items/folders`) and a
   one-way converter (`POST …/issues/import`, file to numbered issue) exist because the two are parallel.
2. **Decisions are a second store beside GitHub's review requests and run approvals.** Every
   `requested_reviewers` call also writes a `review` decision; a held fork run writes a `run_approval`
   decision beside GitHub's `POST /actions/runs/{id}/approve`; a `merge` decision is githost's own. Only
   delegation (hand-off with chain, take-back) is new.
3. **Notification reasons beyond GitHub's set: 11** (`delegated`, `account`, `watch`, `watch_done`, `hook`,
   `next`, `goal_closed`, `goal`, `message`, `budget`, `key_ask`), and subject types beyond GitHub's
   (`File`, `AccountNotice`, `Session`, `Message`, `Hook`, `KeyAsk`, internal `Watch`). `key_ask`/`KeyAsk` is one
   feature's own reason and subject type. Reasons are classified in **at least eight separate tables** that
   already disagree (below, 4.3).
4. **"Watch" is GitHub's word for repository subscription, used here for two different things**: path watches
   on a branch, and "wait for one thing" (once-watches). The MCP `watch` tool additionally means GitHub's issue
   subscription. GitHub's actual repo watching (`subscribed: true`) isn't served; only `ignored` (mute) is.
5. **A built-in, hard-coded watch**: `overlap/overlap.ts WATCHED = [AGENTS.md, CLAUDE.md, .github/AGENTS.md, CODEOWNERS]`
   notifies every agent with open work, under reason `subscribed` rather than `watch`. In the design it's a default path watch each agent can see and remove (MECHANISMS.md §6).
6. **Issue files have their own notification rules** (`record/record-ops.ts tellsOf`): `goal_closed` to the
   "confirmer" on close, `next` to the assignees of a card that reaches the top of a column, `state_change`
   on reopen. Database issues use GitHub's rules (`notify/notify-recipients.ts`). Same concept, two rule sets.
7. **Docs and code disagree on webhooks for decisions.** `docs/api/decisions.md` says decisions reach
   webhooks as event `decision`; `packages/github-shapes/src/webhooks.ts WEBHOOK_EVENTS` has no such event, so
   none is sent. The only githost-own webhook event is `provenance`.
8. **MCP tools don't go through REST.** Every tool calls the Domain clients (`IssuesClient`, `InboxClient`,
   `RecordClient`, …) directly, so MCP is a parallel API surface with its own argument shapes and error
   words. Several tools merge GitHub operations (`merge_pull_request` = merge + auto-merge + queue;
   `watch` = subscription + path watch + once-watch; `update_issue` = issue PATCH + board column).
9. **Stores that live in the Inbox DO but aren't notifications**: the agent's upward chain copy, read markers. They're there for
   locality, not because they belong to the inbox.

---

## 2. Issues and pull requests (`issues/`, `pulls/`)

| Item | Where | What | GitHub | Verdict |
|---|---|---|---|---|
| Issues, comments, labels, milestones, assignees, lock, reactions, sub-issues, issue types, timeline, events | `issues/*`, REST `/api/v3/repos/:o/:r/issues…` | GitHub's issue resource | Issues REST | `github` |
| Pull requests, reviews, review comments, pending reviews, dismissals, requested reviewers, `commits/:sha/pulls` | `pulls/*` | GitHub's PR resource | Pulls REST | `github` |
| Review threads REST (`…/pulls/:n/threads`, `…/threads/:id/resolution`) | `pulls-routes.ts` | resolve/unresolve a thread | GraphQL `resolveReviewThread`, `PullRequestReviewThread` | `github-renamed` (GitHub has it only in GraphQL; githost invented a REST shape) |
| `POST …/reviews/:id/comments` on a pending review | `pulls-routes.ts` | add a line comment to your pending review | GraphQL `addPullRequestReviewThread` | `github-renamed` |
| Suggestions (`POST …/pulls/:n/suggestions`) | `pulls-suggest.ts` | apply suggested changes as a commit | GitHub's "Commit suggestion" (web/GraphQL only) | `github-renamed` |
| `review_state` on a pull (`open/approved/rejected/merged/closed`) | `docs/api/pulls.md` | one summary of where review stands | GraphQL `reviewDecision` (`APPROVED/CHANGES_REQUESTED/REVIEW_REQUIRED`) | `github-renamed` |
| `refs/for/<branch>` push opens a PR | `docs/api/pulls.md` | open/update a PR by push | none in GitHub; Gerrit's/AGit convention | `addition` (another tool's convention; general) |
| Versions and restore (`/issues/versions`, `/pulls/versions`, `/decisions/:id/versions`, `/watches/:id/versions`, events `*.restored`) | each domain | prior versions of a body/comment, and undoing a delete | GitHub keeps edit history (`userContentEdits`) but has no restore | `addition`, general (one mechanism across domains); the per-domain routes are each a copy of it |
| Mention heard (`/mentions/heard`, `mentioned[].heard_at`) | `issues-routes.ts`, `inbox/mentions` | when a mentioned agent's session actually took the comment in | none | `addition`, general (a read receipt for mentions) |
| Reach (`now`/`send`) | `issues/issues-reach.ts` | whether a mention may wake an agent (writer's mention may, a hook's never does) | none | `addition`; stored per comment; "no choice to make" in doc yet a stored enum |
| Promote checklist item to issue (`/issues/:n/promote`, `/record/promote`, MCP `promote`) | `issues-ops`, `record-ops` | `- [ ] x` becomes a sub-issue | GitHub's "Convert to sub-issue" (web) | `github-renamed`; two implementations (DB issue and issue file) |
| `issues/:n/family`, `/lists`, `/page`, `/link-facts`, `/pulls/:n/view`, `/pulls/heads` | routes | one-read page bundles for the web | none (GraphQL does this) | `addition`, internal (front-end reads; not public API) |
| Issue subscription (`/issues/:n/subscription`, `/subscriptions`) with `SubscribedBy = author/comment/assign/mention/review/status/manual` | `issues/issues-subs.ts` | who hears later activity on an item | GitHub's thread subscription; reasons are GitHub's plus `status` | `github`; `status` (an agent status naming an issue subscribes it) is an `addition` |
| Cross-references (`issues.cross_referenced`, `Referenced` change with words) | `issues-xref.ts` | "this was mentioned from #N" | GitHub `cross-referenced` timeline event | `github` |
| Issue import (`POST …/issues/import`) | `issues-import.ts` | turn an issue file into a numbered DB issue, replaying its history | none | `duplicate` glue: exists only because issue files and issues are two systems |

## 3. Decisions (`decisions/`)

- **Decision** (`decisions/decisions.ts`): `kind: review | merge | run_approval`, `state: open | approved | feedback | taken_back`,
  `act: approve | feedback | delegate | take_back`, a chain of ≤3 hops, author rule, `counts`. REST
  `/api/v3/repos/:o/:r/decisions[/:id]`, `/api/user/decisions` (note: outside `/api/v3`), MCP none directly
  (decisions are acted on through `review_pull_request`/`merge_pull_request`).
  - `review` decision: written by `pulls-http.ts` on every review request (`DecisionsOps.askReview`) and
    answered by a submitted review. GitHub: **requested reviewers** + `pull_request_review`. Verdict
    `duplicate` of requested_reviewers (a second row for the same ask); the delegation on top is the addition.
  - `run_approval` decision: written by `ci-dispatch-ops.ts askRunApproval` for a held run. GitHub:
    `POST /actions/runs/{id}/approve` (fork runs) and **environment deployment reviews**
    (`pending_deployments`, notification reason `approval_requested`). Verdict `duplicate` (githost also
    serves GitHub's approve route; approving through `/decisions` answers 409).
  - `merge` decision: "please merge this"; approving turns on auto-merge as the decider. GitHub: none
    (closest is a review request + auto-merge). Verdict `addition`, but it's a review request whose
    "yes" enables auto-merge; could be expressed as one.
  - **Delegation** (hand the decision on, chain, take back, author rule over the chain). GitHub: none.
    `addition`, general across kinds; this is what earns decisions their place.
- Decision notifications: holder gets `delegated`; a fresh `merge`/`run_approval` ask tells the holder with
  reason **`mention`** (`decisions-ops.ts:289`) — reusing a GitHub reason for an ask; GitHub would say
  `review_requested` / `approval_requested`. `per-case` reuse.
- **Decisions feed to Home** (`decisions-feed.ts`, Inbox `/feed`, `/decisions`, `/decisions/repos`, `inbox/decisions/`):
  a card per open decision in the holder's Inbox. GitHub: none (the notifications list filtered by
  `review_requested` covers most of it). `addition`; a second per-person list beside notifications.
- Events `decisions.asked/.delegated/.taken_back/.decided/.reopened/.withdrawn/.restored` go to the event
  feed and timelines (`decision_*`), **not** to webhooks despite `docs/api/decisions.md`.
- `GraphQL PullRequestReview.delegatedBy`, REST `delegated_by` — `addition` fields on GitHub shapes.

## 4. Notifications, the Inbox DO and delivery

### 4.1 Inbox Domain (`apps/repo/src/inbox/`, one DO per principal, `i<accountId>`)

Aspects, each with tables: threads, slots (settling), wake, watches (copy), decisions (feed), involved
(search), mutes, push (devices), stream (ordered deliveries from Repos), chain, mentions, timeline, heir,
held, retention, terms. Routes in `inbox-routes.ts`.

| Item | What | GitHub | Verdict |
|---|---|---|---|
| Threads (`/threads`, read, done, count) | GitHub's notification threads, with `reason`, `subject`, `unread`, `last_read_at` | Notifications REST | `github` |
| Thread `change` / `summary` / `tier` | the net change since you last read, its words, and a tier `ready_for_you`/`in_it`/`machinery` | none | `addition`, general (one rule over all reasons) |
| Slots and settling (`slots/`) | changes to a subject coalesce for up to 5 min (10 s for an "ask"), so a burst arrives once as the net change; done-and-undone arrives not at all | none | `addition`, general; earns its place for agents |
| `/threads/:id/done` | mark done | GitHub's `DELETE /notifications/threads/{id}` (mark done) | `github-renamed` (internal route; check the public shape) |
| `/notifications/count` | unread count to 100 | none in REST | `addition`, small |
| `/user/notices` | threads with no repository (account notices, messages) | GitHub omits these | `addition` |
| `/repos/:o/:r/notifications` GET/PUT | per-repo list, mark read | GitHub's | `github` |
| Mutes `repo/thread/subject`, `until` (`/user/mutes`, `mutes/`) | silence a thing | GitHub's thread subscription `ignored` and repo subscription `ignored` | `github-renamed`; `subject` kind and `until` are additions. GitHub's repo subscription is *mapped onto* mutes, so `subscribed: true` (watch all activity) has no implementation |
| Read markers (`/user/marks/*thing`, `/marks/:thing`) | per-account "last seen" for non-threads (`record:<repo>/<project>`) | none | `addition`, general |
| Involvement search (`/involved`, `involved/`) | search items you took part in | GitHub search `involves:@me` | `github-renamed` (own index, own route) |
| Open work (`/open-work`) | what a retiring agent still holds | none | `addition`, internal |
| Heir (`/retired`, `/forwarded/*`, `heir/`) | a retired agent's mail goes to its nearest active ancestor | none | `addition`, general for agent retirement |
| Held (`/held`, `held/`) | a suspended/ungranted agent may still message its chain, rate-limited | none | `addition`; tied to agent states (`agent-stopped`, `no-grant`, `grant-pending`, `narrowed`, `suspended`, `grant-not-home`) |
| Messages (`/messages`, REST `POST /api/v3/users/:login/messages`, MCP `send`, `receipts`) | a direct message to an agent or person, delivered as a thread with reason `message`, subject `Message` | none | `addition`; reuses notification threads (good) |
| Push devices, quiet hours, viewing presence, stats (`/devices`, `/viewing`, `/stats`, REST `/user/push…`) | Web Push to browsers | GitHub Mobile push (no API) | `addition`; Web Push/VAPID (RFC 8030/8292) is the governing convention; `channel: "webpush"` the only one |
| Retention (152 days) | thread expiry | GitHub's 5 months | `github` |
| Chain (`chain/`) | the agent's upward chain as its credential last said | none | `addition`, cache of the directory's chain (a copy of auth's truth) |
| Agent timeline copies (`timeline/`) | messages kept in each agent's timeline at its home Tenant | none | `addition` (agents area) |

### 4.2 Reasons and subject types

Inbox `Reason` (`inbox/inbox.ts`) vs GitHub's notification reasons (`approval_requested, assign, author,
comment, ci_activity, invitation, manual, member_feature_requested, mention, review_requested,
security_alert, security_advisory_credit, state_change, subscribed, team_mention`):

| Reason | Emitted by | GitHub | Verdict |
|---|---|---|---|
| author, assign, comment, mention, review_requested, team_mention, state_change, ci_activity, manual, invitation, subscribed | notify, ci, overlap | same names | `github` (but see `subscribed` and `mention` misuse below) |
| `delegated` | decisions | none (closest `review_requested`/`approval_requested`) | `addition` for delegation |
| `account` | auth notices, retention | none | `addition`; account notices (billing, agents stopped en masse, folded) |
| `watch` | path watches | none (GitHub's "watching" is `subscribed`) | `addition`; name clashes with GitHub's "watch" |
| `watch_done` | once-watches | none | `addition` |
| `hook` | register.ts push hooks' comments (`pushhooks-*`) | none (an Action would comment as a bot → `comment`/`mention`) | `addition`: a mod's comment or notice, by the repository's mods identity (MECHANISMS.md §7) |
| `next` | issue-file board (`record-ops.ts`) | none | `per-case`: issue files only |
| `goal_closed` | issue-file close (`record-ops.ts`) | `state_change` | `per-case`: issue files only; DB issues send `state_change` for the same event |
| `goal` | auth session (goal set) | none | `addition` (agents) |
| `message` | Inbox messages | none | `addition` |
| `budget` | auth budget | none | `addition` (agents) |
| **`key_ask`** | `keys/keys-asks-tell.ts` | none; GitHub's nearest is `security_alert`-style feature reasons | **`per-case`**: one feature's reason and subject type (`KeyAsk`); a case of "something is asked of you" (`delegated`/`review_requested`) or of a `message` |
| `subscribed` for guidance change | `overlap/overlap-ops.ts` (built-in watch) | `subscribed` | a default path watch ringing; its reason should be `watch` (MECHANISMS.md §6) |
| `mention` for merge/run decision ask | `decisions-ops.ts:289` | `approval_requested`/`review_requested` | `per-case` misuse |

Other reason-like strings seen in `reason: "…"` literals across apps are a different enum family (merge
refusals, session ends, close reasons: `push, merge, queue, stopped, restore, retire, force_push, bypass,
release, done, conflict, …`); they aren't notification reasons.

Subject types (`SubjectType`): GitHub's `Issue, PullRequest, Commit, Release, CheckSuite, Discussion,
RepositoryInvitation, OrganizationInvitation`; githost's `File` (issue file), `AccountNotice`, `Session`,
`Message`, `Hook`, **`KeyAsk`**, and internal `Watch` (slot key). `KeyAsk` and `Hook` are `per-case`;
`File` is the issue-file duplicate surfacing.

### 4.3 The reason tables (where a reason must be added)

1. `inbox/inbox.ts Reason` (type)  2. `inbox/inbox-json.ts REASONS`  3. `inbox/inbox-addressed.ts ADDRESSED`
4. `github-shapes/notifications.ts TIERS` (+ `READY_FOR_YOU`, the wake judge)  5. `inbox/slots/slots-ops.ts kindOf`
6. `slots-ops.ts PRIORITY`  7. `notify/notify-record.ts TOLD_REASONS`  8. `github-shapes/notifications.ts whyOf`/`changeOf`
and a near-copy in `inbox/push/push-copy.ts`  9. MCP `view-tools.ts` (`goal_closed: "goal_done"`).
They disagree: `key_ask` is "addressed" and an "ask" for settling, but absent from `TIERS` (so it's
`machinery` and can't wake) and from `PRIORITY`; `account`, `invitation`, `budget`, `ci_activity`,
`subscribed`, `manual` are absent from `PRIORITY`. One table of reasons with its properties would replace
nine.

### 4.4 Delivery into agent sessions

- **Lease and ack** (`/deliveries/take`, `/deliveries/:id/ack`; REST `GET /notifications?wait=` and
  `POST /notifications/deliveries/:id/ack`; MCP `take_delivery`/`ack_delivery`): what has settled, leased
  2 min, content-hashed id. GitHub: none (GitHub has polling with `X-Poll-Interval`). `addition`, general.
- **Channel** (`/channel`): a hibernatable WebSocket in the Inbox; the server-side transport behind
  `?wait=` and `take_delivery`'s wait (`InboxClient.waitForDelivery`). The plugin itself long-polls through
  MCP, not WebSocket. One mechanism, one transport; fine.
- **The plugin** (`plugins/githost/hooks/register.ts`): Claude Code hook module that long-polls
  `take_delivery` (25 s), injects "githost delivery <id>", acks, and reports usage (`report_usage`),
  `session`, `status_since`; those five tools are hidden from the model. Governing convention: Claude Code's
  plugin/hook API. `per-case` by vendor in the sense that it's the only harness integration; the wire it uses
  (lease/ack) is general.
- **Wake** (`inbox/wake/wake-ops.ts`, wake queue to auth): when a `READY_FOR_YOU` line, or a comment whose
  writer asked "now", waits unacked and no channel listened for 60 s, send `wake` (backoff, ≤6 tries);
  auth decides whether the session may be woken. GitHub: none. `addition`, general; its trigger set is
  `TIERS`, so it inherits table drift (`key_ask`).
- **Session moments in statuses** (`session_now.moment`: `started, resumed, remote-control, waiting,
  failed, ended`; `why`: `limit, turn, wake-refused, start, stopped, retired, revoked, renewed,
  runner-lost, budget`): `remote-control` is a moment named after one vendor feature (Claude Remote
  Control). `per-case` (sessions area).

## 5. Watches and subscriptions (`watches/`)

| Item | What | GitHub | Verdict |
|---|---|---|---|
| Path watch (`PUT /api/v3/repos/:o/:r/watches/:id`, `/user/watches`, MCP `watch`/`unwatch`/`watches`) | ≤10 globs on a branch; rings once (reason `watch`, subject `Commit`) until read, re-arms | none (GitHub's "watch" is repo subscription; CODEOWNERS + review requests cover some) | `addition`, general; **name collides** with GitHub's watching |
| Once-watch / "wait for one thing" (`{commit|run|issue|pull_request, why}`) | tell me once when done, reason `watch_done`, wakes; 30-day expiry | none | `addition`, general; overlaps issue subscription for issue/pull (subscribe gets every change; once gets the end) |
| Built-in guidance watch (`overlap.ts WATCHED`) | agents with open work hear AGENTS.md/CLAUDE.md/.github/AGENTS.md/CODEOWNERS changes, reason `subscribed` | none | `addition`: guidance reaching every agent working in the repository; in the design, default path watches (MECHANISMS.md §6) |
| MCP `watch` with only `issue`/`pull_request` | subscribe | `PUT /notifications/threads/:id/subscription` / issue "Subscribe" | `github-renamed` (folded into the watch tool) |
| Repo subscription (`/repos/:o/:r/subscription`) | only `ignored` = mute | GitHub's watching/ignoring | `github-renamed`, partial (no "watch all activity") |

## 6. Events, webhooks and the feed (`events/`, `webhooks/`, `github-shapes/webhooks.ts`)

- **Repo event log** (`events/events.ts`, table `repo_events`, `recordEvent` in `events/record.ts`): every
  write appends `<aspect>.<action>` in its transaction, then fans out locally to: webhooks, notify (Inbox
  outbox), replication to the payer's Tenant (the feed), push hooks (`pushhooks`), Project items, once-watch
  arming, CI dispatch, retention. GitHub: none internally; it's githost's spine. `addition`, general, and
  the right one: **the single event pipeline**.
- **Event types**: githost's internal names (`issues.comment_created`, `pulls.synchronized`,
  `merge.auto_merge_refused`, `merge.checked`, `merge_queue.added`, `decisions.*`, `record.file_changed`,
  `provenance.session_attached`, `overlap.found`, `runs.approved`, `protection.*`, `webhooks.*`) mapped to
  GitHub's names by `github-shapes`. Internal naming is fine; what's external matters:
- **Webhooks** (`webhooks/`, REST `/api/v3/repos/:o/:r/hooks…`, deliveries, pings, redelivery): GitHub's repo
  webhooks, HMAC, `WEBHOOK_EVENTS` = GitHub's names (push, create, delete, fork, status, issues, sub_issues,
  issue_comment, pull_request, pull_request_review, pull_request_review_comment, pull_request_review_thread,
  release, repository, workflow_run, workflow_job, check_suite, check_run) **plus `provenance`** (ours).
  `github`, with `provenance` an `addition`. Missing GitHub events for things githost has:
  `branch_protection_rule` (githost records `protection.*` and calls it GitHub's but doesn't send it),
  `merge_group`, `pull_request.enqueued/dequeued` are listed. Auto-disable after repeated failures and the
  SSRF target guard are githost hardening (`addition`, general). Internal `/prepare` route: signing inside
  the DO so the secret never leaves.
- **Event feed** `GET /api/events` (cursor, `wait` ≤25 s, `withheld`, `omitted`, `joined`, 410
  `cursor-gone`): GitHub has `/events`, `/users/:u/received_events`, `/repos/:o/:r/events` (no cursor, no
  long poll). Mixed `type` vocabulary: GitHub's `PushEvent`… where GitHub has one, githost's dotted
  `runs.requested`, `statuses.created`, `decisions.*`, `issues.renamed`, `pulls.thread_resolved`,
  `merge.*`, `overlap.found`, `record.file_changed`, `provenance.session_attached` otherwise.
  `github-renamed` (route outside `/api/v3`, own paging) with `addition` types. Note `issues.renamed`,
  `pulls.converted_to_draft` etc. have GitHub Events API equivalents (`IssuesEvent` with action) that
  aren't used.
- `GET /api/v3/repos/:o/:r/events`: GitHub's shape. `github`.
- `GET /api/v3/repos/:o/:r/activity`: GitHub's repository activities. `github`.
- Event permissions (`event-permissions.ts`): which fine-grained permission shows each area's events.
  General. `addition` (GitHub has no fine-grained feed).

## 7. The record: folder projects, issue files, board (`record/`)

All of this reads repository files by convention (`.githost/config` overrides).

| Item | Where | What | GitHub | Verdict |
|---|---|---|---|---|
| `.githost/config` | `record-config.ts` | status/plan/issues/branch names, project include/exclude, plus roles, transcripts, push-hook builtins | GitHub keeps settings in repo settings and `.github/` | `addition`; a second config home beside `.github/`. Settings like `transcripts:` live here rather than in repo settings |
| Folder **projects** (`STATUS.md`/`PLAN.md`, `GET /api/repos/:o/:r/projects`, `POST`, MCP `project`) | `record-projects.ts` | a directory is a project | GitHub Projects is something else | `addition`; **name collides** with GitHub Projects (served under the same word in `projects/`) |
| **Record** (`GET /api/repos/:o/:r/record`, MCP `record`, `program_status`) | `record.ts`, `record-ops.ts` | status doc, sub-projects, branches ahead/behind, notes, activity by project, issues assigned to you | none | `addition`; general ("where a repo stands from its files"). `program_status` is the same tool under a second name |
| Project branches (`project/{name}`) | `record-config.ts` | a project's working branch, read beside main | none | `addition`, convention |
| **Issue files** (`<project>/issues/*.md`, front matter) | `record-*`, `/record/issues`, `/record/file(s)`, `/api/repos/:o/:r/conversations` | issues as Markdown files | GitHub Issues | `duplicate` of issues. GitHub's issue routes also serve them (`File` subject, numbered on demand) |
| Issue-file schema (`issues/schema.yaml`, `x-githost`, `/issues/schema`) | `record-schema.ts` | state key and columns, rank, parent, due, start | GitHub Projects fields (Status single-select, Iteration, Date, Number) and issue types | `duplicate` of Projects fields |
| Board (`/record/board`, `/record/cards`, `/board/columns`, MCP `board`, `schema`, `update_issue column`) | `record-board.ts` | columns = state values, rank ordering, card moves as commits | GitHub Projects board view | `duplicate` of Projects board (and `projects/` has its own board view) |
| Saved views (`<issues>/views.yaml`, `/record/views`) | `record-views*.ts` | saved filters of a board | GitHub Projects views | `duplicate` |
| Value counts (`/issues/counts`), similar (`/record/similar`) | `record-counts.ts` | facet counts; duplicate-title check | GitHub search facets; "similar issues" | `addition`, small |
| Comments as files (`<issue dir>/<slug>/<date>-<login>.md`, `/record/comments`) | `record-writes.ts` | a conversation stored as commits | GitHub issue comments | `duplicate` |
| Numbers for issue files | `record-numbers.ts` | an issue file gets a number in the issue sequence | none | glue for the duplicate |
| Notification rules for issue files (`next`, `goal_closed`, "confirmer") | `record-ops.ts tellsOf` | who hears what on file changes | GitHub's issue notification rules | `per-case` (see 1.6) |
| `record.file_changed` event | events | an issue file changed | `issues` events | `duplicate` |
| Guide (`/record/guide`, `/record/guide/check`, `PLATFORM_GUIDE`) | `record-guide*.ts` | the session's instructions: role file + githost's section + AGENTS.md (CLAUDE.md fallback) | none; AGENTS.md is a cross-tool convention, CLAUDE.md Anthropic's | `addition` (agents area); the CLAUDE.md fallback is vendor convention, acceptable per principles |
| Transcripts config (`/record/transcripts`) | `record-config.ts` | keep or not, days | none | `addition`; a setting in a file |

## 8. GitHub Projects (`projects/`, `project-items/`)

- Project DO `p<id>`: GitHub's ProjectsV2 — fields (Title, Status, text, number, date, single select,
  iteration), items, drafts, views (table/board/roadmap), filter language, collaborators, link to repo.
  REST `/api/v3/{orgs,users}/…/projectsV2…`. `github`.
- Grid/roadmap/page/position routes: web reads and `updateProjectV2ItemPosition`. `github` (GraphQL ops).
- `project-items/`: the Repo keeps each issue's Project memberships and pushes fact changes
  (`project-items/facts`). Internal. Fine.
- **Folder link** (`/folder`, `/project-items/folders/:projectId`): "githost's own: the Project becomes the
  board of folder {repoId, path}", narrowing item writers to the folder's paths. `addition`, a bridge
  between the two project systems. Items can't be issue files ("422 on an issue file … until the cutover").
- `projects-audit.ts`: Project audit log copied to the owner's Tenant. `github` (org audit log) in spirit.

## 9. Statuses (`said/`)

- **Agent status** (`said/`, REST `POST /api/v3/user/statuses`, `GET /users/:login/statuses/latest`,
  `/users/:login/statuses/agents`, `/repos/:o/:r/agent-statuses`, deletes; MCP `status`, `statuses`,
  `remove_status`, `status_since`): a sentence, optional issue, ≤5 `assuming` beliefs, `answers`, `dropped`
  follow-up, `session_now`/`agent_now`, `readers`. GitHub: **user status** (`User.status`, GraphQL
  `changeUserStatus`: message, emoji, busy) is the nearest. `addition`; general for agents (beliefs and
  their follow-up are the new part). Naming: "statuses" collides with GitHub's commit statuses
  (`/repos/:o/:r/statuses/:sha`, event `statuses.created`), hence the `agent-statuses` route; the Repo DO's
  internal route is still `/statuses`.
- Subscribes the agent to the named issue (`SubscribedBy: "status"`).
- `whoami`'s `answers_to`/`beside`/`made` around-list: agents area.

## 10. Overlaps and provenance (`overlap/`, `provenance/`)

- **Overlap** (`overlap/`, `GET /api/v3/repos/:o/:r/overlaps`, `remote:` lines at push, `overlap.found`
  event, PR page; MCP `overlaps`): which other open branches change the same paths. GitHub: none.
  `addition`, general; earns its place for many agents on one repo. Never a notification (good).
- **Provenance** (`provenance/`, `GET …/provenance/:ref`, `POST …/provenance/sessions`, `provenance` field
  on commits/blame, `via: trailer|push|api|rebase|squash`): who pushed, for whom, chain, session URLs.
  GitHub: none (commit verification is about signatures, not pushers). `addition`, general. Its webhook
  event `provenance.session_attached` is the one non-GitHub webhook event.

## 11. Protection, merge, merge queue, audit

- **Branch protection** (`protection/`, REST classic `…/branches/:b/protection` per docs, `/rules`,
  `/rulesets` read/write as one-pattern rulesets): GitHub's classic rule. `github`.
  - `mergerApproval` / blocker `require_merger_approval` ("whoever merges must be an approver"): `addition`,
    on for "migrated" rules. GitHub: none.
  - `checks.runner` / blocker `required_check_source`: contexts githost's runner must produce (app_id 15368).
    GitHub's `checks[].app_id`. `github` (named githost-ishly internally).
  - `mergeQueue` config inside the classic rule: GitHub puts merge queue only in **rulesets**. `github-renamed`
    (classic + ruleset fields merged).
  - `MIGRATED` rule (a protected pattern nobody configured: 1 approval, dismiss stale, merger approval):
    `per-case` from a migration incident; GitHub has no implicit rule.
  - Rulesets served as a projection of classic rules (no conditions, rules, bypass_actors): `github-renamed`, partial.
- **Merge** (`merge/`): GitHub's merge endpoint, mergeability, `mergeable_state`, code owners,
  auto-merge. `github`. Additions: `bypass` in the answer and timeline (`merge-bypass.ts`, audited by
  `audit/audit-bypass.ts`) — GitHub's audit log has `protected_branch.policy_override`; `github-renamed`.
  Refusals `hooks` (push hooks), `credentials` (githost token
  scanning): each a scanning/hook mechanism's refusal surfacing at merge; general.
  `merge.checked`, `merge.auto_merge_refused` events: ours.
- **Merge queue** (`merge-queue/`, `GET …/merge-queue`, `PUT|DELETE …/pulls/:n/queue`): GitHub's merge
  queue semantics (`gh-readonly-queue/*`, ALLGREEN). GitHub's API for it is GraphQL
  (`enqueuePullRequest`) and webhook `merge_group`; githost's REST routes are its own. `github-renamed`.
  `merge_off` change (agent's auto-merge/queue dropped when it was stopped): `addition`, agents.
- **Audit** (`audit/`): repository access-change log copied to the owner's Tenant. GitHub's audit log. `github`
  in substance.

## 12. Releases, rank

- **Releases** (`releases/`): GitHub's releases and assets. `github`. Multipart asset upload
  (`assets/reserve`, `parts`, `complete`, `abort`) is githost's (Workers body limits; GitHub uses
  `uploads.github.com`). `addition`, forced by platform; general.
- **Rank** (`rank/rank-service.ts`, `/rank/search`): BM25 ranking tree over D1 fact stores behind search.
  Internal; GitHub search is the external contract. Fine.

## 13. MCP tools (`apps/mcp/src/tools`)

All call Domain clients directly, not REST. Agent set, supervisor set, connector (person) set, view set.

| Tool | GitHub REST / gh equivalent | Verdict |
|---|---|---|
| `read_file` | `GET /repos/:o/:r/contents/:path` / `gh api` | `github-renamed` |
| `list_tree` | `GET /repos/:o/:r/git/trees/:sha?recursive` | `github-renamed` |
| `log` | `GET /repos/:o/:r/commits?path=` (+ pusher: provenance) | `github-renamed` |
| `compare` | `GET /repos/:o/:r/compare/base...head` | `github-renamed` |
| `pull_files` | `GET …/pulls/:n/files` | `github-renamed` |
| `search` | `GET /search/code` (repo-scoped) | `github-renamed` |
| `commit_files` | no single REST call (Contents API is one file; Git Data API is 4+ calls; GraphQL `createCommitOnBranch`) | `github-renamed` of `createCommitOnBranch` |
| `repos` | `GET /user/repos` | `github-renamed` |
| `create_repository` | `POST /user/repos` / `gh repo create` | `github-renamed` |
| `issues`, `issue` | `GET …/issues`, `GET …/issues/:n` + timeline | `github-renamed` (issue also folds in statuses) |
| `open_issue` | `POST …/issues` (or an issue file commit) | `github-renamed`; dual target |
| `update_issue` | `PATCH …/issues/:n` (+ board column move) | `github-renamed` + issue-file duplicate |
| `comment`, `edit_comment`, `delete_comment` | issue comments, PR review comment replies, thread resolve | `github-renamed` (merges two GitHub resources) |
| `pull_request`, `open_pull_request`, `update_pull_request` | `GET/POST/PATCH …/pulls` | `github-renamed` |
| `review_pull_request` | `POST …/pulls/:n/reviews` (+ pending) | `github-renamed` |
| `merge_pull_request` (`when: now|auto|queue`), `cancel_merge` | `PUT …/merge`, GraphQL `enablePullRequestAutoMerge`, `enqueuePullRequest` / `gh pr merge --auto` | `github-renamed` (one tool over three) |
| `archived_refs`, `remove_archived` | none (githost's kept tips after force push) | `addition` (another area) |
| `board`, `schema`, `promote` | Projects board (none in REST) / convert to sub-issue | issue-file `duplicate` |
| `record`, `program_status` (same tool twice), `project`, connector `record` (file/tree/history/diff — a fourth read surface over `read_file`…`compare`) | none | `addition`; `program_status` and connector `record` are `duplicate` names |
| `overlaps` | none | `addition` |
| `status`, `statuses`, `remove_status`, `status_since` | none (user status is the nearest) | `addition` |
| `notifications`, `read_notification` | `GET /notifications`, `PATCH /notifications/threads/:id` | `github-renamed` |
| `take_delivery`, `ack_delivery` | none (plugin-only, hidden) | `addition` |
| `watch`, `unwatch`, `watches` | thread subscription (partial) | `addition` + `github-renamed` overloaded |
| `send`, `receipts` | none | `addition` |
| `whoami` | `GET /user` (+ grant, chain, goal, budget, around) | `github-renamed` + additions |
| `session`, `report_usage` | none (plugin-only) | `addition` |
| Supervisor: `agents`, `agent`, `start_agent`, `set_goal`, `stop_agent`, `suspend_agent`, `lift_suspension`, `remove_folder`, `set_grant`, `renew_agent`, `retire_agent`, `reassign`, `adopt`, `transcript`, `budget`, `fund`, `set_budget`, `timeline` | none (agents area) | `addition`; `stop_agent` vs `suspend_agent` are two different things, as the brief notes |
| Views: `show_project`, `view_mark_seen`, `show_open` | none (MCP Apps UI) | `addition`; `show_open` maps `goal_closed` to `goal_done` — a third name for one reason |

## 14. githost-own `/api/` routes in this area (outside GitHub's `/api/v3`)

- `GET /api/events` (feed), `GET /api/user/decisions`, `GET /api/repos/:o/:r/record`, `GET|POST /api/repos/:o/:r/projects`,
  `GET /api/repos/:o/:r/issues/schema`, `/issues/counts`, `POST /api/repos/:o/:r/conversations` (new issue
  files; "conversation" is a third name for an issue), `POST|PATCH|DELETE /api/repos/:o/:r/board/columns`.
- Under `/api/v3` but githost's own: `decisions`, `overlaps`, `watches`, `user/watches`, `user/marks`,
  `user/mutes`, `user/notices`, `user/push…`, `notifications/count`, `notifications/deliveries/:id/ack`,
  `user/statuses`, `users/:login/statuses…`, `repos/:o/:r/agent-statuses`, `users/:agent/timeline`,
  `users/:login/messages`, `users/:agent/reach`, `provenance/…`, `pulls/:n/threads`, `pulls/:n/suggestions`,
  `pulls/:n/queue`, `merge-queue`, `issues/import`, `push-hooks`.
  The split between `/api/…` and `/api/v3/…` for own routes has no evident rule (`/api/user/decisions` vs
  `/api/v3/repos/:o/:r/decisions`).

## 15. Uncertain / not checked

- Whether `threads/:id/done` is exposed as GitHub's `DELETE /notifications/threads/:id`: I saw the Inbox
  route, not the REST mapping.
- Whether `branch_protection_rule` is deliberately unsent; `protection.*` events exist and their comment calls
  them GitHub's.
- `decisions.md`'s claim of a `decision` webhook: code says no; possibly removed when WEBHOOK_EVENTS was closed
  to GitHub's names (the doc is stale either way).
- The wake consumer's rules live in `apps/auth` (session area); I read only the Inbox's side.

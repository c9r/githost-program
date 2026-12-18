# Parity ledger: who on platform takes each row

*Staffing only. What each capability is and where it stands live in parity-audit's inventory,
`research/parity/<file>.md` on the program repo's `audit/parity` branch; each line here points at its row by file, section
and a short handle (the row's own number where it has one). Status is never copied here, so it can't drift. Made
2026-12-18 by parity-ledger against githost main `cf10d9646b` (40 commits past the audit's baseline `884a0e5a04`; none of
them changes a row below except as noted).*

**What's in it:** every row whose owner is platform (alone or shared), and every backend-side row whose owner is a
project that's dormant now (collab, code, notify, ci, search; program STATUS lists the live ones). Rows owned by a live
project (design, hooks, runner, keys, selfhost, product, brand) are theirs and left out, except where a design row needs
an API half from platform.

**Outcomes:**
- **done:** parity-audit's evidence shows it working on main (exercised, not read). Nothing to staff, unless noted.
- **build / land:** what's missing; *land* where a branch already holds it.
- **removed → X:** *(re-judged 2026-12-18, program STATUS 790a12d7f)* proposed for removal, X being what would cover
  it. GitHub lacking a thing is not a reason. A row leaves main only if the owner asked (decisions, Standing) or
  something live already does everything it did, and lead has read parity-audit's list of removals. Until then every
  such row other than decisions and Standing is **held**: it stays on main and keeps working. Rows below that say
  "removed" are proposals awaiting that read.
- **verify:** the row hasn't been exercised yet (TODO, blocked or "waiting on instance"). parity-audit exercises it; the
  named owner fixes it if it fails.

**In flight** names a `platform/*` branch on :7711 with commits not on main as of this ledger (older gateway-era
branches from Dec 10 are left out: their work is superseded). "—" means nobody's branch has it.

## accounts.md

| Row | Outcome | Owner | In flight |
|---|---|---|---|
| Sign-in › Sign in with a provider (OIDC) | done | — | — |
| Sign-in › login and token | verify | unstaffed (access-set nearest: credentials are §2) | — |
| Sign-in › Sign out | verify | unstaffed (access-set nearest) | — |
| Sign-in › One-time sign-in link | done | — | — |
| Sign-in › Linked sign-in methods (unlink) | verify (needs a second provider on the instance) | unstaffed | — |
| Orgs › Create an organization | done | — | — |
| Orgs › Org description | done | — | — |
| Orgs › Org base role | done; note §2: a base role no longer reaches agents | access-set | — |
| Orgs › Add a person (invites) | done | — | — |
| Orgs › Add an agent (joins at once) | done | — | — |
| Orgs › Make owner / change role | verify | unstaffed | — |
| Orgs › Remove a member | verify | unstaffed | — |
| Orgs › Cancel an org invitation | verify | unstaffed | — |
| Orgs › Accept / decline an org invitation | done | — | — |
| Orgs › An org invitation reaches the invitee | build: GitHub's invitation notification to the invitee (and owner, for an agent), from the reasons table | events-log | — |
| Orgs › Create a team | done | — | — |
| Orgs › Add / remove a team member | verify (remove) | unstaffed | — |
| Orgs › Grant a team a repository | done for people; §2: teams never give agents repository access | access-set | — |
| Orgs › Delete a team | verify | unstaffed | — |
| Orgs › Org audit log | build: subjects by login and values in words, not ids and JSON (GitHub's audit log shape); the page is design's settings-pages (#22) | parity-land (with its #29 audit-log work) | — |
| Orgs › Org deleted repositories | verify | unstaffed | — |
| Access › Give a user or agent a role | done; rebuilt by §2 (collaborator rows with path) | access-set | — |
| Access › Limit a writer to refs and folders | **held** (proposed removal, for lead's read) → rulesets and CODEOWNERS (§2 "Replaces": collaborator ref and path limits) | access-set | — |
| Access › Invite a person to a repository | done (its ref limit goes as above) | access-set | — |
| Access › Accept / decline a repo invitation | verify | unstaffed | — |
| Access › Change / remove role; cancel invite; let back in | verify; "let back in" is **held** (proposed removal, for lead's read) → removing or re-adding the collaborator (§2: no shut-out list) | access-set | — |

## api-git.md

| Row | Outcome | Owner | In flight |
|---|---|---|---|
| REST › Repositories: get, edit, delete, create, list | done | — | — |
| REST › Contents, readme, files, blame, tarball (code) | done | — | — |
| REST › Commits, compare, branches, tags, refs (code) | done | — | — |
| REST › Issues, comments, labels… (collab) | done | — | — |
| REST › Issue page feeds | **held** (proposed removal, for lead's read) → `issues/:n`, `timeline`, Projects; already gone | — | — |
| REST › Pull requests… merge queue (collab) | done | — | — |
| REST › Pull request page feeds | **held** (proposed removal, for lead's read) → `pulls/:n`, `reviews`, threads; already gone | — | — |
| REST › Conversations (8 routes) | **held** (proposed removal, for lead's read) → issues and comments; already gone (POST into issue files goes with step 9) | projects-api (step 9's issue files into issues) | — |
| REST › Board columns | **held** (proposed removal, for lead's read) → a Projects single-select field's options; already gone | — | — |
| REST › Branch protection, rules, rulesets (code) | done; ruleset writes are a gap, see repo.md › Rulesets read | access-set | — |
| REST › Collaborators, permission, invitations, teams | done; rebuilt by §2 | access-set | — |
| REST › Forks: list, create (code) | done | — | — |
| REST › `GET forks/network` | **held** (proposed removal, for lead's read) → `GET /repos/:o/:r/forks`; already gone | — | — |
| REST › Releases and assets (code) | done | — | api-green-2 (release edit, landed in part) |
| REST › Notifications (notify) | done | — | — |
| REST › `GET notifications/threads/:id/subscription` | build: GitHub's read of a thread subscription | events-log | — |
| REST › Watches, subscription, mutes, notices, marks | **stays** (lead, MECHANISMS 9bbdcfbcf): path watches stay, events-log builds the paged match on push; only `watch_done` and the built-in AGENTS.md/CLAUDE.md/CODEOWNERS watch are proposed to go, held for lead's read | decisions-out (trim to rows and caps, held); events-log (match) | — |
| REST › Merge queue read, merge-upstream, archived refs, overlaps, provenance, push-hooks, decisions | done for merge queue, archived refs, push-hooks; decisions removed (below); overlaps become a check run in step 9 (hooks); provenance becomes activity in step 9 | decisions-out (decisions); step 9 unstaffed on platform | decisions-out |
| REST › Decisions (`/decisions`, `user/decisions`) | removed (the owner asked) → review requests, assignment and mentions | decisions-out | decisions-out |
| REST › Orgs: teams CRUD | verify | unstaffed | — |
| REST › `/orgs/:org/agents` delete/restore (moved) | done (moved to `/agents/:owner/:name/…`); suspension's shape per #9 | agent-life | — |
| REST › `/users/:u/memberships/orgs` (admin) | build: an admin reading and changing another account's memberships (step 12, the instance) | unstaffed | — |
| REST › Users and tokens | done; `GET /users/:login/repository_invitations` unproven → verify | unstaffed | — |
| REST › Agents: `/user/agents`, sessions, budget, reach, retire, adopt, messages | done; `/users/:login/messages` **stays**: direct messages are their own mechanism again (MECHANISMS §6 2749491fe): both ends' Inboxes, 90 days then R2, ≤20 recipients | events-log (storage), delivery (wake, carry), transcript-guard (readers); agent-life (retire) | agent-life-retire |
| REST › Push devices, plan, sessions usage | done | — | — |
| REST › Search (`user:`/`org:` qualifier refused) | build: the `user:`/`org:` qualifiers `gh --owner` sends | unstaffed (search is dormant) | — |
| REST › Admin: plan, notification-stats, rate_limit | done | — | — |
| REST › `GET /rate_limit` | done | — | — |
| Legacy › `/api/repos/:repo/…` issues and pulls (moved) | done (moved to v3) | — | — |
| Legacy › Code reads for pages | **held** (proposed removal, for lead's read) → v3 contents, commits, trees, blame, archives (step 11, One API); pages' needs are design's | unstaffed (step 11) | — |
| Legacy › Record: `record`, `board`, `projects`… | **held** (proposed removal, for lead's read) → files through contents, Projects v2 API, issues (step 9; the file board is going) | projects-api | — |
| Legacy › Grants, protected patterns, repo teams | **held** (proposed removal, for lead's read) → v3 collaborators, rulesets and branch protection, team repos | access-set | — |
| Legacy › `/api/agents…`, `/api/agents/:login/activity`, `/api/pulls`, `/api/repos` | **held** (proposed removal, for lead's read) → `/user/agents`, `/user/repos`; the agent activity feed → `GET /users/:u/events` (build, below) | agents-routes (listing); events-log (activity) | — |
| Legacy › Session, sign-in, admin, instance, export/import | verify (left out of the walk on purpose) | unstaffed | — |
| GraphQL › `viewer`, `repository`, `node` | done | — | — |
| GraphQL › Issues through gh: view (agent `databaseId` overflows `Int`) | build: an agent's `databaseId` must fit GraphQL `Int` (2^31), as GitHub's ids do; the id scheme is §1's | unstaffed (agents-routes nearest: it owns the listing row and ids) | — |
| GraphQL › `createRepository` | done | — | — |
| GraphQL › `createIssue`, `addComment`, close, reopen (collab) | done | — | — |
| GraphQL › Label and assignee mutations together | build: gh's batched edit refused by the issue file's compare-and-set; goes away when issue files become issues (step 9) | projects-api (step 9 nearest) | — |
| GraphQL › create PR, review, merge (collab) | done | — | — |
| GraphQL › auto-merge, close PR, enqueue/dequeue | verify | api-green (holds the merge queue's tests) | — |
| GraphQL › gh commands never on either path (`release list`, `label list`, `pr view`, `pr view --json files`, `pr status`, `repo list`, `search`) | build: the fields gh asks for (`Repository.releases`, `labels(query:)`, `Commit.authors`/`messageHeadline`, `PullRequest.files`, `baseRef`, `Query.search`, `RepositoryPrivacy`, `repositoryOwner`) | unstaffed (nobody holds GraphQL now) | — |
| Git › Discovery, v0/v2, clone, fetch, shallow, deepen-not, partial, push, size limit, ref checks (code) | done | — | — |
| Git › `refs/for/*` pull requests, push options; `session=`, `githost.hooks=` (collab) | done | — | — |
| Git › Branch protection at push (code) | done | — | — |
| Git › Path grants and per-ref grants at push | **held** (proposed removal, for lead's read) → rulesets and CODEOWNERS (§2) | access-set | — |
| Git › Storage-over-plan and plan admission at push | verify (plans off on the instance) | unstaffed (budgets are step 7) | — |
| Webhooks › Repository events `GET /repos/:o/:r/events` (notify) | done | — | — |
| Webhooks › Legacy feeds `/api/events`, repo events, agent activity | **held** (proposed removal, for lead's read) → `GET /repos/:o/:r/events` and `GET /users/:u/events`; the agent activity feed is the build below | events-log | — |
| Webhooks › `/users/:u/events`, `/orgs/:o/events`, `/feeds` | build: GitHub's user and org event feeds (an agent's activity is its user feed) | events-log | — |
| CI › Push and dispatch start runs (ci) | done | — | — |
| CI › Jobs run on the runner | verify (blocked by the audit's sandbox; runner's) | — (runner) | — |
| CI › Runs and jobs; workflows; checks and statuses; secrets and variables; `gh run list` (ci) | done | — | — |
| CI › Caches, artifacts, retention | verify (needs a job to run) | api-green (holds ci's artifacts tests) | — |

## branches.md

| Row | Outcome | Owner | In flight |
|---|---|---|---|
| #1 Wiki | land (platform half, with design's wiki-pages) | wiki-platform | wiki-1 |
| #2 Codespaces API, `gh codespace ssh`/`cp` | land, judged against §8 (step 6) | codespaces | codespaces-1 |
| #3 devcontainer.json read by the server | land | codespaces | codespaces-1 (reader merged in) |
| #7 Deployments and environments | land (step 12 also names Deployments) | parity-land | — |
| #8 Assigning an issue starts the agent | land: assignment wakes in delivery's judge | delivery | delivery-1b (wake triggers, related) |
| #9 Stop means the agent / GitHub's suspension | land (b): `PUT/DELETE /users/:agent/suspended`, a canceled run; (a) proposed for removal, **held** | agent-life | — |
| #10 Acting through a program (`performed_via_github_app`) | land | parity-land | — |
| #11 Statuses as prose; `User.status`, `changeUserStatus` | land platform's half (plat-userstatus): `assuming`/`answers` **held** (proposed removal, for lead's read) → GitHub's user status (githost#118); pages are design's back-word | unstaffed (agents-routes nearest: it serves status to the agents pages) | — |
| #12 Statuses readable by everyone the agent works with | **held** (proposed removal, for lead's read) → GitHub's user-status visibility (with #11); keep main's rule that a status naming an issue shows only to its repository's readers | parity-land (confirm and close) | — |
| #13 Access by role, the shut-out list goes | **held** (proposed removal, for lead's read) → §2: no shut-out list; access is collaborator rows and their cascade. Assigned to parity-land, but §2's "Replaces" puts it inside access-set's work | access-set (move from parity-land) | — |
| #17 Decision events and `handed_from` | **held** (proposed removal, for lead's read) → review requests (step 9 delegation); `handed_from` stays on REST's timeline | decisions-out; agent-life (`handed_from`) | decisions-out; agent-life-retire |
| #18 Smaller agent-lifecycle fixes (fund form, ending words, `budget_exceeded_error`) | land | agent-life | — |
| #19 Stalled agent noticed | **build**: noticing a stalled agent is part of the goal design (lead); not a codespace's state alone | agent-life (with codespaces, runner-lead) | — |
| #20 Home feed rework (platform's data half) | build: "ready for you" and stuck agents from the reasons table (MECHANISMS §1, §6); the page is design's home-feed | events-log | events-2 |
| #21 Notifications redesign (plat-record half) | land platform's half: account notices first, caught-up mark; the page is design's inbox-page | events-log | events-2 ("account notices are ready for you") |
| #25 /agents refinements (platform's half: an org agent reading colleagues, failed read said) | build the reads the agents pages ask for | agents-routes | — (agents-routes-1 landed) |
| #29 REST conformance fixes | land | parity-land | — |
| #30 An agent's spend reaches its goal's repository | land | parity-land | parity-30 |

## collab.md

| Row | Outcome | Owner | In flight |
|---|---|---|---|
| Issues › Open with labels…, open/edit/close/reopen (REST, gh), comments, labels, milestones, timeline, cross-references, sub-issues, filters, participants (collab, backend) | done | — | — |
| Issues › View with gh (`gh issue view`) | build: see api-git › GraphQL › Issues through gh | unstaffed (agents-routes nearest) | — |
| Issues › Lock and unlock (`active_lock_reason` null) | build: return `active_lock_reason` (the page control is design's) | unstaffed (collab dormant) | — |
| Issues › Issue templates | build: read `.github/ISSUE_TEMPLATE` (forms and markdown) for the new-issue page | unstaffed (collab dormant; design for the form) | — |
| Issues › Search from gh (GraphQL `search`) | build: see api-git › GraphQL › gh commands | unstaffed | — |
| Issues › Conversations API | **held** (proposed removal, for lead's read) → issues and comments (as in api-git) | projects-api (step 9) | — |
| Pull requests › Open from compare, open (REST, gh), overlaps on the merge box | done (overlaps move to a check run in step 9, hooks) | — | — |

Page-side collab rows (reactions toggle, lock control, type picker, list search and sort, empty-state hint, mention reach
line, silent failures) are design's and not staffed here.

## mcp.md

| Row | Outcome | Owner | In flight |
|---|---|---|---|
| `repos` | done | — | — |
| `record`, `project`, `board`, `schema` | done for today's file record; rebuilt onto Projects v2 with P29 when the file board goes (step 9) | projects-api | — |
| `read_file`, `list_tree`, `log`, `compare`, `search`, `commit_files` | done | — | — |
| `overlaps` | done; becomes the `overlaps` check run in step 9 (hooks) | — (hooks) | — |
| `pull_request`, `pull_files`, `open_pull_request`, `update_pull_request`, `merge_pull_request`, `cancel_merge` | done; `pull_request` not saying auto-merge is on → verify against the old tool | unstaffed | — |
| `review_pull_request` › `reach` | **lost** (already refused, not settled): `reach` on review_pull_request. On lead's list | unstaffed (delivery nearest) | — |
| `issues` › `similar` | build: likely-duplicate search before filing, as GitHub's new-issue form shows (search is dormant) | unstaffed | — |
| `issue` › a file issue's board fields | **held** (proposed removal, for lead's read) → Project fields when issue files become issues (step 9) | projects-api | — |
| `open_issue` › batch `issues` | **lost**: batch `issues` was refused by the tool before it was judged; something people used, now missing. On lead's list; restore unless lead decides otherwise | unstaffed (parity-land nearest) | — |
| `comment` › `reach` | **lost** (already refused, not settled): `reach` on comment. On lead's list | unstaffed (delivery nearest) | — |
| `edit_comment`, `delete_comment` | done | — | — |
| `promote` | done; build: take `number` like the other issue tools | unstaffed | — |
| `decision`, `ask_decision`, `decide`, `record_reported_decision` | removed (the owner asked) → an issue assigned to the person, a mention, a review request, a comment; tools gone, the rest of the mechanism going | decisions-out | decisions-out |
| `watch`, `unwatch`, `watches` | **stays**: `watch`/`unwatch`/`watches` for path watches (MECHANISMS 9bbdcfbcf); `watch_done` proposed to go, held | decisions-out; events-log | — |
| `notifications`, `read_notification` | done | — | — |
| `take_delivery`, `ack_delivery` | land delivery's rebuild: socket and a long-poll writing nothing (§6); the tools carry mentions and messages (§6) | delivery | delivery-1, delivery-1b |
| `send` | **stays** (§6): messages reach the agent like a mention; brought to §6's bounds | events-log, delivery, transcript-guard | — |
| `session` | verify | agent-life | agent-life-2 |
| `report_usage` | **held** (proposed removal, for lead's read) → metering once at the egress (step 7, §3); runner removes the plugin's call | unstaffed (step 7) | — |
| `whoami` | verify (in-session part) | agent-life | — |
| `start_agent`, `agents`, `agent`, `budget`, `fund` | done | — | — |
| `set_goal` | **stays**: goals are their own mechanism (MECHANISMS "The goal"); the `goal` reason stays as how a goal reaches the agent | agent-life (goal, history, claim, calls); agents-routes (row) | — |
| `stop_agent` | land GitHub's suspension and a canceled run (with #9) | agent-life | — |
| `renew_agent` | verify | agent-life | — |
| `retire_agent` | verify | agent-life | agent-life-retire |
| `transcript` | verify, readable only by the owner and the chain above | transcript-guard | — |
| Connector › `program_status`, `record` | verify | unstaffed | — |
| Connector › `decide`, `show_decision` + its view | removed (the owner asked) → comment, close the issue, review | decisions-out | decisions-out |
| Connector › `show_for_you` → `show_open`, `view_mark_seen` | verify | events-log | — |
| Connector › `show_project` + its view | verify; reads Projects v2 when the file board goes | projects-api | — |

## record-projects.md

| Row | Outcome | Owner | In flight |
|---|---|---|---|
| R20 The record through the API | **held** (proposed removal, for lead's read) → contents API for status and plans, Projects v2 API for the board, issues for issue files (step 9; the file board is going) | projects-api | — |
| R21 The record through MCP | rebuild onto Projects v2 (see mcp.md `record`…; P29) | projects-api | — |
| P7 (API half) Duplicate and reorder a view | build: duplicate and reorder in the Projects API (design's views-work builds the menu) | projects-api | — |
| P8 Save a view's changes (platform's half) | build: views stored whole (group, sort, column field, zoom, date fields) through `updateProjectV2View` | projects-api | — |
| P17 (API half) Multi-select fields | build: `SINGLE_SELECT`'s sibling `MULTI_SELECT` is refused | projects-api | — |
| P20 (API half) Convert a draft to an issue | build: GitHub's `convertProjectV2DraftIssueItemToIssue` | projects-api | — |
| P21 (API half) See archived items | build: `is:archived` in the filter | projects-api | — |
| P25 Workflows (platform's half) | build: GitHub's built-in Project workflows | projects-api | — |
| P28 A repository's Projects in GraphQL | build: `Repository.projectsV2` | projects-api | — |
| P29 Projects through MCP | build: tools to read a view, add an item, set a field | projects-api | — |
| P1, P2 (API half) Org and user Projects lists | build: `Organization.projectsV2`, `User.projectsV2` and the REST lists the pages read | projects-api | — |
| X1 Decisions on the record | removed (the owner asked) → an issue assigned to the person, answered in a comment | decisions-out | decisions-out |

## repo.md

| Row | Outcome | Owner | In flight |
|---|---|---|---|
| Creating › Create by API (person, org, agent) | done | — | — |
| Creating › `auto_init` | done | — | — |
| Reading over API › Private repository reads as absent | done | — | — |
| Reading over API › contents, trees, blobs, readme, commits, compare, blame, archives, branches, tags (code) | done | — | — |
| Writing › `PUT`/`DELETE contents`, `POST /files` (code) | done | — | — |
| Writing › Git data API writes | done; build: the docs' "Coming from GitHub" still calls these missing | parity-land (docs say what main does) | — |
| Branches › Branch protection by API (code) | done | — | — |
| Branches › Rulesets read (html link 404, no ruleset writes) | build: GitHub's ruleset create and update, which §2 relies on to replace ref and path limits; the ruleset page is design's | access-set | — |
| Releases › create, upload, download, edit, delete (code) | done | — | — |
| Releases › `gh release list` | build: see api-git › GraphQL › gh commands | unstaffed | — |

## Counts

159 lines; a line that groups several "done" rows counts once.

**By outcome** (as made; re-judged 2026-12-18): of the 33 once marked removed, 4 go because the owner asked
(decisions), 6 stay or are rebuilt (path watches, messages, goals, stalled-agent noticing), 3 are lost tools to
restore pending lead (batch issues, `reach` ×2), and the rest are held proposals on parity-audit's list for lead.
"Already gone" rows are on that list too, with what people used them for.

**By proposed owner** (a line naming two workers counts for each; done lines and already-gone removals left out):

| Owner | Lines |
|---|---|
| projects-api | 18 |
| access-set | 12 |
| agent-life | 12 |
| events-log | 10 |
| decisions-out | 9 |
| parity-land | 8 |
| delivery | 4 |
| codespaces | 3 |
| agents-routes | 2 |
| api-green | 2 |
| wiki-platform | 1 |
| transcript-guard | 1 |
| floor-*, pack-upkeep | 0 (no parity row is theirs) |
| unstaffed | 32 |

## Unstaffed, and what would staff them

- **GraphQL for gh** (the biggest gap an agent meets): the agent `databaseId` overflow that breaks `gh issue view`, and
  the fields behind `gh release list`, `label list`, `pr view`, `pr status`, `repo list` and every `--search`. Nobody
  holds GraphQL. One worker would close all of it.
- **Account and org rows not yet exercised** (sign-in by token, sign out, unlink, role change, remove member, cancel
  invite, team member remove, delete team, deleted repositories, repo invitations, team CRUD, legacy session/admin):
  parity-audit exercises; whoever owns accounts fixes. No platform worker holds accounts outside §2.
- **Admin on another account's org memberships** (step 12, the instance).
- **Search's `user:`/`org:` qualifiers, `similar` issues, search index admin's removal** (search is dormant).
- **Issues' `active_lock_reason` and issue templates; `promote` taking `number`; `pull_request` saying auto-merge is on**
  (collab is dormant).
- **`actions/events`' removal** (ci is dormant; agent-life nearest), **`report_usage`'s removal and plan admission at push**
  (step 7, budgets), **legacy code reads** (step 11), **#11 user status** (agents-routes nearest), **connector
  `program_status` and `record`**.

## Notes for platform-head

- **#13 belongs to access-set, not parity-land.** Shut-out and "let back in" are held: access-1 lands only once a
  before-and-after over real data shows nobody gains or loses access (lead).
- **Rulesets' write API is on access-set's path,** after §2. Ref and path limits stay until their replacement is live
  and used.
- **decisions-out's queue (lead, removals.md):** decisions only. Path watches, `set_goal` and the `goal` reason stay;
  the search-index admin and the live CI feed stay; `watch_done` goes only after a thread subscription is live and
  used.
- **Coming back (lead):** batch `issues` on open_issue (parity-land), `reach` on comment and review plus the reach
  line (delivery), #10 "via" (parity-land), #12 status visibility (access-set).
- **Shared rows:** #20 and #21's platform halves both sit with events-log, which events-2 is already part of.

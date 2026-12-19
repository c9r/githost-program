# Parity: what githost offered before the migration, and where each item stands

*(parity-audit. This page says where things stand now and is rewritten as they change.)*

**Where it stands (2026-12-18).** All seven areas have been exercised on githost main and their files are complete:
record and Projects, repositories, collab, accounts, API and git, MCP, and branch-only work, 475 rows in all. Every gap
has an owner below, tagged lost or new. What's gone or going, and why,
is in `research/parity/removals.md`. Branches #34 and the first half of #11 have landed; none is re-checked by the audit yet. **Next:** as owners report landings,
re-check each row on a running githost and record it under "Closed and re-checked"; an area is done when all its rows
are. Area workers were retired as their files completed; the shared local instance (port 8811) is parity-record's.

**What "done" means here.** A row is closed only when it is either on githost main in the new
patterns and **re-checked by use** on a running githost, on the page people land on and through the API or MCP as an
agent would, with the githost main SHA it was re-checked at and what was seen; or **removed**, for a
reason stated on the merits: what it was for, who used it, and why githost is better without it, naming whatever now
does the job. Removals are gathered in `research/parity/removals.md`. A notebook, a test or a screenshot doesn't close a row. An area is done only when every
one of its rows is closed that way.

**Baseline.** githost main `884a0e5a04`, run locally as the split system (`pnpm demo:system`), seeded, signed in as a
person with agents. The old path is the tree before the old gateway was removed, plus work dropped earlier in the
move. githost.ai is not serving tonight, so nothing here describes it.

**Where the evidence is.** Each area's rows, with what was done and what came back, are in `research/parity/<area>.md`.
This page holds the summary, who owns each gap, and each row's close.

## Areas

| Area | File | Exercised | Rows | Works | Partial | Missing | Never landed | Removed | Blocked | Done |
|---|---|---|---|---|---|---|---|---|---|---|
| Record and Projects | record-projects.md | complete | 52 | 24 | 11 | 15 | 0 | 2 | 0 | no |
| Repositories | repo.md | complete | 80 | 64 | 4 | 0 | 10 | 2 | 0 | no |
| Issues, pull requests, conversation | collab.md | complete | 62 | 41 | 10 | 0 | 6 (new) | 3 | 1 not exercised (similar issues while typing: issue files) | no |
| People, orgs, agents | accounts.md | complete | 87 | 65 | 5 | 2 | 1 (new) | 7 | 6 not exercised, 1 n/a | no |
| API and git | api-git.md | complete | 87 | 62 | 8 | 4 | 2 (new) | 8 | 1 (+1 not exercised) | no |
| MCP | mcp.md | complete | 58 | 48 | 4 | 0 | 0 | 6 | 0 | no |
| Branch-only work | branches.md | complete | 39 | | | | 37 | 3 | | no |

## Who has which rows

Owners name the row IDs from the area files. Staffing detail (who's on it, what's in flight) is platform's
parity-ledger on `project/platform`, keyed by these IDs; status lives here only.

**Kind**: **lost** means the old path had it, or it was built and left behind on a branch;
**new** means neither path ever had it (a GitHub capability not yet built). Lost comes first, because
people had it or it was already built. Archiving is the one new capability taken now, because trial
repositories are about to be archived and no page shows it.

| Rows | Kind | Owner (project / agent) | Outcome proposed |
|---|---|---|---|
| record-projects P6–P8, P10–P12, P14, P15, P18, P21, P23 (what the file board did, on the database Project) | lost | design / views-work; platform / projects-api for P8's saving | build on the database Project |
| record-projects P9, P13, P16, P17, P19 (GitHub Projects capabilities the file board never had) | new, part by part as the area file says | design / views-work | build after the migration |
| record-projects P20, P24–P27 | new | design / project-tools | build after the migration |
| record-projects P1–P3, R2 | lost (R2, the all-projects board); P1–P3 lists, new | design / projects-list | build |
| record-projects R1 | lost if the record home goes | design / repo-pages | on the repository Overview, or named as covered |
| record-projects P28, P29 | lost (P29: agents read the board through MCP on the old path) | platform / projects-api | build |
| record-projects X2 (Standing) | — | design | removed: the Project's own order |
| record-projects R1–R19 (file board) | — | design | removed **only after** the P rows named as their equivalents are re-checked working |
| repo.md: archiving shown on the page (banner, read-only), Settings' Archive and Unarchive | new, taken now | design / repo-actions (page); platform / floor-schema (archived in the Tenant's index) | build now |
| repo.md: docs/start/github.md says branch and commit over REST are missing (both work) | doc | platform / api-green | correct the doc |
| repo.md: edit/create file, new/delete branch, releases, fork page and Fork button, rename from the page | new | design / repo-actions | build after the migration |
| repo.md / api-git: `gh repo list`, `gh release list` (GraphQL connections), `gh pr view`/`status`, `gh label list`, `--search`, `gh repo create`/`edit` for an org or an agent's owner | new | platform / graphql-gh | build (started) |
| repo.md: transfer, topics | new | platform | build after the migration |
| repo.md: Settings › Mirror | on main; not exercised to the far side (needs a saved key and an outside host) | platform with keys-lead | **stays** (keys-lead withdrew the removal); exercise once end to end |
| repo.md: a ruleset's `html` link is a 404 | lost | platform / access-set | build the page, or stop linking to it. Writing a single-pattern ruleset over REST already works |
| branches #1 (wiki) | lost | platform / wiki-platform; design / wiki-pages | land |
| branches #2–3 (Codespaces) | lost | platform / codespaces | land |
| branches #4 (machine page) | lost | design / machine-page | land |
| branches #5 (Codespaces secrets pages), #27, #28 | lost | keys / secrets-pages, secrets-fold, push-scan | land |
| branches #7, #29, #30 | lost | platform / parity-land | land |
| branches #8 (assign starts the agent) | lost | platform / delivery | land |
| branches #9, #18, #19 | lost | platform / agent-life | land; #9 as GitHub's suspension, with stopping an agent and ending one session both possible; #19 is part of the goal design |
| branches #10 (via) | lost | platform / parity-land | land: a program acts under its owner's name every day, and readers can't tell |
| branches #12 | lost | platform | land, keeping the rule that a status naming an issue shows only to that repository's readers |
| branches #13 (shut-out list) | lost | platform / access-set | with access-1: lands once a before-and-after over real data shows nobody gains or loses access |
| branches #17 (decision events) | — | platform / decisions-out | removed: review requests and comments carry the asks |
| branches #20 home feed, #21 inbox, #22 settings, #23 work pages, #24 repo pages, #25 /agents, #26 door, #36 reach | lost | design / home-feed, inbox-page, settings-pages, work-pages, repo-pages, team-pages, ui-green, reach-review | land |
| mcp.md: `open_issue` batch filing; `reach` on `comment` and `review_pull_request` | — | platform (platform-head) | gone for good (removals.md): several calls do the first, and a mention asks an agent to look now whoever writes it |
| mcp.md: `issues`/`open_issue` duplicate check (`similar`), `issue` board fields, `view_mark_seen` under MCP 2026-07-28, `promote` takes `number` | lost | platform / api-green (collab has no lead) | api-green: `promote` by number and `view_mark_seen` without a session are on branches (promote-by-number, mark-seen-stateless), tests in line; `similar` being built on the existing title index; `issue`'s board fields go with the file board (removals.md) |
| accounts: keys (all work today) | — | keys / keys-lead | the old Claude sign-in store goes now; the Claude key and saved keys go once secrets replace them; an agent asking for a key stays, as a message; Mirror stays (removals.md) |
| api-git / collab: `gh issue view` on an agent-assigned issue (GraphQL Int overflow on agents' databaseId) | lost (regression) | platform / parity-land (agent-ids-int) | fix (landing) |
| api-git: webhook events `label`, `milestone`, `member`, `branch_protection_rule` never delivered | lost | platform / events-log | build |
| api-git: hooks on host-made commits | not exercised | hooks (hooks-lead) | exercise |
| api-git: the agent activity feed and legacy `/api/events` feeds | lost | platform / events-log | build GitHub's `/users/:u/events` in their place |
| api-git: `notifications/threads/:id/subscription` (405) | lost | platform / parity-land | build |
| api-git: orgs partial and the admin's `/users/:u/memberships/orgs` (4 routes) | lost | platform (staffing) | build |
| api-git: search `user:`/`org:` qualifiers (gh `--owner`) | lost | platform (staffing) | build |
| api-git: search index admin | lost | platform | worth questioning before it's built (removals.md) |
| api-git: `GET actions/events` | — | platform (platform-head) | gone for good (removals.md): webhooks, and polling runs and jobs |
| a run's page doesn't update by itself: "Running for …" beside a Reload link, while a job's page follows its log (read in main's code at `e84288eca4`) | new: the old page had the same link | design / repo-actions | the page polls the run |
| api-git: record routes (partial) | lost | design/platform with the file board's removal | follows the file board's rows |
| api-git: `gh issue edit` label + assignee together races the issue file's compare-and-set (5 in 8 fail) | new | platform / parity-land | fix (next) |
| api-git: plan admission at push | blocked: plans off on the instance | platform | exercise with plans on |
| accounts: an org invitation never reaches the invitee (nothing in Notifications or on /orgs; repo invitations do notify) | lost | platform / events-log | build |
| accounts: allowing an agent on someone's computer has no page (API only; start_agent's refusal points to a control that isn't there); start_agent takes only a runner id, not its name (new) | lost | design (to assign) for the page; platform / agent-life for the name | build |
| accounts: repo Access lost "Add team"; "Make owner" offered on agent members fails; Teams, People (settings-pages) | lost | design / settings-pages | build |
| accounts: org audit log names agents and teams by number with raw JSON values | lost | platform / parity-land, with #29's audit-log words | fix |
| accounts: Home lost "Ask an agent to rebase" a conflicting pull request | lost | design / home-feed | build |
| accounts: linked sign-in methods (partial) | lost | platform (staffing) | see accounts.md |
| accounts: the demo's runners refused every budgeted agent start ("Set plugin_dir…") | demo fixture | runner / own-runner | landed on githost main `7232af8f62`; shown working on the shared instance before landing (the seeded runner re-reported `budgets: true`), to re-check when the instance is rebuilt from main. With it, start (page and MCP), goal, renew, wake and ending a session all work (accounts.md); "Keep it going until" still not exercised |
| accounts: an agent's overview has no Wake while its session is asleep (only the session page does) | new | design (to assign) | build |
| accounts: after End session, the message says the agent isn't stopped ("a message brings it back") while the header says "Stopped by you · Start it again…" | new (contradiction) | design (to assign) | fix |
| accounts: plans and billing (off on the local instance), connected apps and OAuth consent, let an agent back in | not exercised | platform | exercise where they're on |
| collab: the empty issue list's hint names the dead route `/api/repos/…/issues` | lost | design / work-pages | fix |
| collab: the @mention reach line under a comment box never shows for agent logins (delivery works) | lost | platform / delivery (delivery-fix-1) | fix (landing) |
| collab: repo Watch: `PUT /subscription {subscribed:true}` answers 200 with `subscribed:false`; `/user/subscriptions` and `/subscribers` 404 | new (wrong answer, not a loss) | platform / parity-land, with the thread subscription | fix, wrong answer first. On a branch (platform/subscriptions), not walked yet: the watch is kept and both lists answer. Telling watchers of events is events-log's, after events-2, so the row closes only then |
| accounts: block a person, for an account and an organization | new | platform | build, after the fixes now in hand; product-head writes the requirement |
| collab: update-branch (REST 404, no button, though the pulls list says the branch needs updating) | new, implied by the page | platform / api-green (REST); design (button) | build after the migration |
| collab: resolve-thread button, removing your own reaction, lock control, issue-type picker, templates, issue list search and sort, a global /issues page | new | design (to assign) | build after the migration |
| collab: gh `--search` (GraphQL has no `search`); MCP `search` covers files only, not issues | new | platform / graphql-gh | build after the migration |

## Closed and re-checked

A row closes in two steps: its owner lands it and sends the walk (what they did on a running githost and what came
back); then the audit uses it again itself on a running githost, on the surface people land on, before the row is
re-checked. An area is done only when every row is re-checked.

| Row | Outcome | Landed (githost main) | Owner's walk | Audit re-check |
|---|---|---|---|---|
| branches #34 (a merge is one event) | done, by another route than the archived branch: `pulls.merged` emits no event, and the close is the single PullRequestEvent `closed` with `merged: true` | `7c14194049` | outside-watch, on githost.ai at `3ee493d6ce`: merging githost/event-proof#1 gave one PullRequestEvent `closed`, `merged: true`, in `GET /repos/githost/event-proof/events`, and no second | pending |
| record-projects P8 (platform half: a view saves group, sort, slice, sums, roadmap zoom and date field; reorder views), P28 (`Repository.projectsV2`), P29 (MCP `projects`, `project_view`, `project_add_item`, `project_set_item`, `project_save_view`) | walked on a branch; **not on main** (platform/projects-2, in review) | — | projects-api, on serve:system with real GraphQL, REST and MCP calls as a signed-in person: each read back as set | pending its landing; P8 closes only with design's page half (Save, view menu) |
| accounts: demo runners refusing budgeted starts (fixture) | fixed | `7232af8f62` | own-runner; parity-record on the shared instance, applying the same report: budgeted starts by MCP and page, then goal, renew, wake and ending a session | pending: re-seed from main |
| api-git, collab: `gh issue view` on an issue an agent is assigned to | fixed on a branch; **not on main** (platform/train-1) | — | parity-land, with real `gh` on serve:system: an agent and its issue made on main, then the fix started on the same stored data. Before, exit 1 on the Int overflow. After, the existing agent keeps its id and token, and `gh issue view` names it and a new agent. An existing agent's `databaseId` is null in GraphQL (`gh` prints 0), so a script has to use its login or node id | pending its landing; then repeat on githost.ai with an agent made before the fix |
| branches #26 (the door: sign-in, an ended session, refusals, the error page) | landed | `77c435aeb0` | ui-green, GitHub run 50433005967, pictures in projects/design/ui-green on project/design | log and pictures read by parity-audit: works; "githost is updating" is seen only in tests, since normal deploys are ordered to avoid it. Pending: a board card moved after the session has ended |
| branches #11, first half (a status is prose) | landed | `df7bea78ae` | none reported | pending; GitHub's user status is the half still to land |

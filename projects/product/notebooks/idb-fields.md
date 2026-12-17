# idb-fields: issues to the database, piece 1 (githost/program#376)

*idb-fields, started 2026-12-16. Building for projects-ux, whose shape is
`projects/design/projects-ux/ISSUES-DB.md` on project/design.*

## Where it stands

*Updated 2026-12-16, late.* Piece 1 is built and on githost main:

- sub-issues
- issue types, with the org settings page
- the `sub_issues` webhook and `issues` typed/untyped
- MCP
- search: `parent-issue:`, `type:`, and `has:`/`no:` with `parent-issue`, `type` and `sub-issues`
- the sidebar's Type picker and its Relationships section

The notes below give a SHA for each.

**Open:**
- GraphQL sub-issue mutations beyond what's built.
- Search's Tenant is assumed to be the owner org. That's unchecked for a repository whose payer
  isn't its owner.

Projects v2 (fields, board, Project reads) belongs to idb-projects; it isn't mine.

## The shape changed twice on day one

1. The first plan put `project`, `parent`, `due`, `column` and `rank` on the issue as `githost` fields.
2. product-head relayed the owner's principle: agents work as developers do on GitHub. So parent became sub-issues, and column, rank and due became a Project's fields.
3. The owner then went further: re-implement GitHub's model compatibly, with no `githost` fields on
   issues at all. That means Projects owned by an org or user, cross-repository items, and views.
   projects-ux rewrote the plan around it.

Nothing had been built when the shape changed, so nothing was lost. Two leftovers belong to the
Projects worker: `issues.board_state` and `board_rank` (issues migration 12) become a Project item's
Status and position.

## Checked

- **"closes #n" from a direct commit already closes a database issue.**
  apps/repo/src/issues/issues-closing.ts arms a range on any move of the default branch, credited to
  the pusher. apps/repo/test/closing.test.ts covers it ("reads only the default branch's new commits…").
- **GitHub's REST API for Projects** covers items: list, get, add, update field values (date,
  single-select), delete. It has no position, and it can't create a project or a field. Those are
  GraphQL only: `updateProjectV2ItemPosition`, `createProjectV2`, `createProjectV2Field`. Projects are
  owned by an org or a user, never by a repository. I passed this to projects-ux.

## Sub-issues: what was built and why

- **Storage.** Migration issues/0014 adds `issues.parent` and `issues.sub_position`, rather than a new
  table. The link only ever joins two rows of one repository, and the export classification stays as
  it is. Order is an integer renumbered on every move. That stays bounded because a parent has at most
  100 sub-issues.
- **GitHub's rules.** At most 100 sub-issues under a parent and 8 levels of nesting. One parent each;
  `replace_parent` moves one. No loops, checked with a recursive CTE walking up from the parent.
  Never a pull request. Writes take triage, as labels and assignees do.
- **Same repository only.** GitHub allows a sub-issue in another repository of the same owner. But
  githost's issue `id` is its number, so a `sub_issue_id` names an issue only within the repository
  it's in. A cross-repository sub-issue would need a global issue id first.
- **Answers.** Each write answers the parent, as GitHub's do. An issue carries `sub_issues_summary`
  and `parent_issue_url`. `completed` counts every closed sub-issue, whatever its state_reason. I
  haven't checked GitHub's exact rule on that.
- **Timeline.** The events `sub_issue_added`/`_removed` go on the parent and `parent_issue_added`/
  `_removed` on the child, each as a Repo event too (`issues.sub_issue_added` and the rest). The web
  draws them. The REST timeline gives the event name only. GitHub's webhook `sub_issues` isn't sent
  yet.
- **GraphQL, and the subrequest bound.** gh's `issue view` query asks for `parent`, `subIssues` and
  `subIssuesSummary` alongside everything else. Loading the parent as an issue (2) and the sub-issues
  as a page (2) would have taken that query to 13 subrequests against the limit of 10. So I added one
  read, `GET /issues/:n/family`: the parent and the sub-issues with their number, title and state,
  costing 1. It loads as a plan level, `family`. Nodes reached through it carry the level
  `issueHead`, and a new plan map, `NEEDED_UNLESS`, makes `title`, `state`, `closed` and
  `stateReason` free on them. Any other field of a parent or sub-issue loads that issue. gh's query
  now plans at 10.
- **Issue files.** Issue files keep their front-matter parent. On a file's number the sub-issue
  routes answer empty, 404 or 422 with the file's path. The import (piece 3) turns file parents into
  sub-issues.

## Noticed, not mine

- apps/repo test/ci-dispatch.test.ts, "reads a fork pull's commit with the fork's packs borrowed",
  fails on main as well (checked 2026-12-16).
- land.ts changed while I was using it. A stale copy dies with a ReferenceError (`queued` before
  initialization) rather than its intended message.

## Issue types (githost/idb-fields, 2026-12-16)

Built as GitHub has them; landing as "issues: GitHub's issue types".

- **Where they live.** The org's Tenant, aspect `issue-types` (migration issue-types/0001): GET for
  anyone the Tenant answers (a public repository's issues show their type), POST, PUT (replaces the
  whole) and DELETE for owners and admins, audited. Seeded with Task (yellow), Bug (red) and
  Feature (blue). At most 25; names unique regardless of case; GitHub's eight colors. A person's
  Tenant answers [] and refuses writes with 404, as GitHub has no user-owned types. One body parser
  (`IssueTypes.saveOf`) serves both the Tenant's contract and api's 422.
- **How an issue names its type without a read per issue.** I first thought of a push fan-out from
  the Tenant to every repository on a rename. Instead the Repo holds a copy of its owner's list
  (`issue_types_held`, `issue_types_read`; issues migration 16). Before a read that could show a type
  (list, issue, page, sub_issues, parent) the copy is read again when it is over a minute old *and*
  some issue here carries a type: one Tenant call, so a repository with no typed issues never asks.
  A write that names a type the copy doesn't hold (or holds stale) reads it first. So a rename or
  deletion shows within a minute, nothing fans out, and each route grew by exactly 1 subrequest
  (GET /issues 5→6, POST 15→16, GET :n 3→4, page 4→5, PATCH 16→17, sub_issues and parent 3→4).
  An issue whose type was deleted keeps its `type_id` but names none; `?type=none` counts it as none.
- **Writes.** `type` by name (REST, MCP) or by id (GraphQL's `issueTypeId`): `Issues.TypeRef`.
  Triage only; for others it's dropped on open (as labels are) and 403 on edit. Never on a pull
  (422). Unknown or disabled: 422. Events: `issue_type_added` / `_changed` / `_removed` on the
  timeline (typeName, fromName), `issues.typed` / `issues.untyped` as Repo events.
- **Fronts.** REST `type` object on issues (github-shapes `issueTypeShape`; node id `IT_` names the
  owner login and the type id, `issueTypeNodeId`), `?type=` on the list,
  `/api/v3/orgs/{org}/issue-types` (4 routes, each ≤2). GraphQL `Issue.issueType` (free with the
  issue), `issueTypeId` on createIssue and updateIssue, `updateIssueIssueType`. MCP `type` on
  open_issue/update_issue, `type` in the issue view. Web: timeline sentences and the sidebar's Type.
- **Export.** `issues.type_id` is the org's id, not covered by IdKind: marked as a doubt (`?`) like
  teams. The held copy and its read time are left out, read again on the target.
- **Not yet.** Setting a type from the web sidebar (it needs the org's list on the page: one more
  Tenant read, or the held copy served by the Repo); an org settings page for types; GraphQL
  `Organization.issueTypes`; `type:` in search; the `issues.typed`/`untyped` webhooks.
- **Rebase note.** Main took issues migration 15 (subscriptions) while I worked; mine became 16.

## Landed after issue types (githost/idb-fields, 2026-12-16)

- **Issue types** landed as b97f9a4e6 (main took issues migration 15 meanwhile; mine is 16).
- **Webhooks**, 3fe44f37c: `sub_issues` fires on both ends, as GitHub does: sub_issue_* from the
  parent's event and parent_issue_* from the sub-issue's. Each carries parent_issue and sub_issue
  whole, plus their repository. `issues.typed` and `.untyped` carry `type` and show the issue as the
  event left it: the type the event names, looked up in the held copy, not whatever type the issue
  has by delivery time.
- **Search**, aac2d9667:
  - Review entries carry `parent` and `typeId` (reviews migration 10, filled by
    replication-translate from the issue row). `parent-issue:` and `type:` narrow on them.
  - `type:` matches the Tenant's own issue_types by name, so a rename needs no reindex.
  - `type:issue` and `type:pr` keep gh's meaning; any other value is an issue type, issues only.
  - `parent-issue:owner/name#n` sets `repo:`, because a sub-issue lives in its parent's
    repository. A second, different `repo:` matches nothing, in both REST and web.
  - Assumes the entry's Tenant is the owner org's (the payer). I haven't checked repositories
    whose payer isn't their owner.
- **Open in piece 1:** web sidebar pickers for type and parent; an org settings page for types;
  `has:`/`no:parent-issue` and `no:type`.

## Type picker, and a lesson from the webhooks landing (githost/idb-fields, 2026-12-16)

- **Type picker landed, 7746e7738.** The issue page read (`GET /issues/:n/page`) now carries
  `types`, the held enabled types. Before it runs, `IssuesTypes.pickerTypes` reads the org's types
  again if the held copy is stale, whether or not any issue has a type. That's 1 call at most, and
  the page's budget already counted it. The sidebar shows a Type section with radios and "No type";
  its form action is `type`, which PATCHes with the name.
- **Lesson.** My webhooks landing (bbcbd434d) turned main red in ci-triggers.test and
  workflows.test. Both check that every webhook event is also a CI trigger and reaches a mod.
  sys-battery and plat-record fixed them (8f54ebf83, f35cbf3e7). When adding a webhook event or
  action:
  - extend `apps/repo/src/ci/ci-asks.ts` STARTS
  - give the event's happening a payload the body builder can shape (workflows.test)
  - run both tests before landing

## Relationships, the settings page, and has:/no: (githost/idb-fields, 2026-12-16)

- **Relationships landed, 89ea1b8f7.** The sidebar gains a Relationships section that shows
  "Sub-issue of #n" and "k of m sub-issues done", both read from the issue itself (no extra read).
  It has a form to set the parent, which runs addSubIssue with replaceParent, and a remove button.
  Gateway writes answer 422.
- **Org Settings › Issue types landed, e54b3e893.** It lives at `/orgs/:org/settings/issue-types`,
  for owners only, and the org's Settings page links to it. It lists each type with its color,
  description and a Disabled marker. You can create, edit (PUT, replaced whole), enable or disable
  (PUT with the type as it is) and delete. Each is one Tenant write, on the viewer's seal
  (`lib/account/issue-types.ts`), and a refusal shows its message in the flash. The page ceiling is
  7. The edit and delete forms are `<details>`, so the page needs no JS.
- **`has:`/`no:` with `parent-issue`, `type` and `sub-issues`** landed 9b25b5879, together with the worst-case request for the settings page in tests/web/run.ts (its absence had turned test:web red). Each value
  adds one condition to the reviews index:
  - `parent IS [NOT] NULL`
  - a type the org still has; a deleted type counts as none, as the issue's own read has it
  - `EXISTS` a sub-issue in the same repository, answered by the `reviews_parent` index

  On the wire they're `hasParent`, `typed` and `subIssues`, each true or false. Every one narrows
  to issues. I added the complements to the three projects-ux asked for (`has:parent-issue`,
  `has:type`, `no:sub-issues`), since each is the same boolean flipped.
- The web's ui.test runs locally again: the mock repo Worker now exports ProjectDomain.

## Piece 5 groundwork: the dry-run import (githost/idb-fields, 2026-12-16, late)

product-head assigned it, and projects-ux gave the checklist: numbers, who said what, approvals,
parents, state/Status/position, assignees and labels.

**The tool.** `projects/product/tools/issues-import-dry.ts` reads a clone of the repository and
githost's REST issue list, and writes nothing. It prints one line per issue file, saying what the
file would become, followed by everything that wouldn't carry over cleanly.
- The list comes from the anonymous REST API, so a private repository needs `GITHOST_TOKEN`.
  Anonymous reads are limited to 60 an hour, and `--held <file>` keeps the list between runs.
- Accounts are recognized from noreply commit emails and from the logins githost's index already
  names, because the users API asks for a sign-in.
- A parent is resolved by githost's rule (record-board.ts resolveParent): the link from the file
  first, then the same path from the repository root.

**Reports:** `notebooks/issues-import/dry-program.md` (the main one) and
`dry-issues-e2e.md`.
- issues-e2e has one issue file, #3, with 2 comment files, and it carries over cleanly.
- program, at 5e25f65f, has 357 issue files, 10 comment files and 1 decision file:
  - 118 would open and 239 would close, and 82 would become sub-issues.
  - Every file holds a number: none is new, and no two files share one.
  - Every parent resolves.

**What wouldn't carry over cleanly, on program:**
1. **Openers from before githost.** 187 files were added under identities like
   `sweep-account <sweep-account@agents.invalid>` (20 identities). These are the bootstrap's agents
   and have no githost account; githost's index shows them as `ghost`. 174 assignee names are the same
   kind of name (sweep-account, collab-lead, design-system, …).
   - **Recommendation:** make each one a retired agent `githost/<name>` before the import, so the
     authorship and assignments carry over as they were. The other choice is an unknown author (ghost)
     and dropping those assignees. This is lead's call: it makes accounts.
2. **Bodies edited by others: 196 files.** In 176 of them the others only added text: notes appended
   under `## Notes`, plus front-matter changes. In 20 they changed someone else's text.
   - **Recommendation:**
     - The body is the text as its opener wrote it.
     - Each later commit by someone else that adds text becomes a comment by that author, at that
       commit's time, holding the added lines.
     - The 20 rewrites go into the issue's edit history (issues_versions, GitHub's userContentEdits),
       one version per commit, by that commit's author.
   - With this, nothing reads as the opener's that the opener didn't write, and nothing is
     attributed to the importer. The opener's own later edits fold into the body.
3. **Ranks:** projects/hooks uses `a0`…`a5`, which are strings. Positions would follow string order.
4. **States outside the schema:** `open` ×2, `closed`, `building`. Recommendation: map `open` to
   todo and `closed` to done (closed), and add `building` as a Status option in the platform
   Project.
5. **Decisions:** there's one decision file, which names #379. It becomes a comment on #379 by its
   author. The `## Notes` approvals inside bodies carry over with item 2.

**Before a real import:**
- the Project writes from idb-projects (folder link on main since 47f08cfb1)
- a Repo route that writes an issue with a kept number, author and times (it doesn't exist yet)
- lead's answer on item 1

## Piece 5: who an imported item is credited to (decided 2026-12-16, late)

rev-auth ruled on this, and projects-ux, product-head and lead agreed. The importer never names a
person. It names commit SHAs, and the Repo works out who each one is credited to, in this order:

1. **Verified provenance.** A real account gets the credit only when the commit's verified pusher
   and its author resolve to the same account. Commits githost made itself also count, recognized by
   githost's own record of making them (commit_files, merges, suggestions), not by the noreply
   email.
   - My finding that changed the rule: every pre-githost commit shows `pushed_by: githost/lead`,
     from one push to `refs/heads/tmp-history/…`. "Credit the pusher on a disagreement" would have
     credited lead with about 7,600 commits other agents wrote.
2. **The org owner's mapping.** It's a committed file of old identity → that org's agent, committed
   by a person who owns the org (c9r for githost) and verified through the push record. Each
   credited item cites it.
3. Otherwise a **placeholder** in the same org (plat-retire's route), or else **ghost**. Either way
   the item is marked imported.

Other rules that came with the ruling:
- Each SHA must have touched the issue's path or its comment folder.
- More than 100 SHAs in one issue answers 413.
- Credit is authorship only: no notices, no "on it", and no decision or approval that counts.
- Everything shows `imported_from`.

**Twins:** 17 legacy identities match real agents, and they opened about 143 issue files. The draft
for c9r is `notebooks/issues-import/mapping-draft.md`. The dry run's earlier report had mapped
twins by name, which is now ruled out; it's corrected, and the report has a twin section (156
lines, comments included).

## Piece 5: the import route, first landing (githost/idb-fields, 2026-12-16, late)

Branch `proposal/idb-fields/8` on githost (ecbff2835), sent to rev-auth and projects-ux for review
before landing.
- `POST /api/v3/repos/:o/:r/issues/import {path}` → Repo `POST /issues/import`. Only a repository
  admin may call it.
- The importer sends nothing but the path. The Repo reads the front matter now, the text at the
  adding commit, the comment files and the record's front-matter history, and credits each part by
  its commit (`issues-import.ts` `creditor`).
- **Credit:** a real account only where the commit's noreply id equals its verified pusher; anything
  else is ghost, with the identity kept in `issue_import_credits`.
- **Idempotent:** a re-import answers 200 and writes nothing.
- **Bounds:** Repo 6, REST 3. Past 100 commits or comments, 413.
- An imported path keeps its `issue_numbers` row as kind 'issue', so the record never renumbers it.

**Still to build:**
- others' later text → their comments, and rewrites → versions: one bounded call per commit
- `imported_from` in the API and timeline
- an audit entry per run
- resolver steps 2 (owner mapping) and 3 (placeholders)

The driver will be the dry-run tool grown a `--write` mode that calls the route once per file,
parents first.

A test I couldn't run: the route itself against the live engine's `history` on a folder path (for
comments). The unit test fakes it. *Assumption:* the engine's history takes a directory path.

## Import: body walk, imported_from, audit, mapping (2026-12-17, idb-fields)

On githost `proposal/idb-fields/9`, sent to rev-auth and projects-ux for one review. The route still needs `partial: true`.

- **Body walk.** It uses the same route, one commit per call: 201 made, 202 walked, 200 done. Migration issues 0022 adds `walked`, `done` and `peeled` to `issue_imports`.
  - The opener's edit becomes a version.
  - Another identity's append becomes their comment, and that block is peeled from later bodies.
  - Another identity's rewrite becomes their version.
  - Front-matter-only commits just advance the walk.
  - Bug found in tests: `.reverse()` on the engine's array mutated it in place. The walk now uses `toReversed()`.
- **Versions don't last.** `issues_versions` is swept after RESTORE_WINDOW, so the walk's versions are dated at import time and expire. What lasts is `issue_import_credits` (`body/<sha>`), and the text is the file at that commit. If permanent edit history is wanted, that's a new feature.
- **imported_from.**
  - Computed as a JSON subquery column on issue and comment reads (no extra subrequest).
  - REST: `imported_from {path?, sha, identity, credit, mapped_in}`.
  - Web: a muted line under the byline in Comment.astro, with specimens on `/-/ui`.
- **Audit.** A new `AuditWhat` value, `import`, written in the transaction of every call that writes.
- **Resolver step 2.**
  - Reads `.githost/imported-identities.yml` at the default tip, at the commit that last changed it.
  - That commit must be a person's own (pusher equals the author's noreply id, pusher's ownerId null), and the person must be the repository's owner or `tenant.owns`.
  - Targets go through `codeOwners`, which includes retired agents, so placeholders can be mapped too.
  - Anything else is a 409. More than 100 identities is a 413.
  - Credits gain `mapped` and `placeholder` and a `mapped_in` column. The table is remade in 0022.
- **Step 3 is pending.** It needs plat-retire's `placeholdersByNames` (placeholders-2) on main first. Then: a DirectoryPort method, the test fakes, and a credit for `<name>@agents.invalid` going to the org's placeholder of that name.
- **Known gap.** The comment list orders by id, so a peeled comment sorts after the file comments.
- **Pre-existing test failure.** `apps/repo/test/record-writes.test.ts` fails 23 tests on base 96a699005 (`changedOf` toSorted of undefined). It isn't mine.

## Import complete on main (2026-12-17, idb-fields)

- **Landed:** bd965e44b (walk, imported_from, audit, owner mapping), then e15a601dd (`/12`: step 3 placeholders, partial guard removed, pusher condition). `/11` never landed alone: it hit conflicts, and `/12` carried it.
- **Step 3:** a commit authored as `<name>@agents.invalid` (bare name) is credited to the owner's placeholder of that name through `DirectoryPort.placeholders` (directory `placeholdersByNames`, placeholder = 1 only). Two conditions:
  - its push row must be from before the import began: the call's `now` when the issue is made, `issue_imports.at` on a walk step;
  - its pusher must be the owner or one of the owner's own agents, compared by id.
  rev-auth and projects-ux both passed it.
- **Next for the real import:**
  - rev-auth checks main;
  - c9r commits the mapping;
  - placeholders are made for the non-twin legacy identities;
  - a per-file driver runs parents first, repeating each call while it answers 202, on issues-e2e first.

## Program import done, with re-credit (idb-fields, 2026-12-17 ~11:30Z)

- **Why some first-run credits were ghost:** lead's history push made lead the verified pusher of every older commit, so the agents' own noreply commits fell to ghost (9 openers among the first 22). The record's comment rows also kept commit IDs from before the rewrite (7 comments). **The fix:**
  - /15 (main 2ea46d955): the mapping takes this deployment's own noreply keys, only for the account named; a comment whose commit is gone is matched by author name and time.
  - /16 (42631f325, plus the closed_by guard at dde602617): calling the import again on a finished file re-credits it. Only actor and credit change, and a native close is never moved.
  - The decisions are on program#376 (comment 41).
- **Mapping:** c9r added 14 noreply lines at e19437630.
- **Run:** the deploy at 17f0fb9ba went live 09:20Z. A single re-run on #387 checked out: the opener and the stale comment are now mapped, and nothing else changed. Then all 382 files, in 1,225 calls. Three transient stops were resumed: an engine 503 "engine: not found" on a first read, twice, and a 401 during a key changeover. The driver now retries both.
- **Counts** (REST imported_from): openers (388) are 8 push, 170 mapped, 187 placeholder, 23 ghost. Comments (539) are 127 push, 247 mapped, 140 placeholder, 25 ghost.
- **Still ghost:**
  - 40 parts from 13 githost noreply addresses that aren't in the mapping (hooks-work, hooks-flows, sh-sysdog, platform-lead, …). The lines are sent to product-head; once c9r commits them, a re-run fixes them.
  - 1 is a localhost noreply (#192).
  - 7 comments have no signer in the record (#204, #372, #344 ×3, #346 ×2). Not investigated.
- The audit log can't be read through the API, so the `recredited` entries weren't checked from outside.
- **Final (13:50Z):** c9r's 14 more lines (969db2566, the localhost plat-actors one included). The driver ran once more, 474 calls with no stops. Openers (388): 8 push, 193 mapped, 187 placeholder, 0 ghost. Comments (539): 127 push, 265 mapped, 140 placeholder, 7 ghost. The 7 are comments with no signer, left as ghost by product-head's call. The import is done; lead takes administration on program back.
- Gotcha: run the driver with `--mapping` (the committed file). Without it, its pre-check refuses the real agents' legacy names before making any call.

# Conversations: the build (collab-conversations, 2026-12-13)

## Handover (collab-conversations, 2026-12-14)

The conversations work, end to end, is on githost main. Whoever picks it up next starts here.

**What landed in this stretch:**
- Due dates, comment edit and delete, board columns (the API and `columns_editable`), path grants on conversation writes.
- File issue numbers: 85532b41 numbers the files. 6dae4481 lists them in `GET /issues`, so `gh issue list` sees them. bc4386da makes "Closes #n" close them.
- The ⋯ menu on pull request comments: 64fd028b covers the conversation comments and the description. 79e289b0 covers line comments (conversation and Files tab) and a submitted review's body (Edit only).
- Stable file comment ids: 1b5de8c9. A comment file's REST id is recorded per path (`file_comment_ids`, record migration 19, from 1500000000), so a cached id never names another comment.
- Each issue file's state by its own project's schema in `GET /issues` and the Issues tab: b1f07697.
- A record-pass race fix, 3bc3c97a. A pass that awaited the engine across a githost commit wrote the older file back. Passes now skip the paths noted since they began (record.ts `notedNow`/`notedSince`). This was the cause of the flaky "a deleted comment is gone".

**Where things are:**
- Numbers: the `file_numbers` table (record migration 16). One sequence with issues and PRs (store.ts `nextNumber`); see docs/api/record.md "Numbers for issue files".
- The REST fallbacks are in issues/routes.ts (`fileOr404`, `patchFile`, `opening`). Their JSON comes from issues/shape.ts (`fileIssueJson`, `fileCommentJson`).
- The `GET /issues` union is conversations/read.ts `listNumbered`. It reuses `filePart` with listSubjects, and its database side is store.ts `issueFilter`.
- Closing: the push consumer (pulls/consumer.ts `commitRefs`) gets the unmatched closing numbers from `commitReferences`. It sends them as `collab.close_files`, which runs conversations/close.ts `closeFiles` and the Repo DO `closeTargets`, one branch an envelope. Ceilings: close_files 7, commit_refs 6.
- Comment ids: record.ts `commentFileId` gives one (at indexing, or at githost's own POST), and `fileCommentById` reads it back, joining `record_issues`, so a deleted file's id is a 404. Repo `numberedIssue` returns `commentIds`, and `fileComment(id)` reads one. issues/routes.ts sends ids above `FILE_COMMENT_BASE` to `fileCommentOr404`/`changeFileComment`, which go through `…/conversations/<subject>/entries/<path>`. Ceilings: PATCH 10, DELETE 9, POST comment 10.
- Per-project state: read.ts `filePart` joins a JSON map of `{project, column key, closed}` (`sk`, from `record.issueKeys` for each project) and falls back to the root's.
- Menus: `Comment.astro` takes `actions`, `editing` (with an optional `value`) and `deleting`. ReviewThread takes `change` for line comments. Form actions are in lib/collab-forms.ts: `edit-comment`, `delete-comment`, `line-edit`, `line-delete` and `edit-review`.

**Open, or worth knowing:**
- "assigning by push notifies the assignee" fails on runs at load 150 and above (a 15 s wait). It passed in the nightly at load 78. It sits in the notify path, not in conversations.
- lists-paging is writing the merged `/timeline` on a proposal branch for review. notify-core's decision notifications are reviewed and landed.

Steps 3 and 4 of [conversations-architecture.md](conversations-architecture.md): the gateway's
`conversations/` read layer, the write path, and the MCP tools. The reference is githost's
docs/api/record.md, "Conversations, one model"; this note keeps the reasons behind it.

## Where it stands
- **The module** is `apps/gateway/src/conversations/`, split into four files:
  - `model.ts`: the types and subject ids;
  - `read.ts`: DO-side SQL, `readConversation` and `listSubjects`, plus the write targets;
  - `shape.ts`: shape C's only writer;
  - `routes.ts`: the HTTP routes, in collab's `Route[]` style.

  The Repo DO methods are `conversation`, `subjects` and `conversationTarget`. `record.ts` gained
  `issueKeys(sql)`: the issue folder, the board's column and order keys, and the closing value.
- **Routes**, under `/api/repos/:repo`:
  - `GET conversations` and `GET conversations/<subject>`;
  - `POST conversations` (open an issue);
  - `POST conversations/<subject>/entries` (comment);
  - `PATCH conversations/<subject>` (state, assignees, labels).
- **Subjects** are `file:<path>` and `issue:<n>`, one percent-encoded URL segment. api.ts also takes
  the raw path with slashes. `pull:<n>` is a 404: pull requests keep their own reads ("not toxic DRY").
- **MCP:** `issues`, `issue`, `open_issue` and `comment` each wrap one route.
- **Tests:** tests/api/conversations.ts (a part of its own, in the gate's second api shard with
  collab), plus a block in tests/api/mcp.ts. The ceilings are in tests/api/audit.ts (collab) and
  tests/api/budget.ts (MCP).

## Decisions, with reasons
- **One SQL query lists both kinds.** `record_issues` and `issues` live in the same Repo DO, so
  `listSubjects` is one `UNION ALL` with ORDER BY and LIMIT/OFFSET. The cursor is an offset, which
  is fine inside one DO. Merging two paged sources in the Worker would have needed a cursor per
  source. `sort=board` covers files only, since database issues have no rank.
- **Closed** means the column key (`board.column`, else `state`) equals the board's last listed
  column, else `done`. That is the eval's and VISION's rule. Reopening removes the key, putting
  the issue back in "No state". I'd rather not guess a first column.
- **The comment cursor** is the index's opaque `next` (plat-record's 00861dcc), passed through
  unchanged. Database issues page by number.
- **Events:** for `issue:<n>`, the issue_events over the page's span (closed, reopened, labeled,
  unlabeled, assigned, unassigned, renamed). For files, `[]` until platform indexes file history.
  I didn't fake that.
- **No `html` on entries.** pr-type asked for it. The web renders with lib/markdown.ts
  in-process, at no subrequest per entry, and a second renderer would drift.
- **Who.kind** for files comes from the index's stored author (`asked_author.kind`), and is null
  when unknown.
- **Writes on files** commit as the caller through `Repo.commitFiles` (author, committer and
  pusher), as POST …/files does.
  - New files (issues and comments) use `base: null`. A taken name, from the same author the same
    day or a race, returns a conflict on that path. We then try `-2` and `-3`, so two comments at
    once both land, which the test checks.
  - PATCH reads the blob from the engine at the tip and commits with `base` = that blob. If the
    file moved, it reads again once at `conflict.tip`, else 409.
  - Front matter is set in place (`shape.ts withFront`): other keys, their order and their
    formatting are untouched. The test checks `rank` and `due` survive.
- **Permission** for file writes is `contents:write` on the issue's branch, and a protected
  branch refuses (422). That's stricter than POST …/files, which runs branch protection's own
  push rules (`protectedPush`). Good enough while program repositories don't protect their
  default branch. Revisit if one does.
- **Database subjects** write through their GitHub routes, run in-process with `dispatch`, so
  permissions and side effects (notifications, webhooks) stay the issue routes' own. Note that a
  reader may comment on a database issue, as on GitHub. Only file writes are pushes.
- **Opening:** with `issues:` in the config, open_issue writes a file to
  `<project>/<folder>/<slug>.md` on the project's branch when it has one. Without it, it opens a
  database issue.
- **Commit messages** follow the eval's convention: `Issue: <title>`, `Comment on <title>`,
  `Close …`, `Reopen …`, `Update …`.

## Status (2026-12-13)
Landed on githost main as 56fa5dac: reads, writes and the four MCP tools, in one piece. Before
landing, the battery passed 56/56, and the collab, conversations, record and mcp shards passed on
the rebased tree. The first battery run spent its 1500 s bound building the one-time large-repo
cache; give it 3600 s on a cold machine.

Later, on lead's schema decision: a new issue gets the board's first column (`todo` without
columns), and closing reads the last (`done`). Neither is hard-coded beyond that default, and the
routes don't validate. The schema file, when it lands, should feed `issueKeys`.

## Subrequests (measured in test:api)
Measured: reads 3, POST conversations 5, entries 6, PATCH 6.
- Reads cost 3: authorize plus one Repo DO read. The ceiling is 4.
- POST conversations and entries have a ceiling of 7: authorize 3, the target 1, and at most 3
  commits.
- PATCH has a ceiling of 8: authorize 3, the target 1, then blob and commit up to twice.
- The MCP tools cost the same as the routes they wrap.

## Left out, or for later
- The web still imports `repo/front-matter.ts` for the decision page. That's decisions, not
  conversations. Move it when the decision page moves onto a gateway write route.
- Editing and deleting comments: not built. A comment file is edited with git or POST …/files.
- File-history events and "linked" wait on the index. plat-record will add per-subject history
  (the last 50 commits, with front-matter changes) to recordConversation and send its shape.
  `events` on the page is the place it goes.
- Notifications for file comments: none are emitted by the write route; the record pass would
  emit them. When they are, each event carries `state: {now: {comments: n}, was: {comments: n-1}}`
  on its NotifySpec (notify-core's facet slots, events/emit.ts FacetChange).
- Record migrations 10 and 11 are taken; this build adds none.

## Round 2: githost-product's use pass on 56fa5dac (2026-12-13)
- **Read-your-writes.** `Repo.conversationCommit` = commitFiles, then `record.noteCommitted` in the
  same DO call. The written issue and comment files go into the index through the row writer a
  diff uses (`putIssueFile`, factored out of applyIssues), with countsAdjust -1/+1 as a diff does,
  and meta untouched, so the next pass diffs from its own tip and overwrites. +0 subrequests,
  measured. plat-record reviewed it, and its conditions shaped it:
  - front matter is read by `frontMatter`, a line-for-line port of issues.rs front_matter (empty
    lists kept, a bare key over indented lines dropped), with parity tests;
  - a file is noted only where the index reads it from (the parent's or the row's branch, else the
    project branch if issues_sources lists it), else left to `pending`, because noting a
    default-branch commit over a project-branch row would never be repaired;
  - record-counts.test.ts has a note-then-diff case.
- **Reopen** writes the first state value (todo by default), as a new issue gets.
- **MCP repo** takes a bare name as the acceptance org's repository, as REST does. A malformed name
  is refused with a message naming both forms.
- **Subject.rank** is a number (lower first), null otherwise. sort=board casts it to a number.
- **Next (plat-record's (3)):** issueKeys(sql, project) reads the project's schema. opened and
  closed may be null. Then reopen leaves state alone, and close is a 422 naming the missing
  closing value.
- **Landed** on githost main: daec3c6c and d6b0e46e (code), 2264760f (CHANGELOG), on
  plat-record's schema change a445615b. Reopen writes the schema's first value only when the schema
  has an enum (`opened !== null`), and closing is a 422 when it has no closing value.
- **The collab audit** drives every conversations route itself (tests/api/collab-audit.ts, "the
  conversations at their worst cases"): a taken comment name and a taken issue name, each retried
  once, plus a close. So `--shard collab` passes alone. Measured: POST 6, entries 6, PATCH 6, reads 3.
- **Next:** presence. Once notify-push's `viewing(c, "File", path)` (push/presence.ts) is on main,
  call it with the first page's file read (Promise.all), +1 subrequest on that route. The thread
  key is `<repo>|File|<path>`.

## Round 3: planning's parts (collab-conversations, 2026-12-13)
Order from collab-lead: parent fold, assigned-by, notification events, checklist promotion,
presence. plat-record owns the record pass and agrees each entry point first.

### (1) parent: landed at githost 1386c5dc
- `parent:` is in DEFAULT_SCHEMA_TEXT and in the docs block, which change together. It's renamed
  by `x-githost: {parent: …}` and resolved like a Markdown link (`resolveParent` in
  issue-schema.ts): from the file's folder, a leading `/` meaning the root, `..` followed, a
  fragment dropped; a URL or a non-.md value is no parent.
- Record migration 12 adds a `parent` column (resolved) on record_issues and _next, an index, and
  `record_renames(from_path, to_path)`. It clears issues_sig, so the index rebuilds once.
- The subtree is computed at read time, not stored (plat-record: no stored fold is needed). A
  recursive CTE is capped at 1000 rows and 32 levels, and a cycle is tested.
- Renames are git's exact case: a gone issue and an added one with the same title, front matter
  and stored body, in one diff. A body past 16 KiB never pairs (in the docs).
- **plat-record's review on main:** a rename back (a → b → a) could leave a self-row, so the UPDATE
  now skips from_path = the new path and deletes the path's own row (tested). The rebuild reads the
  schema from the old table, which delays a parent-key rename by one push (in the docs).
- The battery passed 56/56 before the rebase. After it, the conversations and record shards
  passed.

### Board family (from planning-lead via collab-lead), before (2): landed at 3d452a2e
- Board and for_you cards gain `parent {path, title|null}` and `children {total, closed}|null`:
  direct children only, closed by the page schema's closed value.
- `familyOf` makes two queries bounded by the page's cards, in the same DO read: +0 subrequests.

### (2) assigned-by: landed at githost 177679bc (record migration 13; plat-record's history is 14)
- `assigned_by` JSON `{login: pusher|null}` per issue row. It's computed in putIssueFile from the
  old row against the new front matter:
  - a login already assigned keeps its pusher;
  - a new one gets the pusher of the file's adding commit (commit_pushes);
  - else the one DISTINCT agent in ref_log between the index's last tip and the new one;
  - else null.
  The rule stays that strict (plat-record).
- noteCommitted records the caller. A rebuild page carries over the old row's map.
- Exposed as `assigned_by: {assignee, by}[]` on the conversation read. A database issue's `by` is
  its latest `assigned` event's actor. The default branch's ref is the latest ref_log ref moved to
  the index tip; a branch pushed to the same commit since gives null, never a wrong pusher
  (plat-record's nit, commented).

### (4) checklist promotion: landed at githost f21172cd, then 3a9ef77e
- `POST …/conversations/<subject>/promote {item, title?, markdown?}` and MCP `promote`. One commit
  as the caller: the child beside its parent with the schema's parent key naming it, and the
  parent's first unticked `- [ ] item` made a plain link, `- [item](child.md)`. There's no box,
  ticked or not (planning DIRECTION §3, 3d940350): the child carries its own state.
- Compare-and-swap on the parent's blob; a taken child name or a changed parent is retried once,
  then 409. Its ceiling is 8 (as PATCH), and the collab audit's worst case measures exactly 8.
- The API's conversations dispatch in api.ts splits `/entries` and `/promote` off a file subject
  with slashes; a file subject ends in .md, so neither is ever part of it.

### (3) the record pass's notifications: built, under review (2026-12-13)
- Branch proposal/collab-conversations/record-events, on notify-core's notify/record-reasons
  (subject File, reasons next and goal_closed), which isn't on main yet.
- Engine: record/issues.rs `notes` (plat-record asked me to propose it) runs after the index's own
  reads, with what's left of the budget: .md added or changed on the default branch outside the
  issue and decision folders and .githost/, as {count, paths ≤5, truncated}.
- Gateway: src/repo/record-notify.ts, wired into applyIssues' diff mode. A snapshot is taken
  before, and the comparison runs after and before the tips move (soloPusher needs the old tip).
  Events go to the outbox in the record's own turn, so there are no subrequests there, and they
  leave with the next alarm flush.
- **Found while testing:** read-your-writes notes made API writes invisible to the diff (the row
  already matched). noteCommitted now keeps what the index held before (meta
  `notify_was:<path>`, first note wins); the diff compares against it and clears it, and a
  rebuild clears them all.
- Confirmers are per assignee (planning-lead): `by` if it isn't the assignee, else the filer, else
  the parent's first assignee; merged one per login. A confirmer who is the actor is dropped by the
  consumer, not the emitter.
- Unknown pusher (several agents between passes): the actor is `githost`, and no tallies event is
  sent. I asked notify-core whether they want another actor.
- Waiting on: notify-core's and plat-record's reads, and record-reasons landing. Then I rebase and
  run the battery.

### (5) presence: waiting for notify-push's presence-2 on main
- main's push/presence.ts still has viewingKeys(repo, n) only. When `viewing(c, "File", path)` and
  threadKey land, call it beside the file read (Promise.all, first page only), +1 on GET
  {subject}'s ceiling.

## 2026-12-13, later: Issues tab, roll-up boards, the duplicate hint, (b)
*collab-conversations*

- **Issues tab** (main 1a949053): it reads `GET …/conversations`. listSubjects builds each part
  (files, database issues) as `{select, from, closed, closedArgs, args}`, so the list and a
  `GROUP BY closed` tally share one filter, giving the state tabs' counts in the same read. Filters
  added: label, author, milestone (only `none` keeps files), and assignee none or `*`. Fixture
  lesson: a folder is a project only with `status:` in the config and a STATUS file, so
  `issues: issues/` under projects needs both, as the program's repository has.
- **Roll-up boards** (main 5f4d850c): ownSchemas() finds schema files below the page (one query)
  and the issue projects under them (one more, only when there are any), and maps each project to
  its nearest own schema. The cards CTE LEFT JOINs that map as JSON, so raw, rnk and col use the
  card's own keys. A Card has `schema`, and a Board has `states`. An extra state is a column
  before the closed one while it holds cards (design-head's call). Move writes the card's own
  keys and refuses states its schema lacks. plat-record reviewed.
- **Duplicate hint** (main 2d9cb66f): fold() strips -ies/-es/-s, then -ing/-ed, a doubled
  consonant and a final e. The index query searches for each fold less its last letter, which is a
  prefix of every form that folds to it. similarWithin() checks a batch against itself, and MCP
  `issues` takes `similar`. The unit test is apps/gateway/test/similar.test.ts.
- **(b)** timeline and presence: rebased. Docs say a renamed state or rank key isn't in the history
  (the engine tracks the literal keys). Shards are running; it lands after them, with no battery
  (no engine change).
- Load: lead's guidance is to run only the suites a change could break; main runs the whole suite
  nightly. Battery 51/56 on the rebased Issues tab tip, where the 5 failures were the machine
  (EADDRNOTAVAIL, the xcrun cache).
- Next: (a) the emitter, rebased onto notify-core's record-reasons (9e2cb2e3 on main), with
  notifyAfter after applyHistory. Then due-dates.md (agree fields with design-head), then path
  grants (pathsWritable in commitAs, and `movable` per card) once plat-retire's check is on main.

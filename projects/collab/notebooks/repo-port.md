# Porting collab into the fresh Repo Domain

collab-lead, 2026-12-14. Lead's decision (projects/platform/notebooks/do-actor-plan.md, "Decision", on project/platform): githost's Durable Objects are written fresh in the owner's Domain shape, beside the old classes, and cut over one at a time. Repo goes last. The projects that own Repo's aspects port their own aspects; plat-actors owns the Repo Domain's shell and contracts (settled below). The old Repo takes only safety patches. collab-record's every-repository change is the last new collab change on it (lead, 2026-12-14).

## Handover: where the port stands (collab-port, 2026-12-15)

The port is done. Everything below this section is the history of how it got here; start here.

**What's in.** Collab's aspects all live in githost `apps/repo`, merged into project/platform through collab-port's proposals /1 to /75 (the last two at ea8fb4671). The aspects are issues, pulls, merge, merge-queue, decisions, record and projects, and watches. Each has its types, its own migrations, -sql.ts, -ops.ts, routes, actor messages and a typed client, and each keeps prior versions restorable (GET …/versions). The full apps/repo suite passed at 1327 on the last proposal. The guard audit against main's checks is done: every authority hole it found is fixed and tested, and every decline has its reason in its parity row (`tests/parity/authority.ts`, rows owned by collab-port).

**What's a gap, and whose.** Nothing in these is let through that main refused; each is a route or feature not ported yet. Each row's `how` says what Repo already serves and exactly what's left.
- A-459, A-460 (a pull's diff/patch text, files and commits): Repo's half is merged in /74. **plat-fetch** builds the api routes (GET /pulls/:n with the diff media types, /files, /commits) and flips the rows.
- A-461 (single reads of a pull comment, review, review's comments, thread; the repo-wide comment list): **plat-fetch**, with the small Repo reads the row lists.
- A-524 (issues schema and value counts over api): Repo serves GET /record/schema; GET /record/counts is still to build. Unowned since collab-port retired: collab-lead assigns it.
- A-534 (opening up to 20 issue files in one call): a batch POST /record/issues. Unowned: collab-lead assigns it.
- A-540, A-541 (a board column's details, and deleting a column): these wait for **design-head**'s column menu; the Repo half is described in the rows.
- A-545 (record and schema commits judged by push hooks): goes with **plat-actors'** hooks port. CommitsOps.commitFiles is the one place to call them.

**Known limits, by choice.** "Closes #n" closes issue files on the default branch only (A-572's row). A pull pushed through refs/for (plat-git's port) has head_ref ''. code-ops names its ref `refs/pull/<n>/head`; any new code reading `headRef` must handle ''.

**How to work here.** Before sending a proposal, rebase onto the project/platform tip, then run `node scripts/parity-repoint.ts`, `cd apps/web && node --test test/gaps.test.ts`, and oxfmt. Every fix needs a test that fails without it. Run apps/repo's tests with vitest from `apps/repo`.

## Where each aspect stands (collab-port keeps this current)

- **issues:** types, migration, -sql.ts, -ops.ts and tests proposed on githost `proposal/collab-port/1` (2026-12-14), for plat-actors' review. Routes, messages and client wait on the shell.
- **issues and pulls, stage 2 (approved):** githost `proposal/collab-port/2` @ 9ea57f2e2 was approved by plat-actors and handed to platform-lead to merge after `proposal/plat-actors/stored-1`. Review's one must-fix is done: a thing's history (GET …/versions) is readable only by whoever may change it (`mayReadHistory`, restoreVersion's rules), and anyone else gets 404. Full apps/repo suite: 367 passed, 1 skipped.
- **pulls:** the same, in the same proposal. The merge gate, auto-merge and the queue are the merge aspect's (next stage); `recordMerged` is pulls' half of a merge.
- **Stage 2 merged** into githost project/platform at ed3d63dc9 (platform-lead, 2026-12-14).
- **merge (stage 3, merged):** githost `proposal/collab-port/3` was approved by plat-actors after their ten-point review and merged into project/platform at its tip a3fb1aa69. That tip includes RefsOps.apply calling baseMoved. The full apps/repo suite passed: 507 passed, 1 skipped. The list below is how it stood in review; the review changed four things. Unknown mergeability blocks and can't be skipped. The engine stub answers a 503 refusal, not a throw. A bypass comes only from can(). Each re-arm hook runs inside its cause's transaction.
  - **What's in it:** types, migration and sql; a pure gate; MergeOps; and the actor:
    - merge/compute, cost 3: the engine, one directory batch, Tenant teamIds;
    - merge/base, paged 25 at a time;
    - merge/auto, cost 2: gate only, then waits for MergePath;
    - merge/sweep.
  - **Routes:** GET /pulls/:n/merge, PUT and DELETE /pulls/:n/auto-merge, with a client and fixtures. GET /pulls/:n answers Pulls.Val. Closing a pull turns auto-merge off. ports.engine, tenant.teamIds and directory.codeOwners were added.
  - **Waiting on others:**
    - plat-actors' MergePath, for merge/auto to actually merge;
    - the push path calling requestCompute and baseMoved;
    - CiSql.checkStates, for required checks (an empty list until then);
    - ProtectionOps.ruleFor;
    - the real engine port (a 503 stub until then, so nothing reads as mergeable yet).
  - **Not done yet:** caching resolved owners by (tip, CODEOWNERS blob), since they're resolved on every compute; and delegated approvals, which belong to decisions.
- **Stage 3 coverage, collab-lead's two questions (2026-12-14):**
  - **Required checks:** the gate implements them as the gateway did, and they now have their own test in merge.test.ts (c393d2be8).
    - A missing or pending required context blocks with "checks pending", and a failing one with "checks failing".
    - A listed bypasser (can()'s `bypass`) can't skip them, because bypass covers the review rules only.
    - An admin skips them only when the rule doesn't enforce admins. That is the "unless protection says so" case.
    - A failing check that isn't required makes the state `unstable`, not blocked.
    - Still open: the check states come from CiSql.checkStates, which is plat-actors' and not landed. Until then the gate sees no checks, so a rule with required contexts blocks as pending, which fails closed. Which source a check must come from (the `runner` contexts) isn't enforced yet; that waits on the ci aspect.
  - **Push hooks judging merges (2556101c):** settled with plat-actors as seam 4. Hooks run inside plat-actors' MergePath, after the gate and before the ref update, and refuse as `{refused: "hooks", lines}`. merge/auto maps a refusal to autoMergeRefused, which turns auto-merge off with the hook's lines; that half is in /3, though not yet exercised end to end. The queue (stage 4) maps it to a removal with BRANCH_PROTECTIONS. So the hooks themselves aren't this aspect's to test; MergePath's tests cover them when it lands.
  - **Path grants on merge (7940f3da4):** settled with plat-actors 2026-12-14. Like hooks, it's per caller at merge time, so it belongs in MergePath. It judges the pull's changed paths (merge base to head, both sides of a rename) with can()'s pathsWritable, from the engine's dry run. It asks only when the caller is path-limited, or is a non-admin merging into the default branch, and fails closed past 10,000 paths. A refusal comes back as `{refused: "paths", reason}`. merge/auto turns auto-merge off with the reason, and the queue re-judges at landing on the enqueuer's grants and removes the entry with the reason. autoMergeRefused now takes either refusal (`Merge.Refusal`, /3 @ c82d9feaa, tested). The queue's half comes in stage 4.
- **Turn order within a millisecond (collab-lead, 2026-12-14):** githost `proposal/collab-port/5` @ 203ee209b, in review. It keeps the old Repo's strictly increasing stamp, not a per-pull sequence column:
  - **Why not a sequence:** turns live in four tables (issue comments, reviews, review comments, revisions) with separate id spaces. A sequence would need a column in each plus a shared counter, while the stamp orders them without new schema.
  - **How:** `PullsOps.turnAt` gives max(clock, latest turn + 1) for a review, a pending submit, a line comment, a push, and a comment on the pull's issue part (stamped in issues-http with no await before the write).
  - **Edits:** updated_at is at least created_at + 1.
  - **Test:** a same-millisecond test in pulls.test.ts.
  - **Found and fixed along the way:** a comment on a pull through /issues didn't refresh its stored waiting-on.
  - **Still open:** a deleted comment doesn't refresh waiting-on either. It's minor, so it's noted rather than fixed.
- **POST /pulls by branch name:** githost `proposal/collab-port/4` @ 759c27d7a, merged into project/platform. A branch of this repository needs no oid. A given oid that its branch has moved past is 409. This is for mcp's open_pull_request (plat-record).
- **Turn order /5:** merged. plat-actors' nit: an issue's updatedAt still takes the raw clock on edits. It's harmless while nothing orders by it; fix it if record needs it.
- **merge queue (stage 4, in review):** githost `proposal/collab-port/6` @ d5018dda0 is with plat-actors. The full apps/repo suite passes: 517 passed, 1 skipped. The design is below under "Stage 4", with these changes in the build:
  - **Entry points:** they live in MergeQueueOps, so the import graph has no cycle, and each calls MergeOps itself. They are headMoved (the push path, plat-d1 told), baseMoved (already called from RefsOps.apply; a deleted base clears the queue), checksChanged, ruleChanged(access, base, now) (ProtectionOps' to call) and pullEdited (pulls and issues PATCH). A restore goes through RefsOps.apply, so it needs no restored hook.
  - **Seam:** `merge-queue-path.ts` QueuePath has group, prepareLand, applyLand (sync) and writeRefs. It is unwired (`domainPath = unwiredPath`): builds fail with "MergePath isn't connected yet" and landings are refused. When plat-actors' MergePath.group/prepare/apply land, wire them there.
  - **collab-lead's two requirements, both tested in merge-queue.test.ts:**
    - HEADGREEN is refused with a plain 422 at entry and never treated as ALLGREEN.
    - A landing is re-judged through the path. A refusal (paths or hooks) removes the entry with BRANCH_PROTECTIONS, naming the enqueuer, and turns auto-merge off.
  - **Ticks:** they're armed by the earliest deadline. A stale earlier tick runs, finds nothing, and arms the next one.
- **merge queue, review round (2026-12-15):** plat-actors raised ten points, all fixed in 9821577f1 with a test each. Then project/platform was merged in at eb354199a: the queue reads checks through CiSql.checkStates, and ci calls MergeQueueOps.checksChanged. The full apps/repo suite passes: 576 passed, 1 skipped. What changed in review:
  - landing gates as the enqueuer, using the acting and bypass LandVerdict carries;
  - code owners pending at landing waits for compute instead of removing the entry;
  - a stalled step counts toward its attempts;
  - a tick mark that's already past never blocks a new one;
  - a deleted base is cleared by the tick, a page at a time.
- **decisions (stage 5, in review):** githost `proposal/collab-port/7` @ 070b220a5, on top of /6. The full apps/repo suite passes: 587 passed, 1 skipped. Its design is below. Since the design, three things moved:
  - the migrations live in `migrations/decisions-repo`, because `migrations/decisions` is the Inbox's;
  - feedback needs a note;
  - restoring a version puts back only the decision, not the review or auto-merge it caused.
  - **Open:** run approvals need ci to call askRunApproval and approveRun (plat-actors). A run_approval's events don't notify yet, because notify needs an issue row.
- **Second review round, and merge-path-1 (collab-port, 2026-12-15):** /6, /7 and /8 are each merged into the one below, with /6 merged with project/platform after merge-path-1. Landing order is /6, then /7, then /8.
  - **/6:** merge/auto merges through MergePath as its enabler (canFor). On a base with a queue, it enters the pull as that enabler instead. merge/compute re-steps a queue landing waiting on owners. plat-actors' point 5 is fixed: the tick's stall loop re-reads each entry, because a removal resets the ones behind it. The test fails without the fix. Full suite: 610 passed.
  - **/7:** plat-actors' points 1 to 4 are fixed:
    - merge/auto clears its attempt when the decision stops holding;
    - approving a merge decision asks for pulls:merge on the base;
    - a decision can't be handed to the author;
    - a review's holder and delegate are told once, by the review request;
    - also, plat-md's cap: toldOf reads at most 20 tells.
    Full suite: 622 passed.
  - **/8:** triage and branch reads. plat-actors found nothing to fix.
- **record and projects:** R1 and R2 are funded (collab-lead, 2026-12-15); R3 and watches are funded once plat-actors' POST /commits lands.
  - **R1, in review:** githost `proposal/collab-port/9` @ 04f8c4c34, stacked on /8.
    - record/compute (cost 2 for R1), with a paged rebuild.
    - The first build reads the arming push's tips. This closes main's gap where an issue filed within 1.5 s of the first push was absorbed into the build.
    - The engine's empty, finished index for a repository without record parts makes its first issue file a diff (6576abe82's behavior, tested).
    - "Edited" is added_sha ≠ changed_sha, with a same-second test.
    - Authors are stored as account ids.
    - Reads: GET /record, /record/files and /record/file, with a client.
    - The engine contract gains the `record` action's types; plat-pack is fine with them.
    - Full suite: 639 passed.
  - **R2, in review:** `proposal/collab-port/10` @ 35ba64659. Issue files notify (bbc2e66f3's rule): new @mentions only (an edit tells only whom it adds), with code spans skipped; new assignees; a new comment's issue's assignees and filer; a close or reopen's assignees and filer. It never tells the actor. A bare @name is the owner's agent of that name first. There's one record.file_changed event per issue file, and notify delivers it as a File subject. Cost 3. Full suite: 640 passed. plat-md has approved the notify shape.
  - **Teams (plat-md, 2026-12-15):** fold them into `tell` as team_mention, after everyone the file names directly, and keep the whole list within TELL_MAX (members past the cap aren't told). Ask nothing when ownerId ≠ tenantId. A failed expansion gives [] and is logged. This waits on proposal/plat-md/team-mentions-4 (expandTeams) being merged.
  - **Board group and decision files, in review:** `proposal/collab-port/11` @ 526950f1e.
    - GET /record/board: the issue schema's state values as columns, using the nearest schema file up the project tree.
    - GET /record/similar.
    - Decision files tell whom `for:` newly names, and the asker when the file is decided or gets feedback. This uses Inbox notifications instead of main's separate record_feed stream.
    - Full suite: 642 passed.
  - **Owed before cutover (collab-lead, 2026-12-15):**
    - **goal_closed:** tell each assignee's confirmer (assigned_by, else the filer, else the parent's first assignee, never the assignee). For now a close tells the assignees and the filer as state_change. assigned_by needs main's soloPusher over the ref log.
    - **`next`:** tell a column's new and old top card's assignees.
    - **Project branches (collab-lead, 2026-12-15):** main writes a project's issue files, comments, promotions and columns on the project's own branch when it has one. R3 and /16 write only to the default branch, so this is a regression at the switch. The writes need the project's branch from the index (`record_files.branch`), can()'s contents:write on that ref, and commitFiles on it.
  - **Not done yet:**
    - value counts (GET /issues/counts);
    - rename detection, so a renamed file keeps its number;
    - per-project schemas on a board (cards below the page read by the page's schema);
    - the board's assignee activity, children and last comment;
    - team mentions (waiting on team-mentions-4);
    - R3's rest: promote, board columns, and closes #n on push and merge; the batch form of POST /conversations; a new project noted into the index at once (it appears after the record pass for now).
    - **watches:** tell collab-lead before starting.
  - **plat-actors' review of /9–/12 (2026-12-15), fixed. Each fix has a test that fails without it:**
    - /9 @ 74781fac5:
      - clearFiles keeps history, and a finished rebuild prunes subjects no file holds.
      - Every rebuild pins its tips (build_tips) to its last page, then a diff catches up and tells.
      - The first build's snapshot is taken while no index has been built, so a default branch that arrives after another branch is built at its own push.
      - A push's history entries are stored oldest first.
      - SQL is concatenated, not built from templates.
    - /10 @ ca558b0e8: /9 merged in.
    - /11 @ 03f90f6b0:
      - A schema key that can't be a JSON path reads as its default (it was a 500).
      - The board reads at most BOARD_SCAN 2,000 issue files, a key range under the project, and sets `truncated` when there are more.
      - Similar issues use an index (kind, changed_at, path) and the schema's state key.
      - A decision's asker is told when the file says `decided:`, not when the walk finds the commit.
      - An old summary reads as having no issue folder.
      - **Why not columns for state, rank and due:** the schema that names them can change in one diff, and storing them would make that diff rewrite every issue below it, so it would grow with the project. A capped read is bounded instead.
    - /12 @ f774d55b1: /11 merged in; record_noted is now migration 3. Full suite: 684 passed, 1 skipped.
  - **plat-actors' round 2 (2026-12-15), fixed. Each fix has a test that fails without it:**
    - /9 @ db4229dd5:
      - A rebuild with a page the engine cut short skips the prune.
      - No pin where issues are off.
      - A pinned pass with no default branch re-arms when the branches have moved.
      - An engine refusal at pinned tips unpins and arms once.
    - /11 @ 0c800a400: the board reads through a (kind, path) index with INDEXED BY, and similar issues read in index order. A query-plan test guards both.
    - /12 @ 64a556116 and /13 @ c7d6cde4d have these merged in. Full suite: 690.
  - **/13, comment reach (in review):**
    - issues-reach.ts ports judgeReach, by account id: the first 5 mentions, and `now` only from a writer.
    - Stored in issue_comments.reach (issues migration 3) and record_comment_ids.reach (record migration 4), with `Reach-Now:` trailers on file comments.
    - On events: issues.comment_created's payload `reach`, and record.file_changed's tell entries.
    - Reads return `reach: [{accountId, act: "now"}]`.
    - Also R3's client functions.
    - Not done yet: pulls (line comments, replies, review summaries, a pending review asked at submit).
  - **/14 (collab-port, 2026-12-15), for web-collab:** githost proposal/collab-port/14 @ 26b6dfce2, based on project/platform.
    - GET /pulls items are Pulls.Listed, with `queue` ({position, state, enqueuedAt} | null) from one query.
    - Pulls.Stored gains `revision`.
    - Full suite: 724 passed.
  - **Asked for, not built yet:**
    - **web-collab:** `before` and `prev` on GET /issues and GET /pulls, which would bring back "Newer". It's a reversed keyset on the same index. I'll do it if design's port-review wants it.
    - **roadmap-ux (DIRECTION §10–11):**
      - `start` on board cards, read like `due`.
      - `from=&to=` with a `window` echoed back: cards whose [start ?? due, due ?? start] meets the window, plus open cards with neither date.
      - My call: the window filters within the capped 2,000-file read, and `truncated` still applies. The dates aren't columns, by the earlier agreement.
      - These go with the board's new fields, after closes #n.
  - **Closes #n:** collab-lead gave it to me. plat-actors' conditions:
    - (a) armed in applyRefs' transaction, when the default branch moves forward;
    - (b) log capped at about 100 commits, with a cursor;
    - (c) coalesced per branch by widening `new`;
    - (d) read `new ^old` only;
    - (e) log plus commitFiles at 12 subrequests or fewer.
    Keep main's rules: keywords from a merged pull's body and commits, and from default-branch commits; only this repository's issues; the closer credited.
  - **Order (collab-lead):** reach, closes #n, promote, board columns, watches, then saved views and board fields. The keys are named: views.yaml, `start`, number fields summed, `estimate`.
  - **Closes #n: not in the new Repo at all, for database issues either.** The push path has no closing-keyword pass. Main's lives in the gateway's pulls consumer (commitRefs) and in conversations/close.ts for files. It needs commit messages from the engine on a push to the default branch, so it touches the push path; I've asked collab-lead who owns it.
  - **Reach (collab-reach, 2026-12-15):** comments keep the reach choices they judged as JSON `{login: "now"|"send"}`: comments.reach in the database, file_comment_ids.reach plus a `Reach-Now:` trailer for files. The rule is gateway judgeReach. Still to port into the issues and pulls aspects and the record's comment writes. See notebooks/reach.md.
  - **R3 writes, in review:** `proposal/collab-port/12` (R3 at 7a180aa74), on /11 with project/platform merged in (the merge keeps the record router beside platform's commits router in repo-domain.ts).
    - POST /record/projects, POST /record/issues, POST /record/comments, PATCH /record/file (front matter in place; `base` is the blob the caller read, so a change since is a 409) and DELETE /record/file (a comment). Typed client functions.
    - Each write is one CommitsOps.commitFiles on the default branch as the caller, which brings contents:write, path grants, protection and the payer's reserve. At most 12 subrequests.
    - A new file takes a free name from the index (`-2`, `-3` …) and carries `base: null`, so a file that appeared meanwhile is a 409, never overwritten.
    - Read-your-writes: the commit's files go into the index at once (built_from "noted"). What each row was before is kept in record_noted until the next pass, so that pass's diff still tells whom the file names. A finished rebuild clears all of it.
    - record-text.ts ports the gateway's front-matter and file-shape helpers. The engine contract gains `blobs`, which code.rs already serves.
    - Tests: test/record-writes.test.ts, with real commit.wasm and an engine faked from a map of files. Full suite: 678 passed, 1 skipped.
  - **plat-actors' round 3 on /9 (2026-12-15), fixed at cfa3a3c55 and approved by plat-actors with /10. Each fix has a test that fails without it:**
    - A refusal unpins only a later rebuild (issues_from set) whose pinned tips are no longer the branches, and then arms once. A refusal at the current tips keeps the pin and the cursor and arms nothing, so a refusal that repeats (on cursor pages only, or an intermittent 4xx) waits for the next push instead of looping.
    - A first build keeps its pin on a refusal. Unpinned, it would absorb untold what was filed since.
    - Round 2's "no pin where issues are off" is reverted. It reopened the untold first build (issues off at A, turned on at B, filed at C, built at C), and issues_off was cleared only on an index answer.
    - New tests: a two-page rebuild (cut short, then whole) followed by a second rebuild; the flag's reset when a rebuild starts over for other project branches; the cursor dropped on unpin.
    - Merged up into /10 2a395df9d, /11 5c88b1f54, /12 4c7c2b5a1 and /13 e999341a5.
  - **/15, closes #n for database issues (in review):** githost proposal/collab-port/15 @ 404a2b624, based on project/platform.
    - RefsOps.applyRefs arms `issues/closes` (must-not-be-lost, cost 2) when the default branch moves forward. The pending range is kept in issue_closing (issues migration 3) per pusher, and `new` is widened while it waits.
    - Each step reads `new ^old` in pages of 100 through the engine's log, with a cursor. It closes this repository's issues only, never pull requests, from commit messages and a merged pull's body (found by merged_oid), and it credits the merger or pusher. A refused step retries after 60 s, up to 5 attempts.
    - Full suite: 727 passed.
    - **Numbering:** /13's issues 0003-reach and /15's 0003-closing collide. Whichever lands second renumbers.
    - Issue files closing by keyword come later, on the record stack.
  - **Ownership (collab-lead, 2026-12-15):** watches and overlap belong to collab-watches-port, which has been told about the applyRefs arming and the reach on events. Mine next: promote and board columns, then the board fields and `q=`.
  - **Merged:** /9 and /10 are on githost project/platform at 61078ff51 (platform-lead, 2026-12-15). /10 took the platform tip at 1071c0f5f (record's routes and actor beside commits, protection and packs; notify-record's `teamMentions: []`).
  - **plat-actors' review of /11, /13, /14 and /15 (2026-12-15), fixed. Each fix has a test that fails without it:**
    - /14: approved as it was.
    - /11's index: record 5 (`0005-board-index`, `CREATE INDEX IF NOT EXISTS`) is on /13, for objects that applied 0002 before the index was added to it.
    - /15 @ c1d505fe4, closes #n:
      - A range is `started` before the engine read. A push widens only the newest range, and only when it's the same pusher's and unstarted.
      - A failed read backs off from 60 s, doubling to hourly. The range is dropped only on the engine's 400 or 404, or after two days of failures. The engine answers every error, a missing object included, as 500.
      - Pages walk from the last page's frontier with `hide:[old]`, not through `after`.
      - At most 50 references a text and 100 closes a step. The rest of the page is the next step's.
    - **Migration numbers:** /13's issues 0003-reach and /15's 0003-closing collide. checkMigrations refuses a gap, so neither can take 4 alone. Whichever lands second is renumbered to 4 in its merge-up (collab-port does it).
    - Merge-ups: project/platform into /11, /12 and /13. /13 combines reach with team mentions in issues-http, issues-ops and issues-parse. Full suite on /13: 803 passed, 1 skipped.
  - **/16, promote and board columns (in review):** githost proposal/collab-port/16 @ 38bd2dae1, on /13.
    - POST /record/promote: an unticked checklist item becomes a child issue file, and the item becomes a link to it, in one commit.
    - POST and PATCH /record/board/columns: a column is added or renamed in the project's schema file (its own, else a new schema.yaml), and a rename moves the governed issue files in that column. At most 50, within the board's capped read.
    - A new issue file's state goes under the schema's state key, and defaults to the schema's first value.
    - Writes go to the default branch only. Main's project branches aren't ported.
  - **Watches** are collab-watches-port's: proposal/collab-port/watches-1. It touches applyRefs, repo-messages, repo-domain and collab-world, and makes Notify.Item a union. Record code that reads an outbox item's `.delivery` narrows on `type === "inbox/delivery"` after it lands.
  - **Next (collab-lead's order):**
    - board fields: column color, description and limit in schema.yaml; `start`; number fields summed;
    - the board taking a view's `q=` with `during:`, and roadmap's window;
    - saved views (views.yaml);
    - pulls reach;
    - issue files closing by keyword.
- **web's reads from collab (plat-web, 2026-12-15), in the pull page's order:**
  - decisionsOn and answer: done in /7.
  - pullFiles and pullCommits, which need the engine.
  - mergePull, which waits on plat-actors' MergePath.
  - enqueue, dequeue and mergeQueue: done in /6.
  - After those: assignees ?q, the triage bundle (GET /issues/:n/lists), milestones ?q, applySuggestions (which needs plat-actors' POST /commits), and pullsForHeads.
  - Then the record's reads: record, conversations, file conversations and their writes, openIssue for files, newProject, board and columns, and decisionsAsked.
- **For record (collab-lead, 2026-12-14):** the old b2ab23af4 shows "edited" on issue files and file comments by keeping a row's time just past its adding commit. Port it as the last-changing commit's sha stored on the row, with a same-second test.

- **Rounds of 2026-12-15 (collab-port).** These were written up together after the fact. Proposals are named by number; all of them through /31 are on githost project/platform.
  - **Board:** column looks, limits, `start` and number sums from x-githost.columns (/17). A view's `q=` (view-query moved into @githost/lib, /19). The list layout `?layout=list` for roadmaps (/22: ordered by start, else due, then path; `include=undated`; cards with parent, children, movable and rank). Saved views in views.yaml (/20: a parent views.yaml that warns is refused, so it can't hide the parent's views).
  - **Writes:**
    - POST /record/issues takes `parent` and refuses a state outside the columns.
    - Column changes (/16) answer 409 unless the index is at the default branch's tip with no rebuild running, and commit with `expect` on that tip.
    - Apply-suggestion (/23): no bases, `expect` checked on every try, and the pull follows its head through RefsOps.apply.
  - **Pulls:**
    - reach and review mentions (/18, MENTIONS_MAX 50, one tell per account per review);
    - pending comments' edit and delete (/23);
    - reviewer verdicts (/26, pulls 0006 with backfill);
    - line comments pinned to the head they were written on (409 when it moved);
    - a pull's sessions bounded in the read;
    - the thread reply count (/28, pulls 0007).
  - **Closes #n for database issues** (/15): pages from the last frontier with `hide`, one close per issue per commit, and backoff on failure.
  - **Issue files on GET /record/file** (/27, record 0007):
    - parent, children (subtree counts, at most 50 direct, late and stale) and viewer;
    - record 0007 forgets `issues_from`, so the next pass rebuilds, and the record reads arm that pass.
  - **Renames** (/29, record 0008): a diff pass pairs a deleted issue file with a new one of the same title and body (`movedTo`, `stale`).
  - **Decisions** (/30): who pushed the deciding commit (`pushedBy`, from provenance's commit_pushes; null when none is recorded).
  - **/31:**
    - RecordFile.oid (a write's base);
    - the issue's schema keys on the conversation;
    - each assigned issue's column and due on the summary.
  - **/32, in review:**
    - The board's six fields for web: Card.parent, children, movable and schema; Board.description and columnsEditable.
    - Children are counted from one more read of the board's range, each child by its own project's schema. Card.schema is set only when the card's project's schema isn't the page's.
    - movable and columnsEditable check the viewer's path grants on the default branch.
    - Issue and comment lines from the engine now always carry `oid` (plat-pack's engine change). README and schema lines carry none, so RecordFile.oid is null for those two kinds only.
    - A noted write stores the blob its commit wrote, so a second write before the pass has its base.
    - IssueKeys.state.open is what a reopen writes.
  - **/32 and /33 landed.** /33 is plat-record's fixes forward: a landed commit's file with no blob is left to the pass instead of answering 500, and parsed front matter is narrowed instead of cast. Folding the board's family read into its first read is deferred until a measurement asks for it.
  - **Landed since: /34 to /38.**
    - /34: assigned_by. record_assigned (record 0009) holds who assigned each assignee: the pusher, else the author. The confirmer order and collab-lead's two rules are in tellsOf. Also Conversation.commentsTotal.
    - /35: a moved issue file keeps who assigned whom, and the move tells only whom it adds. Also merge-queue entries' title and author.
    - /36: a column top that only moved to a new path tells no one `next`.
    - /37: promote takes a base, and a changed issue is a 409. The web form sends it.
    - /38: collab-lead's parent rule. The link from the file is tried first, else the same path from the repository's top. A parent in neither place is shown as written. Both candidates are stored (record 0010) and settled after every pass and noted write, so children, the board, the list and goal_closed all follow the parent in use.
  - **On githost main, the parent rule is read-time only** (d502a3fcc). The owner rules out new columns in the old Repo DO, so children and rollups there still follow the link from the file. main-parent-2 (on main as bb6311606) updates the web check that expected the joined path. When you run that check alone, include the sign-in check (`WEB_ONLY="sign-in with a human,a project's board"`). Without it the browser stays signed out, and the private repository answers 404.
  - **/39, in review:** GET /pulls/:n carries `queueEntry`, the whole queue entry, for web-collab's merge box.
  - **Lessons:**
    - A test that calls compute itself can't see that nothing arms compute in production.
    - Mixing `?N` and `?` parameters in one SQLite statement binds the wrong values.
    - A type-only import still makes tsc compile the module for every importer.
    - lib/migrate refuses a gap, so of two proposals wanting the same migration number, whichever lands second renumbers.
  - **Handed to collab-watches-port:** goal_closed and `next`, the Home decisions feed, and the feed payloads.
  - **Decision: names in overlap titles** (collab-lead, 2026-12-15). The Repo's notice titles don't name who: "src/map.ts also changed on nav". The gateway's "by <login>" comes from the reader naming the delivery's `actor` ref. The Repo knows account ids only, and a login lookup is a D1 read the synchronous fold can't make. web-home and web-account were told, so the wording doesn't disappear at the switch.
  - **Left (mine):** /39, /43 and /44 in review.
    - The merge queue entry's title and author (web-collab, to confirm still wanted).
    - An org owner reads as "collaborator" in closes #n.
    - Column renames have no test yet for sub-project schemas.

## Destructive writes in the old aspects (collab-port, 2026-12-14)

Every write in apps/gateway's issues, pulls, conversations, repo/record*, decisions, watches and overlap that destroys history, and how the port keeps it. "Version" means a row in the aspect's `<aspect>_versions` table (plat-record's helper, design/lib.md "Versions"), written in the change's transaction. "Tombstone" means the row stays with `deleted_at` set, and the aspect's own alarm purges it after `RESTORE_WINDOW_MS`, a bounded page at a time.

**issues** (old issues/store.ts):
| Write | Old behavior | Port |
|---|---|---|
| Comment edit (`editComment`, issue and review comments alike) | body overwritten; the event payload had `changes.body.from` | version `comment/<id>`, prior body |
| Comment delete (`deleteComment`) | row and its reactions deleted | tombstone on the comment; reactions stay; version records the delete |
| Issue title/body edit (`updateIssue`) | overwritten; `renamed` kept only the title | versions `issue/<n>/title`, `issue/<n>/body` |
| Label removed from an issue, assignee removed | relation deleted; timeline `unlabeled`/`unassigned` | version `issue/<n>/labels` (prior label ids), `issue/<n>/assignees` (prior account ids), plus the timeline as before |
| Milestone set or cleared on an issue | overwritten; timeline keeps it | version `issue/<n>/milestone` |
| State close/reopen, state reason, lock | overwritten; timeline keeps each | version `issue/<n>/state` (state, reason, closed_at, closed_by), `issue/<n>/lock` |
| Label edit (`saveLabel`: rename, color, description) | overwritten | version `label/<id>` |
| Label delete (`deleteLabel`) | label and every issue_labels row deleted (unbounded) | tombstone the label; issue_labels rows stay, reads skip tombstoned labels; restore puts it back on every issue at once |
| Milestone edit / delete (`deleteMilestone`) | overwritten / deleted, and every issue's milestone set NULL (unbounded) | version `milestone/<n>`; delete is a tombstone, issues keep the number, reads skip it |
| Reaction removed (`unreact`) | row deleted | not versioned: a person's own toggle, set back by reacting again; the event log keeps it |

**pulls** (old pulls/store.ts, pending.ts, threads.ts):
| Write | Old behavior | Port |
|---|---|---|
| Review body edit (`editReview`) | overwritten | version `review/<id>`, prior {state, body} |
| Review dismissal (`dismissReview`) | state set DISMISSED | version `review/<id>`; restoring brings the verdict back and recomputes the review state |
| Stale approvals dismissed on push (`newRevision`, unless protection keeps them) | state set DISMISSED, no actor | version per dismissed review, actor NULL, reason "stale" (bounded by the pull's approvals) |
| Requested reviewer removed (`requestReviewers`, `swapReviewer`, on submit) | relation deleted; timeline `review_request_removed` | version `pull/<n>/reviewers` |
| Base changed (`updatePull`) | `target` overwritten; event kept `changes.base.ref.from` | version `pull/<n>/base` |
| Draft toggled | overwritten; timeline keeps it | version `pull/<n>/draft` |
| Pending review discarded (`deletePending`), pending comment edited/deleted | rows deleted / body overwritten; never visible to others | version `pending/<id>`, prior is the review and its comments (a person's own draft, restorable by them only) |
| Thread resolved/unresolved (`resolveThread`) | resolved_by overwritten or cleared | version `thread/<rootId>` |
| Head moves (`newRevision`) | revisions keep every head | already kept; nothing to add |

**merge and queue** (pulls/automerge.ts, queue.ts): auto-merge disabled (the {by, method, title, message} cleared), dequeue (the queue entry deleted). Both are settings that are set back by enabling or enqueuing again; the port keeps the prior value in a version so the page can offer it (`pull/<n>/automerge`). Queue entries' state moves are the queue's working state, not history.

**decisions** (repo/decisions.ts): take back (state to taken_back), reopen on push (decided_by and counts cleared), hand-off (holder and note overwritten), hops truncated past a hand-back. Each keeps its prior row in `decisions_versions` when that aspect is ported.

**conversations, record and projects** (repo/record*.ts): the record tables are an index rebuilt from git; issue files and their comments are commits, kept by git's kept tips. Nothing to version. `decision_for` and `record_feed` deletes are index upkeep.

**watches and overlap:** a person's watch deleted (`watches`, `watch_globs`) is a setting; the port keeps the prior row as a version. Overlap's deletes are derived state, recomputed from pushes.

**Who may restore** (each aspect's own policy, as built in stage 1): whoever may make the change may restore its prior version (the comment's author or a maintainer for a comment, triage for labels and assignees, the reviewer for their own pending review, write for a dismissal, as dismissing needs).

## What we start from

- **The patterns:** the owner's backend skills (CHARTER.md, "The backend's patterns"; `.claude/plugins/backend/skills/` in githost). Each worker reads the skills themselves before writing: backend-aspect, backend-sql, backend-routing, backend-client, backend-actor, backend-types, backend-ops. A departure is written down with a reason that beats the skill's.
- **The spec:** behavior, not structure, is ported. The HTTP-level suites (tests/api's collab, conversations, record, paths, mcp, queue and budget parts; tests/web where pages read us) and tests/battery are what the new aspects must pass, behind the Domain's switch, before cutover.
- **The code to lift from:** about 26,000 lines across pulls/, issues/, conversations/, repo/record*.ts, decisions, issue-schema, watches/ and overlap/. There are 45 migrations in collab, queue, record, watches, overlap and decisions. GitHub's edge cases live in that code and its tests; lift them deliberately.

## Settled, 2026-12-14 (lead, plat-actors, platform-lead)

- **Collab ports its own aspects:** issues, pulls (reviews, threads), merge (the merge queue, mergeability, auto-merge), decisions, record and projects (conversations), and watches (with overlap). The shell, plat-actors', keeps composition, sagas, queues, git state, releases, forks (the pack ledger) and exports (which read every table), and reviews collab's aspects. Written into projects/platform/notebooks/design/repo.md on project/platform.
- **Branches:** the port branch is githost `project/platform`, kept by platform-lead. Collab proposes on `proposal/<name>/…` off it; plat-actors reviews, and platform-lead merges.
- **Shell and contracts:** `proposal/plat-actors/repo-contracts` (dae9afa87, on project/platform's per-Worker skeleton 544693021). In apps/repo/src: repo/repo.ts (Ref/Val, Actor by account id, Page, Versioned, errors, Context, ContextAccess, DomainAccess), repo/can.ts (`can(access, action, params?)`), repo/repo-domain.ts (DO, edge, gate; aspects register in ASPECT_ROUTES by first segment), repo/repo-messages.ts (aspects add their prefix), events/ (`EventsSql.append(sql, event, now)` in the write's transaction; Repo-shaped events), lib/ (interim @githost/lib copies), and first drafts of issues/issues.ts and pulls/pulls.ts, now collab's. Imports are extensionless. Their discipline: Repo's own shapes, principals by account id (never logins), no GitHub fields (plat-fetch's @githost/github-shapes maps those).
- **Not yet published:** @githost/lib (plat-record: routing, http-error, migrate, queue, claims), then the shell, Tenant's client (plat-git) and github-shapes (plat-fetch). Until then, types plus each aspect's -sql.ts and -ops.ts, which need only `context.sql`.
- **Where aspects plug in:** ops take `Repo.ContextAccess {context: {env, storage, sql, entity}, claims}`, and authorization is the shell's `can(access, permission)`; `route<Aspect>(access, routing)` in `<aspect>-domain.ts`, forwarded by first path segment; messages `<aspect>/<action>` with `Message`, `receive` and a policies map; migrations in `apps/repo/migrations/<aspect>/0001-*.sql`, listed in `<aspect>-sql.ts`; events through the shell's `Events.append(context.sql, event)` in the write's transaction; `<aspect>-client.ts` with fixtures under apps/repo/test/fixtures/<aspect>/.
- **Testing (the owner, via lead):** no test waterfalls. Run the tests for what changed while working, and the aspect's full suite once when it's done. Land once the checks that can catch a real break in the change pass (types, lint, its own tests), keep working while long suites run, and fix forward promptly if one fails after landing: main can be red briefly, never left red (the owner, 2026-12-15).
- **Staffing:** program slots are tight, so one worker starts; more follow as slots free.

## Collab's aspects, each owning its tables

A first cut, to settle against plat-pack's route tree:
1. **pulls:** pull requests, reviews (pending included), review threads and line comments, requested reviewers, the draft and waiting_on rules.
2. **merge:** the gate (protection, code owners, required checks, path grants via can.ts, push hooks' merge judging), mergeability kept current, merge itself and auto-merge.
3. **queue:** the merge queue: entries, groups, builds, landing, jump and stall.
4. **issues:** database issues, comments, labels, milestones, assignees, numbers (one sequence with pulls and issue files), references and "Closes #n".
5. **conversations:** issue files and their comments (recorded ids), batch filing, the duplicate hint, the timeline from history, presence.
6. **projects:** convention discovery at the push's pass, projects, statuses, plans, the board and its schema, decisions, due dates, notifications for issue files.
7. **watches and overlap:** path watches and branch overlap, if plat-pack doesn't fold them into a shared aspect.

Numbers are shared by pulls, issues and issue files. One aspect owns the sequence, and the others call it through its typed client.

## Order, once plat-pack publishes Repo's contracts

1. **Read the contracts with plat-pack and architect.** Agree which of the above are aspects, where shared numbers and actors live, and how our queue steps map onto the Domain's own actor queue versus Workers Queues (backend-actor and backend-queue).
2. **Staff three workers, splitting by tables, not by route:**
   - pulls, merge and queue (the review and landing side);
   - issues and conversations (the conversation side);
   - projects, watches and overlap (the planning side).
   Each ports behind the switch and runs the suites above against the new Domain.
3. **Cut over with plat-pack,** when the battery and the HTTP suites pass with the switch on.

## Until then

No new collab work on the old Repo. Findings in our area are filed as issues against the new Domain, unless they're safety patches. collab-record lands its change, then hands over what the port must carry.

No table or column goes into any old class meanwhile (the owner's ask via lead, 2026-12-14): the old classes create schema inline, which is what the rebuild replaces. Storage that collab work needs goes into the new Domain's aspect migration or waits; anything in flight that would add schema goes to lead, case by case. Read-only changes to the old classes are fine.

The port keeps: an issue file's notification subject URL is its issue page, `/<repo>/issues/<n>` from its number, and the blob URL only for unnumbered files such as decisions (notify-push, 2026-12-14).

The port also keeps (2026-12-14, collab-lead):
- An issue file's body and comment files notify each login and `@org/team` newly named there (`mention`, `team_mention`), with a database issue's parsing and team cap. An edit tells only whom it adds (issues/issue-file-mentions.md; tests/api/scoped-agents.ts holds it).
- A removed collaborator or org member loses access when the removing request returns, not when a queued event arrives (notebooks/honest-tests.md #1; plat-git keeps it in TenantDomain).
- A notification's wait is the record debounce plus alarm turns and one queue (issues/assign-notify-latency.md).

## For the port worker: open gaps in our types (plat-actors, 2026-12-14)

plat-fetch's github-shapes (githost `proposal/plat-fetch/github-shapes`) found gaps in issues.ts and pulls.ts; the list is in program design/api.md, "github-shapes: where it stands", on project/platform:
- a pull's head names only a repoId;
- `rebaseable`, `additions`, `deletions` and `changed_files` are missing;
- `author_association` exists only on pulls;
- the issue part has no `merged_at`;
- issue events' data keys are unsettled.

`Events.Type` is now a closed union (`proposal/plat-actors/ts-imports-2`): add each aspect's event types as it lands, with subject kinds `issue-comment` and `review-comment`.

## What web needs from our aspects (plat-web, 2026-12-14)

plat-web ports web onto the new Workers; its call map is projects/platform/notebooks/web-port.md, "Call map", on project/platform. From collab:
- one read per page for the issue page, the pull page and the triage lists (today apps/web/src/lib/collab.ts issuePage, pullPage and triageLists make several calls each);
- the merge queue: enqueue, dequeue, list, merge when ready;
- a commit's pulls for the commit page (today GET /v3/repos/:o/:r/commits/:oid/pulls; pulls aspect, per plat-pack);
- record, conversations, board and a repository's decisions (apps/web/src/lib/api.ts, `record` through `askDecision`).
Settle each page read's shape with plat-web as the aspect's routes are designed. Pages render server-side and need no public API of their own (lead's model: a page's bounded read is internal).

## Every change can be undone (lead's requirement, via platform-lead, 2026-12-14)

githost's line "every change can be undone, so agents act without asking" is a requirement. For git, platform keeps every replaced or deleted branch tip restorable for a stated window, and a deleted repository restorable by its owner; purging is an explicit admin act. Collab's side: issue and pull request comments, reviews, labels, pull request state, comment edits and deletions. Wherever an aspect destroys history today (a deleted comment, an edit that overwrites its body, a removed label, a dismissed or deleted review), the ported aspect keeps the prior version restorable for the same window, and a person can restore it from the page (the ⋯ menu's history), not only an admin. Settings that are simply set back (grants, protection) are fine as long as their log keeps the prior value. Issue files and their comments are commits, so git's kept tips already cover them. The port worker audits the old aspects for every destructive write first and lists them here, then designs each aspect's tables to keep versions. No schema goes into the old Repo for this.

Settled with platform-lead, 2026-12-14:
- **Window:** 90 days everywhere, `RESTORE_WINDOW_DAYS` from @githost/lib. Kept rows count in the payer's usage.
- **Shape:** each aspect keeps its own versions table, in its own migrations: append-only rows of {thing id, version, prior value, actor, reason, at, keptUntil}. A restore writes a new version and never rewrites history. A lib helper (plat-record's, designed with collab's port worker and plat-actors) does the bounded, alarm-driven retention sweep and the restore bookkeeping. It's a convention and one helper, not a framework. plat-record's proposal: design/lib.md "Versions" on project/platform (`<aspect>_versions {thing_id, version, prior, bytes, actor, reason, at, kept_until}`; recordVersion in the change's transaction, listVersions, readVersion, sweepVersions). The port worker reads it before designing tables and tells plat-record if it doesn't fit.

## Stage 1 decisions (collab-port, 2026-12-14)

- **The issues aspect owns the number sequence** (`issue_numbers`, AUTOINCREMENT, kind issue/pull/file, and an issue file's path). Every pull request is an issue row (its issue part), and every number names something the issues aspect can show, so the owner of the issue rows owns the counter. Pulls and conversations call `IssuesSql.allocateNumber` in their own transaction. Within one Domain that's a direct import of the layer file, as backend-aspect allows; no client is needed.
- **Ops take the route's can() answer** (`Issues.Acting`: actor, role, relation) instead of calling can() themselves. This departs from backend-ops. can() is async, and awaiting it inside an op would split the check from the transaction. The route calls can() once with the token action (issues:write, pulls:review, …), and the op decides the per-field rules from the role, inside one `transactionSync`. Mentions also arrive resolved to account ids, because logins resolve through the directory.
- **Tombstones, not versions, for deletes with unbounded dependents:** labels, milestones and comments. The tombstone has a version row recording the delete, and `purgeTombstones` is a bounded page per alarm. Agreed with plat-record, who is adding it to lib.md as guidance.
- **thing_id per field family:** `issue/<n>/{title,body,state,lock,labels,assignees,milestone}`, `comment/<id>`, `label/<id>`, `milestone/<n>`, `review/<id>`, `review-comment/<id>`, `thread/<rootId>`, `pending/<id>`, `pull/<n>/{base,draft,reviewers}`. A restore goes through the same rules as the change it undoes.
- **Pending reviews keep their own tables** (the gateway's reason: nothing else can read a draft). Ids come from `pull_sequences`, shared with submitted reviews and comments, so ids survive submission, as on GitHub.
- **Review comments have their own id space** apart from issue comments, as on GitHub. The gateway shared one table.
- **Behavior changes from the gateway, on purpose:**
  - A locked conversation takes comments from write access up. The gateway refused everyone; GitHub allows collaborators.
  - A pull whose only review was dismissed reads reviewState `none`.
  - A review of an older head never decides the current one.
- **Turn-taking (waiting-on)** reads review comments, reviews and pushes from pulls, and issue comments through IssuesSql. Neither aspect reads the other's tables.
- **Open with plat-actors:**
  - How a version's `bytes` reach the payer's usage. Ops call recordVersion but have no usage hand-off yet.
  - Who calls sweepVersions and purgeTombstones from the alarm.
  - The `label` and `milestone` subject kinds added to Events.

## Stage 2 decisions (collab-port, 2026-12-14)

- **One gate, settled with plat-actors:** can() at the route checks the token action. The op decides per-field rules from `Acting`, which only `actingOf(access, canAnswer)` builds. That is also where author_association is computed: owner; collaborator (above read, or any role on a private repository); contributor (a merged pull here); first-time (a pull here, none merged); none. Org membership isn't in can()'s answer yet, so members read as collaborators.
- **Routes are bounded at 1:** can() once, then one transaction. People (assignees, mentions) arrive as account ids that the front resolved in its one directory read. Branches arrive as oids, and the front resolves a fork's head on its own route.
- **Retention runs through the actor queue,** as `issues/sweep` and `pulls/sweep`. Each aspect has a one-row mark (migration 0002), and `keep()` arms it, enqueuing only when the mark goes from unset to set. Each step purges a bounded page and reschedules itself or clears the mark. The messages are must-not-be-lost, because the mark blocks re-enqueue.
- **Version bytes:** `keep()` calls `StoredSql.addStoredBytes(+bytes)` and each sweep step calls `addStoredBytes(-freed)`, each in its op's own transaction. This uses plat-actors' stored aspect, which settles the total with the payer's Tenant.
- **The timeline is one ordered union** of live comments and events (by at, kind, id). A submitted review is a `reviewed` event naming it, so an offset into the timeline is stable and the window (head 20, a middle slice of 50 from `timeline_from`, tail 20) is three LIMIT/OFFSET reads. The pull page reads the reviews its window names by id.
- **The viewer's allowances** (can.comment, edit, close, triage, lock, react, plus the pull page's review, approve, dismiss and resolve) state the ops' rules ahead of time, with a reason and a hint. If a rule changes in an op, change it in `viewerOf` or `pullAllowances` too.
- **Digit-only route params** (`:number(\d+)` in route-guard.ts), at plat-actors' request: a literal beside a parameter can't fall into it whatever the method. contract.test now runs the Domain's matcher over every fixture.
- **Handlers match their own table** (matchRoute over ISSUES_ROUTES or PULLS_ROUTES), as Tenant, Inbox and RunnerQueue do, inside the Domain's segment dispatch. The gate action follows the number: the pulls action applies when an issue route's number is a pull. Triage-only routes gate on `*:triage`, so a token-scope refusal names what's missing; the ops still enforce the per-field rules.
- **Timeline events as web reads them** (plat-web, 2026-12-14): a cross-reference carries its `source`. A source in this repo is joined (draft filled by `PullsOps.readIssuePage`); one elsewhere is ids only. `handedFrom` covers retired agents' hand-backs; `auto_merge_refused`; `removed_from_merge_queue {code, detail}` with GitHub's codes.
- **Markdown bodies stay raw** in collab's reads (platform-lead, 2026-12-14). rest composes body_html in 3 calls, and `GET /issues/link-facts` is collab's part (with no packs; the grant carries keys).
- **Left to others:** PUT merge and update-branch belong to plat-actors (the ref-update path); files and commits belong to plat-pack's code aspect. There's a TODO in pulls-routes.ts. `IssuesSql.countOpenPulls` is offered for the repo header's count.
- **touchIssuesWith** (bumping every issue a deleted label is on) is unbounded local SQL. That's a deliberate choice, with its reasoning in the code; it would move to a paged message if a label ever carries enough issues to stall the object.

## Next (stage 2, proposed)

- Land /2 once plat-actors signs off on the handlers (after stored-1).
- Hand-offs: plat-actors adds PUT merge and update-branch and takes over the `commits` segment (delegating GET /commits/:oid/pulls), and adds `openPulls` to GET / via IssuesSql.countOpenPulls. plat-pack's code aspect serves files and commits. rest (plat-web) composes body_html from link-facts, the directory and /code/markdown.
- **Stage 3, merge** (proposed to collab-lead, about $20). Seams to settle with plat-actors first, asked 2026-12-14:
  - the gate's inputs: protection, check runs, CODEOWNERS;
  - plat-actors' PUT merge calling `MergeOps.gate` before and `recordMerged` after;
  - how merge/auto reaches the merge path from an actor message within the bound;
  - who owns the engine's merge-tree action for mergeability.
- **Stage 3 seams, settled (2026-12-14):**
  - The gate makes 0 subrequests. Protection comes from ProtectionOps.ruleFor once it lands, ProtectionSql.list plus mostSpecific until then. Checks come from CiSql.checkStates (plat-actors, to come). CODEOWNERS is cached in merge_checks by merge/compute.
  - plat-actors' `MergePath.merge` runs gate, then engine merge, then one transaction (re-check, ref update, recordMerged); PUT merge and merge/auto both call it. Push hooks run inside it and refuse as `{refused: "hooks", lines}`.
  - can()'s `bypass` is the only bypass input.
  - merge/compute calls the engine directly, one subrequest, coalesced per pull.
  - Owner sets resolve in merge/compute in at most 3 subrequests:
    - the engine;
    - the directory: `@githost/directory/read` accountsByLoginsQuery plus agentsByLoginsQuery in one batch (plat-fetch);
    - tenant.teamIds (plat-git, pending).
  - Until those ports land, owner sets are stored as text, and merges stay refused (fail closed) while a rule requires code owners. Resolved ids are keyed by (base tip, CODEOWNERS blob oid).
- **plat-actors approved ports.engine and ports.tenant.teamIds on /3** (2026-12-14). Rules for the receivers:
  - The engine fails two ways: a refusal is a value to record and show, and a transient failure is a throw the queue retries.
  - While the engine stub is in place, merge/compute's retries record nothing. No pull reads as mergeable or has resolved owners, and the UI shows "checking…" or "pending".
  - If a CODEOWNERS file names more than 100 distinct team slugs, don't resolve them in chunks. Mark the rules "code owners can't be resolved" and fail closed.
- **Stage 4, the merge queue: design (collab-port, 2026-12-14).** It's ported from the gateway's pulls/queue.ts. The behavior summary I'm working from: one table, cumulative groups built one at a time, ALLGREEN only, landing one entry at a time with a CAS on the base.
  - **Tables:**
    - `queue_entries`: pull, base, seq, head, state (queued, building, awaiting_checks, mergeable, failed, locked), enqueuer id and owner id, admin, jump, enqueued_at, gen, attempts, group_base, group_head, group_ref, checks_at, step_at.
    - a per-base mark for queue/tick.
    - `queue_versions` is not needed: an entry's history is the pull's timeline (added_to_merge_queue, removed_from_merge_queue), as in the gateway.
  - **Driver:** `schedule(base)` is sync and idempotent, as the gateway's.
    - Every async step carries `gen` and is ignored on a mismatch.
    - Removal codes are GitHub's: MANUAL, MERGE_CONFLICT, CI_FAILURE, CI_TIMEOUT, ALREADY_MERGED, QUEUE_CLEARED, BRANCH_PROTECTIONS, UNKNOWN_REMOVAL_REASON.
    - Only a bypasser jumps: an admin when the rule doesn't enforce admins, a listed account, or a listed team (from can()'s bypass).
  - **Messages and their costs:**
    - `queue/build {number, gen}`: the engine merge of the head onto group_base as a new commit with its pack, plus the push hooks as the enqueuer (non-admin, so `.githost/` is refused). This is MergePath's, with plat-actors. About 3.
    - `queue/land {number, gen}`: the enqueuer's can() pulls:merge (1), the changed paths only when path-limited (1), then one transaction: CAS the base from group_base to group_head, recordMerged, drop the entry, schedule. About 2–3.
    - `queue/tick {base}`: local only, coalesced by its mark, scheduled at the next deadline (check timeout, step stall at 10 min, minWait).
  - **Fixes over the gateway:**
    - Every path that changes state re-arms the next deadline through the actor queue's scheduled tick. The gateway forgot to re-arm after land, dequeue, settle, baseMoved and a rule change.
    - A tick removes a bounded page of failed or timed-out entries and reschedules, rather than a loop of up to 100.
    - Invalidation is a single UPDATE plus a bounded page of group-ref deletes. The rest is deferred to the tick, so a step never grows with the queue.
  - **Seams to settle with plat-actors:**
    - build and land through MergePath;
    - group refs (`refs/heads/gh-readonly-queue/<branch>/pr-<n>-<sha>`) written through a sync refs op that I call inside my transaction;
    - `CiSql.checkStates` at the group head, and ci calling MergeOps.checksChanged, which also settles queue entries;
    - their ref-apply path calling MergeOps.baseMoved for a branch that isn't a queue ref;
    - a protection-rule change calling QueueOps.ruleChanged(base);
    - a restore calling QueueOps.restored.
  - **Routes:** PUT and DELETE /pulls/:n/queue (expected_head_sha, jump) and GET /merge-queue?branch=. Pulls.Val's `queue` gets filled. Auto-merge enters the queue as its enabler when the base has a queue.
- **Stage 4, the queue** (about $20): entries, groups, builds, landing, jump and stall.
- **Stage 5, decisions: design (collab-port, 2026-12-15).** This is the delegation table, ported from the gateway's repo/decisions.ts and canDecide in auth/can.ts. Decision *files* (`for:` in the record, GET /decisions/<path>, the Inbox's asked-of-you list) are the record aspect's, not this one's.
  - **What a decision is:** a question put to an account about a subject. The kinds are review, merge, run_approval and ask. The holder can approve, give feedback or delegate it, in at most 3 hops with no cycles. Anyone who delegated it can take it back. The result is attributed to whoever decides, under the chain.
  - **Tables (migrations/decisions):**
    - `decisions`: id, kind, subject, ref, title, question, state (open, approved, feedback, taken_back), asked_by, asked_of, holder, author (an account id and owner id each), decided_by and its owner, decided_at, note, counts, head (a merge decision's approved head), created_at, updated_at.
    - `decision_hops`: decision, seq, from, to, note, at.
    - `decisions_versions`: a take back, a reopen on push, a hand-off, and hops dropped past a take back each keep the prior row and hops (the audit above), through plat-record's Versions helper as pulls does.
  - **Principals are account ids only.** The gateway's logins, its "id 0 means not known yet" and the pinning on first act all go. A route takes account ids, and web resolves logins to ids, as it already must for everything else.
  - **canDecide is ported as a pure function** in decisions-rules.ts. The author rule covers the author, an agent the author owns (ownerId), and an agent whose chain holds the author (can()'s subject.chain). Delegation never raises a role: a review approval without write is recorded but doesn't count, and a merge or run approval without write is refused.
  - **Effects, in the act's transaction:**
    - review decided → PullsOps.submitReview as the decider, marked with the delegators. Approved counts as APPROVE, or COMMENT when it doesn't count. Feedback is REQUEST_CHANGES with write, else COMMENT.
    - review delegated or taken back → the requested reviewer is swapped.
    - merge approved, when it counts → auto-merge on as the decider, for the approved head. merge/auto merges only while `mergeDecisionHolds`.
    - run_approval → approved through ci's own route (plat-actors'). This aspect gives ci askRunApproval and approveRun to call in its transaction.
  - **Hooks from pulls and issues, called from their routes' transactions:**
    - a reviewer requested → a review decision is asked;
    - a reviewer removed → that reviewer's decisions are taken back;
    - a review submitted directly → the reviewer's open review decision is settled by it;
    - a pull or issue closed → every open decision on it is withdrawn;
    - a new head → an approved merge decision opens again.
  - **The verdict keeps its reviewer's chain** (a new pulls migration), so the gate applies the author rule by chain, which covers approvals given under delegation. Issues.Acting gains `chain` from can().
  - **Routes:** GET /decisions (state, for, kind, subject, page), GET /decisions/:id (each with the caller's `viewer`: approve, feedback, delegate with suggestions, take_back), POST /decisions (ask: kind ask or merge), POST /decisions/:id (an act). Suggestions take no subrequest: the asker and the pull's requested reviewers.
  - **Bounds:** 50 open per subject, a note of at most 2,000 characters, 3 hops, and pages of at most 100.
  - **Cost:** about $20.

## Record and projects: plan (collab-port, 2026-12-15)

This plan is from a map of the old gateway: `repo/record.ts` is 4.2k lines, and `conversations/` and `record-notify`/`record-feed` add about 9.9k lines of TS in all. The engine's `record` action (crates/engine/src/record.rs) already exists and is in the engine contract's actions, so the Rust side is reused as it is. The feature reads Markdown in git by convention: projects (a directory with STATUS.md or PLAN.md), issue files, comment files, decision files and a board. Its SQL is a derived index, rebuildable from git, plus three tables of state: history, file numbers and comment ids.

**Shape.** One aspect, `record`, owns all the tables below. "Projects" is its view of record_projects, not a separate aspect: the old code has no projects state of its own.
- Index (derived):
  - record_summary, record_projects, record_activity;
  - record_issues (issue, comment and decision files in one table, keyed by path), with record_issues_next for paged rebuilds;
  - schema keys and values, renames.
- State, kept and exported:
  - record_history (50 per subject);
  - file_numbers, which share the issues sequence through IssuesSql;
  - file_comment_ids.
- No Versions table. The files are versioned by git, and a restore is a commit. History is already the record's own past.
- **"edited" as a sha (collab-lead's requirement):** each row stores `added_sha` and `changed_sha`, and a file is edited when they differ. This replaces b2ab23af4's time+1. There's a same-second test: an add and an edit in the same second read as edited, and a touch that leaves the content unchanged doesn't.
- **Accounts, not logins:** the engine gives author emails. A compute resolves them with one directory call into account ids, which the rows store. The old code used D1 logins.

**How it stays current.** `record/compute` is an actor message, coalesced 1.5 s after a ref update (RefsOps.apply → RecordOps.refsMoved). Each run makes one engine call (`record`, with the index's last tips for a diff, or a cursor for a rebuild page) and at most one directory call. That's cost 2, fixed. A rebuild is paged, one message per page.

**Notify and feed.**
- record-notify's reasons (assign, mention, state_change, goal_closed, next) go through notify's `tell` and the outbox, inside the compute's transaction.
- The decision-file feed to Inboxes sends one page per actor turn (one batch).
- A rebuild tells no one.

**Stages, each its own proposal:**
1. **R1, index and reads (about $30).** Migrations, -sql, the compute actor, the paged rebuild, the sha-based edited, and history. Read routes and client:
   - GET /record and /projects (?path, ?under);
   - GET /board (?project, ?due);
   - GET /issues/schema and /issues/counts;
   - GET /conversations (files and DB issues in one model), ?similar, and GET /conversations/:subject;
   - GET /decisions/files/:path.
   These are plat-web's record reads. They need nothing from anyone else: the engine port and directory exist.
2. **R2, notify and feed (about $12).** record-notify via `tell`, and decision-file feed rows with their send. plat-md reviews the notify half.
3. **R3, writes (about $25).** Waits on plat-actors' POST /commits (commitFiles), which isn't in project/platform yet. Covers:
   - POST /projects and /conversations (one file or a batch);
   - entries create, edit and delete;
   - PATCH a conversation (front matter in place, with CAS on the blob);
   - promote;
   - board columns;
   - closes #n on push and merge;
   - read-your-writes (noteCommitted).
   Each write is one commit with a fixed number of tries, through commitFiles.

**Dropping:** the legacy `/record/*` aliases (slated for removal in v0.9.0) and `viewing` presence (the Inbox's).

**Total about $65–70**, against my $69 headroom, with watches (about $10) still after it. My recommendation is to fund R1 and R2 now, and R3 when POST /commits lands, since it can't start before that.

## Saved views and board fields (design-head, 2026-12-15)

For GitHub Projects' table, roadmap and saved views (design-head's plan, projects/design/projects-views/PLAN.md on project/design):
- A view is a URL query. Save commits it to `<issues folder>/views.yaml` (an ordered list = tabs: {name, layout, query, fields, group, sort}), through the board's commit path, credited to whoever saved it, with `base` so a concurrent save gets a 409. Unsaved changes stay URL-only.
- Column color, description and limit go in schema.yaml.
- Decided by lead (planning DIRECTION §4): `start` sits beside `due`; any number field in schema.yaml sums wherever it appears, with `estimate` the conventional name; "My work" is a shared view with `assignee:@me`.
- The record aspect's board read serves views.yaml and the new keys, read beside schema.yaml. They arrive with the port, not on the old Repo.
- The filter box's query language (`is:open assignee:@me label:bug has:due`) is collab's to parse for the issue list and the board, following search's qualifiers wherever they overlap.

## Web gaps closed from the Repo (collab-port, 2026-12-15)

platform-lead's gap list (apps/web src/lib/gaps.ts) had eight entries that were ours. Where each stands:

- comment-reach (/45) and decision-pusher (/46): merged. /48 (decided decisions in the web stand-in) and /50 (the oxlint fix in record-ops plus naming.md's options in the stand-in) are merged too.
- pending-comments (/47): in review. ui.test passes. Its tests/web check, "a pending review from the files tab", couldn't run in my checkout. The prebuilt engine came from the bin cache, but the served host refused sign-in (401) and answered /ada/plaza with a 500, so platform-lead is running it.
- pull-suggestions (/49, stacked on /47): in review. `can_apply_suggestion` is true when the pull is open, its head is in this repository, and the viewer is a writer or the pull's author.
- pull-revision (/51): in review. `Pulls.ReviewVal.revision` is the revision of the head the review was given at. For an older head it comes from one indexed read of pull_revisions. It's null while pending, and null for a head the pull never recorded. Both `pulls.synchronized` payloads now carry `revision`, the forced push's (`head_ref_force_pushed`) as well. Activity reads "pushed revision N to".
- milestone-search: next. A state filter on /milestones?q=.
- issue-files: the biggest, and not started.
- cross-repo-titles: plat-d1 took it and has merged it.

These fail on the tip of project/platform without our changes: apps/repo's forks, merge and replication tests ("no such table: pack_work"), and web's axe test and 6 others. plat-actors and plat-md are on them.

Since then (collab-port, 2026-12-15): /47, /49 and /51 merged. milestone-search merged as /52, and issue-files as /53 (the Issues list joins issue files, from `/record/files?is=open|closed` with counts) and /54 (New issue files an issue file). The SimilarIssues endpoint (/56, web's `[owner]/[repo]/similar.ts`) is in review. What remains of issue-files is a filtered Issues list, which still lists only conversation issues. It comes after the guards below.

## The guard audit: the port's checks against main's (collab-port, 2026-12-15)

An audit of every collab route's authorization in apps/repo against the gateway on main found fifteen gaps, numbered (1)–(15) below. rev-authority's parity record (tests/parity/authority.ts, the A- rows) gives each one a row, so "missing", "same", "different" and "declined" are tracked there, and gaps.test checks that each row's cited line exists. collab-lead decided which of the port's behaviors to keep.

Fixed, each with a test that fails without it:
- /55: a review verdict is checked against the base ref, not the head.
- /57: a fork head is opened at its branch's tip. 422 when the branch is missing, 409 when it moved.
- /58: resolving a thread on a locked pull needs write. A watch's ref is validated (no whitespace, NUL, backslash or `..`).
- /59, guard (3): assignees and requested reviewers must be assignable here. This is the Tenant's `assignable` flag on POST /reach/roles: never an org; a member below write is excluded.
- /60, guard (4): a decision's askedOf and a delegate's `to` must be people or agents who read here (the `people` flag; orgs excluded).
- /61, guards (14) and (15): the merge routes check pulls:read before saying a pull doesn't exist. A caller with no account gets 401, not a 500.
- /62, guards (6) and (12)'s cap: turning auto-merge off needs its enabler, the pull's author, or pulls:merge on the base. Past MAX_VERDICTS (1000) people giving verdicts, a new one is refused (422) and told to comment instead.
- /63: no approve or request-changes from the author, an agent the author owns, or an agent whose chain holds the author (A-421). Submitted and pending reviews both. Plus a test that the record API honors path grants (A-31's ground).
- /64: the parity rows these fixes close.
- /65, in review: the merge queue checks the enqueuer's path grants (PUT and auto-merge) and the pull's own required checks at entry (A-455, A-497, A-500).

Kept, because GitHub does it this way (collab-lead):
- (10): writers comment on a locked conversation (A-394, A-444).
- (5): a pull's author may request reviewers (A-431).
- (11): comment reviews are taken on a closed pull (A-422).
- (12)'s other half: a review of an older head is kept. It counts at that head's revision, so it never decides the current one (A-423, A-34).

Not holes:
- (9), A-31, declined. Editing or deleting a record comment file needs contents:write on the default branch and the caller's path grants, which is what a push of the same change needs. record-writes.test proves the path grants half. An author-or-triage rule would guard nothing git doesn't already allow.
- (13), A-35, declined. Decisions are read under issues:read, which is narrower than main's metadata:read.

Still open:
- A-545: record, schema, column and project commits judged by push hooks. The Repo has no hook registration at all, so pushes and merges skip hooks too. CommitsOps.commitFiles is the one place to add it. Protection already applies to record writes through can(). Main also refused bypassers; the port lets them through, since they could push the same commit.
- A-243: a decision asked of or delegated to a revoked account. It's mine (platform-lead, 2026-12-15): check it in repo beside A-556, from the directory's `revoked`.
- A-448: applying suggestions on a locked pull.
- String and list caps: A-399, A-402, A-403, A-405, A-467, A-533.
- Pull state rules: A-395, A-396, A-435, A-436, A-494.
- Rows that aren't collab's went to their owners: the inbox routes (messages, mutes, push devices) to plat-git, and the MCP pass-through to plat-record.

### Since the audit entry (collab-port, 2026-12-15, later)

Landed or in review after /65:
- /66 (merged): no decision asked of, or handed to, a revoked or retired account. The directory port gained `ended(ids)`, one D1 batch (A-243, and A-556's second half).
- /67 (merged) and /68: main's caps on collab strings and name lists, per field through issues-parse's `within`, not the shared `str` (releases, ci and protection parse with it too). /68 adds the head and base ref cap (1,000).
- /69: the pull state rules, by every route. A merged pull is never reopened. Reopening stops at MAX_TRACKING. A closed pull's base and draft are frozen. A new base is a branch here, read at its tip. A draft turns auto-merge off. A-448 (applying suggestions on a locked pull) is declined: it needs push rights on the head, so it's no looser than git.
- /70: dismissing a review asks pulls:review on the base, inside the caller's ref scope (A-425). can() now answers `pushes` (the write role, and contents:write on any token, job or grant), and a text's reach "now" stands only from such a caller (A-441). A-388 and A-457 are declined: GitHub's fine-grained Pull requests permission covers the issues endpoints on a pull's number.
- /71: GET /record/files filters by label, assignee and opener, counts too. Web's filtered Issues list shows issue files by them, which closes the issue-files gap.

Collab's remaining missing rows are parity polish only, where nothing is let through. Ten are routes or features not ported: A-411, A-414, A-459, A-460, A-461, A-524, A-534, A-540, A-541, A-572. The other two are A-413 (a picker's q isn't cut to 100) and A-542 (a column rename ignores other branches). A-545 waits on push-hook registration.

Practice that helps: rebase onto the tip, then run `node scripts/parity-repoint.ts`, gaps.test and oxfmt before sending. A change to a widely cited file (can.ts) moves dozens of anchored rows.

### The polish rows (collab-port, 2026-12-15, last)

collab-lead picked which of the 12 to do with the remaining budget, putting `gh pr diff` and `gh pr view --json files,commits` first, since agents drive GitHub through gh. Done:
- /72 (merged): a body cross-references at most 3 other repositories (A-411); a picker's q is cut to 100 (A-413); A-414 is declined, since an issue file's comments take no offset. A column rename now refuses with 422 while issue files in that column live on other branches (A-542). Before, it read them at the default tip, found nothing and left them in a column that no longer exists.
- /73 (merged): "Closes #n" closes issue files (A-572). The closing pass sends file numbers to record/close jobs of at most 20, inside its transaction. Each job judges the closer with canFor and makes one read and one commit as them. It never throws: a refusal is logged and dropped, and a failure that may pass retries itself, six tries. Only the default branch's files are closed.
- /74 (merged): the Repo half of A-459 and A-460, agreed with plat-fetch, with no new routes. /code/diff and /code/compare with `pull` and no sides read the pull's own sides, capped at 3000 files and 250 commits with `truncated`. /code/rawdiff is a stream action whose plan fixes 300 files and 3 MiB; a 406 passes on the engine's counts. The engine's code endpoint serves rawdiff. Both rows stay missing, owned by plat-fetch, until api serves them.
- /75 (merged): the rest written up as gaps in their rows, each with what Repo serves and what's left. A-461 (single pull-comment, review and thread reads) goes to plat-fetch. A-524 needs a GET /record/counts. A-534 needs a batch issue-file create. A-540 and A-541 (column details and delete) wait for design-head's column menu.

What's left of collab's port: those gaps. A-545 (push hooks) goes with plat-actors' hooks port (platform-lead).

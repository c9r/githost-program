# The record summary (plat-record)

The owner's live view of the program: one bounded read that gives the Record home everything. It's for pr-type's page and design-director's design. The contract is collab's record.md "v1" (program project/collab), which is v0 plus the additions below.

## Design (plat-record, 2026-12-12)

- **Route:** `GET /api/repos/:repo/record`. It costs authorize ≤3 plus 1 Repo DO read (`recordSummary`), and is held at 4 in tests/api/budget.mjs. The read is DO SQL only and never calls the engine.
- **Only with `.githost/`** on the default branch (the owner's decision, via lead and design-director). Without it the route answers 404, and `GET /api/repos/:repo` has `record: false`.
- **Places come from `.githost/config`** (githost-product's format: a strict YAML subset). The parser lives in its own module, crates/engine/src/config.rs, so the hooks can share it. `status:` is a file, or files tried in order. `projects:` is a list of folders.
  - A missing key leaves its section absent (`status: null`, `projects: null`); there are no defaults.
  - A config that doesn't parse is treated as absent keys, and `config_error` names the line.
  - Each project's own status file takes the status document's file name.
  - The parsed config is stored beside the summary (`record_summary.config`), keyed by the `.githost/` tree oid (`config_tree`), for the hooks to reuse.
- **Compute:** the engine's `record` code action (crates/engine/src/record.rs) runs from the Repo DO's alarm through `retain("record")`.
  - Every ref update under refs/heads/ bumps `meta.record_gen` in `apply()`. So does a change of default branch.
  - `flush()` arms the pass at now + 1.5 s whenever the summary is staler than the gen. A burst of pushes therefore coalesces into one compute, and a ref update during a compute leaves the pass due again.
  - Each compute costs 1 engine call plus ≤1 D1 query (`lookupAccounts` for the authors). Measured: the summary is current 1.5 s after a push returns (tests/api/record.mjs prints it).
- **Bounds:** all constants are at the top of record.rs.
  - Branches: ≤100 listed (`branches_total`, `branches_truncated`). Ahead and behind stop counting at 1000 each (`capped`).
  - The default-branch walk reads ≤3000 commits. Tree reads are budgeted at 20k.
  - Activity: ≤30 rows from ≤2000 commits read.
  - for_you: ≤100 commits scanned per compute, 20 per branch, 20 files per commit, 5 matches per file. 200 lines are kept and ≤20 shown.
- **Authors** are the commit's author, never the pusher (on the mirror, the pusher is the sync identity).
  - Merge commits are skipped for `last` and authors.
  - Merges do appear in activity, with `merge: true` (collab-lead's suggestion).
  - Login: `name@agents.invalid` maps to `name`. Noreply addresses map with the host check when PUBLIC_ORIGIN is set. `login@githost` maps to `login`.
  - Who is `{login|null, name, email, kind: agent|human|unknown, owner}`, where `owner` is the person an agent acts for.
- **for_you:** added lines in changed *.md on every branch, since the tip the last summary saw. A branch new to the summary is scanned from where it leaves the default branch. A line matches when it has `@login`, or one of design-director's phrases (final, after collab-lead, githost-product and lead weighed in): "owner's call", "needs the owner", "waiting on the owner", "for the owner to decide", "reserved for the owner".
  - Bare "reserved", "for the owner" and "owner's decision" are out: in this program they describe rather than ask.
  - Fenced code and `> ` lines are skipped.
  - A line counts only while its branch's tip has it. When a scanned commit removes it, the engine reports it in `for_you_gone` and the row is deleted. Removed on the default branch, it's deleted from every branch's rows, since an ask written on project/x and merged is answered on main.
  - Stored in `record_for_you`, one row per (sha, path, line).
  - The read filters: lines naming the viewer's login, plus phrase lines for repository admins.
- **Alarm budget:** the record compute runs on an alarm turn of its own (repo.ts alarm(): engine 1 + D1 ≤1, then `setAlarm(now)` for the rest), so it adds nothing to the other turns (lead's ask).
- **Derived state:** neither table is exported (export.ts NOT_EXPORTED). After a restore, the next flush finds no summary and computes one.

## Log

- 2026-12-12: the shape was sent to pr-type, collab-lead and design-director, and all three accepted it. Then came the owner's `.githost/` decision: the summary is computed only for repositories with `.githost/`, places come from its config, and there are no defaults. pr-type asked for `places` and for `record` on GET repo, and both were added. On the branch, `cargo test` passes record and config (8), and `tests/api/run.mjs --shard record,budget` is all green (11).

- Lead approved 0c800d56 with two asks: the alarm's worst case, and the spoofable-login line in the docs. Both are done in adc6434c. Collab-lead's follow-ups are also in adc6434c: settled asks leave, the phrase list is final, and fenced code and quotes are skipped. Docs: API.md "The record summary", ARCHITECTURE.md. Rebased onto main 61d2fe5b as proposal/plat-record/summary-2.

Current: githost proposal/plat-record/summary-2@adc6434c (on main 61d2fe5b); gate: full gate running; next: land under the lock, then message lead, pr-type and design-director with the SHA.

## Projects are directories (owner via lead, 2026-12-12; platform-lead's mechanics)
The owner's model: a project is any directory holding a status or plan basename. The root counts, projects nest, and there is no projects/ convention. Config can include or exclude paths. Places (issues) are relative to each project, a project's page lives at its directory's URL, and branches link to a project only through `branch:` in config.
- **Detection, kept from diffs:** `projects(path, status, plan, …)` in Repo DO SQL, changed only when a push adds or deletes a file with one of the basenames, or config changes. That's O(changed paths), with no tree walk. Import and config changes rebuild it in bounded engine pages, with a pending flag meanwhile.
- **Attribution by longest prefix:** each commit's changed paths map to their deepest project, giving one `project_activity` row per (project, commit). A commit records at most 50 projects, with a truncated flag beyond. Rows are pruned to the newest N per project, come from commits on any branch, and are deduplicated by sha.
- **A roll-up is one indexed range query** on path (`path >= 'x/' AND path < 'x0'`). Nothing is stored for roll-ups, so nothing goes stale when projects nest or move.
- **A project page is one DO call:** its row, the sub-projects one level down, activity and people, and issues (the index keyed by project path).
- **Grants and watches** use project paths as ordinary path prefixes.
This replaces the single summary blob with per-project rows. The current landing (status, plans, For the owner, branches) is the first step.
Current: plat-record summary-2 (gating); gate: waiting on load; next: plat-record designs detection here, with its cost.

## Next: projects as directories (design, plat-record, 2026-12-12)

The model is decided (githost-product, hooks-2026-12-12.md "`.githost/config`: the format"; lead, platform-lead, design-director). A project is any directory holding a `status:` or `plan:` file name, nested, the root included. `projects: {include, exclude}` are globs from the root. `branch: project/{name}` names a project's branch. `issues:` is relative to each project. The old `projects: [projects/]` gets a warning and is ignored.

**Tables (Repo DO; derived, NOT_EXPORTED):**
- `projects(path PK, parent, name, status_path, plan_path, status_line, plan_heading, last_sha, last_at, branch, branch_ahead, branch_behind, branch_capped, for_owner JSON, people JSON)`.
  - The root's path is `""`. `parent` is the nearest project ancestor, so sub-projects are the nearest project descendants, skipping directories that aren't projects. Children: `WHERE parent = ?`.
  - below_count is a range count: `path > :p || '/' AND path < :p || '0'` (`'0'` follows `'/'`), indexed by the primary key.
- `project_activity(project, sha, at, author_name, author_email, subject)`, with an index on (project, at). Each non-merge commit goes to the deepest project containing each changed path (longest prefix), at most once per project. The newest N per project are kept (N = 20; pruned in the same transaction).
  - Roll-ups (a project and everything below it) are a range query on `project` with the same bounds, ordered by `at`, with a LIMIT.

**Keeping them (the engine, after ref updates, as today):**
- The `record` action gets the default branch's old tip (the summary's `built_from`) and new tip.
  - With an old tip, it diffs old → new (trees only, budgeted), and reports projects born or gone: a status or plan file name appeared in, or left, a directory.
  - Without one, or past the budget, it does a paged full detection. One page lists directories under a cursor, up to a tree-read budget. The DO stores the cursor and marks the table `pending`, and each later alarm turn takes the next page. Every turn stays engine 1 + D1 ≤1.
- Attribution comes from the non-merge commits of old..new on the default branch (≤ SCAN). For each changed path, it picks the deepest project by walking up the path against the set of project paths the engine read from the tree.
  - Each project branch (`branch:` pattern, `{name}` = the directory's name) is attributed the same way. Its ahead and behind count non-merges, as today.
- Per project, recomputed only for projects the diff touched: the status line, plan heading, For the owner lines (from its branch when it has one), and people with kind (one D1 query per compute for the logins).
- When a project is born or gone between others, the rows in its range are re-parented (`UPDATE … WHERE path in range`), paged past 500 rows.

**Reads (one Repo DO call each):**
- `GET /api/repos/:repo/record`: the root's row, its children, below_counts, and the root roll-up for activity and notes.
- `GET /api/repos/:repo/record?project=<path>`: the same for any project. A project page sits at its directory's URL.

**Costs beyond the summary as it is:** a new migration (record/2), engine detection with diff and paged full builds, attribution, the DO's projects and project_activity with paging, the route's `project=`, the e2e (nested projects, re-parenting, a paged build), docs, and a migration from the summary's `projects` to the table. The issue index keyed by project is plat-record's (b), costed separately.

Current: githost proposal/plat-record/land-1@3f126466 (summary + plans + For the owner + non-merge projects, on main 568097e3); gate: full gate running; next: land under the lock, send the SHA, then the directories design above.

## Projects as directories: as built, first cut (plat-record, 2026-12-12)

On githost branch `proposal/plat-record/dirs`, based on land-1. The engine part is committed; the gateway, e2e and docs were uncommitted as of this entry.

- **Engine.**
  - `config.rs` reads `status`, `plan`, `branch`, and nested `projects: {include, exclude}`. The old `projects: [..]` list becomes a warning.
  - `record.rs` detects projects by a budgeted BFS over the default branch's tree: DETECT_TREES 20000 tree reads, at most 500 projects (`projects_truncated`), dot-directories skipped, include/exclude globs applied.
  - It attributes each non-merge commit's changed paths to the deepest project (WALK_TREES 60000).
  - Each row carries `path`, `name`, `parent` (nearest project above), `status_path`, `status_line`, `plan`, `last`, `authors`, `branch` (from `branch: project/{name}`), `for_owner` and `activity` (≤20).
  - Engine tests: 13 pass, including nested projects and globs.
  - On the real program repository: 15 projects, the root plus 14 under projects/. `projects/design/system` has parent `projects/design`. The program config's old `projects:` list is flagged. No project branches show because the config has no `branch: project/{name}`; githost-product should add it.
- **Decision: a full detection on every compute, not the incremental or paged build designed above.** Detection is bounded by its tree budget and the 500 cap, and it runs in the Container, so every compute is still engine 1 + D1 ≤1. The diff-driven, paged build only pays off past those caps. When a real repository hits `projects_truncated`, that is the time to build it.
- **Gateway.** Migration record/0002 adds `record_projects(path PK, parent, last_at, body)` and `record_activity(project, sha, at, body)`, both NOT_EXPORTED. Each compute replaces them whole in one transaction.
  - Stored parents: NULL only for the root, `""` for a top project, so the root page's children are `WHERE parent = ''` whether or not the root is a project.
  - `below` is a correlated range count (`path > p||'/' AND path < p||'0'`).
  - A project page's activity is the roll-up over the same range, GROUP BY sha, newest 30.
  - `GET /record?project=<path>` returns the same type: `project`, `projects` (children ≤100, active first), `projects_total`. On a project page, `status`, `plan` and `branches` are empty, and notes and for_you are filtered to the range. An unknown project is a 404.
  - Still one DO call. The budget drive reads `?project=` under the same ceiling of 4.
- **Shape changes for pr-type and design-director** (docs/API.md has the type):
  - `places` is now lists: `{status[], plan[], include[], exclude[], branch}`.
  - New fields: `config_warnings`, `project`, `projects_total`.
  - `projects` is never null.
  - `notes[].project` and `for_you[].project` are paths now (`"projects/web"`), null for the root.

Current: githost proposal/plat-record/dirs (engine committed; gateway/e2e/docs uncommitted; on land-1, which lands first); gate: land-1's full gate running, dirs typecheck running; next: typecheck, record+budget shard, commit, message pr-type/design-director with the shape.

## Round: lead's conditions, design-director's asks, two scheduling fixes (plat-record, 2026-12-12)

**land-1 fixes.**
- **No ref update, no compute.** The full gate failed one unit test: `ci.test.ts` expects the Repo DO's next alarm to be the CI watchdog's. `recordStale` counted "no summary yet" as stale, so any DO write armed a record compute 1.5 s out. Now a repository whose refs never moved arms nothing and has no record (404).
- **Upgraded repositories get their first record on read.** platform-lead caught the case the first fix opened: a repository with branches from before records existed (an upgrade, a restore) would 404 until its next push. `recordFirst`, called by GET /record and the repository's GET, counts one ref update when there is no summary, no count, and a branch. The read answers `pending` and the compute is armed. New `test/record.test.ts` (3 tests) covers it, and ci.test.ts is 24/24 again.

**dirs** is rebased on land-1 with both fixes.
- **platform-lead's conditions.**
  - Every walk is bounded in entries read as well as trees: detection 400k entries, the default walk 1M, other branches 600k, everything else 400k.
  - Detection that stops early sets `projects_truncated`. A test checks that it stops and says so.
- **design-director (1).** A project's page carries its own `status` (`{path, branch, markdown, truncated, last}`) and `plan`, the same fields as the root. The status comes from its branch when it has one. Bounds: 16 KiB a project and 2 MiB for all; past that, markdown is null. It's stored in `record_projects.doc`, so the children listing doesn't carry it.
- **design-director (2).** A project's activity, `last` and authors count non-merge commits on any branch.
  - That covers the default branch's recent history plus other branches' commits that aren't on it: newest branches first, 2000 commits in all, each sha once and labeled with the first branch that has it.
  - Ties keep the walk's order: on a tie, the other branch's commit (the live work) comes first.
  - The root's For the owner `last` stays its status document's last change.
- **Checks:** engine record and config tests 15/15; record and budget shards green (the record is current about 1.6 s after a push); record.test.ts and ci.test.ts 27/27; tsc clean.

**Agreed with pr-type:** dirs lands together with their project pages, after land-1 and their increment 1. They build on dirs' shape only.

Current: githost proposal/plat-record/land-1 (full gate green); dirs on it; gate: land-1 green; next: land land-1 under the lock, send the SHA, then the dirs range to platform-lead, then (b) the issues index.

## 2026-12-12: CI's version on alarm turns; issues and boards built (plat-record)

**Why land-1 didn't land.** On the rebase onto main, the full gate was green except api/2. Its CI conditional-requests check got 200 where it wanted 304. ciAlarm bumped CI's version on every alarm turn, and the record pass adds one alarm turn about 1.5 s after a push. So every CI ETag moved with nothing changed. I released the lock.

**The fix, platform-lead's option 1, in ci/store.ts (ciAlarm).**
- The turn still bumps before its work, so a read during the work can't pair new content with the old number.
- If SQLite's total_changes() shows that nothing was written during the turn (by the turn, or by a request served meanwhile), it puts the version back.
- platform-lead's catch: putting it back must not reuse a number. A client may have cached the ETag the turn showed. So the turn records that number as `burned`, and bumpCiVersion goes to max(version, burned) + 1.
- The reuse was latent: a write op bumps twice (before and after), so today it skipped the burned number anyway. The test checks the rule with a single bump, and fails without the burn.
- Tests in ci.test.ts: an idle turn keeps the version; a turn that fails a stalled run moves it; an ETag cached during an idle turn gets a full response after a real change.
- Approved by platform-lead.

**Checks.** ci.test.ts and record.test.ts 29/29; the api ci part 42/42; tsc clean.

**(b) Issues and boards, on the issues branch (on dirs).**
- The engine keeps an issue index of front matter: one diff per push (up to 500 files), or a rebuild in pages of 500 that fills a staging table and swaps it in at the end.
- GET /api/repos/:repo/record/board answers in one SQL query (columns by state, ranked, 50 cards a column), rolled up from the projects below.
- Issue files stay out of notes.
- The record and budget parts are green, including the first board end-to-end run; the budget audit now holds 66 routes.

Current: githost proposal/plat-record/land-1-main (CI fix approved); gate: last full run green but api/2, which the fix addresses; next: after V2-2 lands, rebase, take the lock, full gate, land, then dirs and issues for review.

## 2026-12-12: the record summary landed on githost main (plat-record)

Landed **0517ee62** (11b8c34e..0517ee62): the record summary, the CI version fix, and CHANGELOG v0.5.0 with a fresh Unreleased section.
- The full gate on the rebase after V2-2 was green; ui was skipped (no page changes).
- api/2 was killed by a platform restart partway through, with no failure in its log. Rerun alone on the same tip, it passed, including CI's conditional-requests check that failed before the fix.
- design-director, pr-type and platform-lead have the SHA.

Current: githost main@0517ee62 (record summary landed); gate: green; next: rebase dirs onto main and send its range to platform-lead, then issues on top.

## 2026-12-12: dirs and issues approved; the 5k-issue rebuild measured (plat-record)

**Review.** platform-lead approved dirs and issues, both rebased onto main after the record summary landed.
- dirs lands together with pr-type's project pages. issues follows, after the current landing queue or in any free slot.
- If plat-d1's TS conversion of tests/api lands first, my additions to record.mjs and budget.mjs move into the .ts files.

**Non-scalar column values (platform-lead's note 2).** They can't occur. The engine's front-matter parser stores only strings and lists of strings, and skips inline maps, nested maps and block scalars, so a board's column or rank is always text. That is now stated in issues.rs and tested with an inline map. No SQL guard: it would guard nothing.

**A 5000-issue rebuild (note 1).**
- Method: a scratch script (not committed). It starts `pnpm acceptance:serve` and pushes one commit with `.githost/config` (issues and a board) and 5000 issue files, each with title, state, rank, assignees and labels. It polls the board every 250 ms until it is not pending, built from the head, and holds all 5000. Reads use the admin token.
- The machine's load average was 110–230 throughout, so these times are upper bounds.

| case | result |
|---|---|
| one push of 5000 issues (push took 2.1 s) | complete board 2.9 s after the push returned |
| then 5 pushes 3 s apart | complete 1.8 s after the last push (diffs: the first build had finished) |
| 15 pushes about 0.9 s apart, starting during the first build | first complete board at +3.7 s (built from the 2nd push); complete 1.7 s after the last push |
| a board read once built | 19–219 ms (load-dependent) |

**Conclusion.** At 5k issues, a rebuild takes about the coalescing delay plus 10 pages, about 2–3 s. Pushes even a second apart don't starve it: the 1.5 s coalescing gathers several pushes into one pass, and a pass finishes the build before the next push lands. A rebuild restarts only when the tip moves mid-build, so it could stay pending only where a rebuild takes longer than the gap between pushes. Extrapolating linearly, that's tens of thousands of issues pushed to more than once a second. Not worth a mechanism now. If it's ever needed: keep building the old head, then diff to the new one.

Current: githost proposal/plat-record/dirs (approved) and proposal/plat-record/issues (approved, plus the parser test); gate: the record and budget parts green on the rebased stack, tsc clean, engine record tests 14/14; next: land dirs with pr-type's pages, then issues.

## 2026-12-12: decision files in the record, the design (plat-record)

The brief comes from platform-lead: githost-product's V10a stage 1 (project/product, notebooks/handover-2026-12-12.md, "Staged"). A decision is a file under the folder `.githost/config` names (`decisions: decisions/`, per project, like `issues:`). The owner's tap is a /files commit to it. Built on issues-2; it lands after issues.

**Keys, settled by githost-product and platform-lead.**
- `options: [a, b, c]` and an optional `recommend: b`, written by the lead.
- `decided: <option>`, written by the tap.
- `reported: true`, when the lead records an answer the owner only said in words.
- A file without `decided` is open. Who decided and when are never front-matter keys: they come from the commit that set `decided`, which is witnessed.

**Index.** Decision files go into the same front-matter index as issues (record_issues and the staging table), marked `kind = 'decision'`. They follow the same diff-per-push and paged-rebuild paths, and the config signature includes the decisions folder, so adding `decisions:` triggers a rebuild. Issue files and decision files never mix on the board: it reads only kind 'issue'.

**Who decided: the commit, in the engine.**
- *Push (diff mode):* a decision file whose `decided` changed between `from` and `head` (the diff's changed_keys) is resolved by walking the push range (reachable from head, not from `from`), newest first. The setter is the commit whose file has `decided` = the current value while none of its parents' files does. A merge that only carries the value in isn't the setter. Blob ids are compared first; front matter is parsed only where a blob changed.
- *Rebuild, or a push whose range doesn't show the change:* one walk of history from head, newest first, resolving every pending file of the page at once.
- *Reopened:* a commit that removes `decided` clears the stored setter, and the file is open again.
- *Stored per decision:* the setter's sha, date and author {name, email}. The author maps to a login the way record authors already do (in the same one D1 lookup per compute).
- *Not found within the walk:* the sha is null and the summary says `known: false`.

**Who pushed it: githost's provenance, at read time.** commit_pushes holds, for each commit, the push or merge that brought it in, and a /files commit's signed-in caller. The read joins the decision's setter sha to it, in the same SQL inside the same Repo DO call: `pusher: {login, kind, at}`. It is null where no provenance row exists (commits from before provenance, or brought in by a rebuild of old history), and the page says so.

**Shape.** It appears on the summary (root and project pages, rolled up from projects below like the board) when `decisions:` is configured, else null:
`decisions: {open: [{path, project, title, options, recommend, updated}], open_total, decided: [{path, project, title, options, recommend, decided, reported, decided_by: {sha, at, author: {name, email, login}, pusher: {login, kind, at} | null} | null, known}]}`
- Open decisions come newest first, at most 20, with the total. Decided ones come most recently decided first, at most 10.
- A decision's own page reads its file (the question, `## Decision`) through the contents API. If design wants the index row on its own, that's one more route on the same one read.

**Caps and the read budget.**
- *Unchanged:* the GET is one Repo DO read, ceiling 4. A record pass is one engine call. The index caps apply to decision files too: 500 files a diff, 500 a rebuild page, front matter 16 KiB and 50 keys, values 500 characters.
- *New, `options`:* at most 20 items.
- *New, walks:* the push-range walk covers at most 500 commits a pass (all decision files together). The history walk covers at most 2000 commits a rebuild page (or diff fallback). Both also run within the record's existing tree and entry budgets.
- *Lists:* open ≤ 20 plus its total, decided ≤ 10.

Current: design recorded; githost: building on issues-2; gate: n/a; next: engine walk and index kind, migration record/4, summary shape, tests (push of several commits, rebuild, reopen, a /files decision's pusher), then the range to platform-lead.

## 2026-12-12: decisions built (plat-record)

Built as designed above, on proposal/plat-record/decisions (on issues-2), and sent to platform-lead for review. What changed from the design, and what was learned:
- **The route.** design-director asked for its own route: `GET /api/repos/:repo/decisions/<path>`, returning the row, the blob id, the body (≤ 16 KiB, stored in the index so the route needs no engine call) and `viewer.can_decide` (may write, and is asked). githost-product asked for `for:` (whom it asks) and `reported:`. Open decisions asking the viewer are listed on each page as `decisions.for_you`.
- **`oid` is SQLite's rowid alias.** `ALTER TABLE … ADD COLUMN oid` fails ("cannot add rowid alias"), and every Repo DO creation with it. The column is `blob_oid`.
- **A gap in the budget audit.** The pattern that decides which repository routes count matched only paths ending at `/record`, so `record/board` (on the issues branch) had never been audited. Fixed with the decisions route; both peak at 3 subrequests, ceiling 4.
- **Waiting on the rebase.** On this base, which predates plat-git's `/files`, the end-to-end test answers with a push by the agent asked. After the rebase onto main past ts-api-3, it answers with a `/files` tap.
- **Checks.** Engine record tests 15/15 (decisions: a 3-commit push, a merge carrying the value, reopening, a rebuild finding the setter); the record and budget parts green; tsc clean.

Current: githost proposal/plat-record/decisions (sent for review); gate: the record and budget parts green; next: after ts-api-3 lands, rebase dirs, issues-2 and decisions onto main (tests into the .ts files, the tap through /files), then land dirs with pr-type's pages, then issues, then decisions.

## 2026-12-12: "For you" landed; the three rebased onto the reformat (plat-record)

- **"For you" landed alone, ahead of dirs, as asked:** an exact match on "For you" or "For the owner". Dirs, rebased over it, keeps its broader rule: the heading text alone, or followed by ":" or whitespace. Both test sets stay in the engine.
- **The oxfmt reformat.** Dirs, issues and decisions each went through `scripts/fmt-rebase.ts`. The only real conflicts were CHANGELOG lines meeting the v0.5.2 and v0.5.3 sections. The way that held up: cherry-pick each branch's own commits onto the pre-reformat tip of the one below it, run the script, then `git rebase --onto <formatted branch below> HEAD~<n>`. Every result is green on fmt:check, tsc, the engine record tests (15) and the API record/files/budget parts.
- **Stack:** proposal/plat-record/dirs-5, then issues-4, then decisions-3, each on the one before. pr-type's project pages sit on dirs-5 (proposal/design-director/project-pages-5); the pair lands first after a full gate.

Current: githost proposal/plat-record/decisions-3 (on issues-4 on dirs-5, on main 8f9a1227); gate: fmt, tsc, engine and API record parts green; next: full gate on dirs-5 plus project pages when pr-type sends the tip, land, then issues, then decisions.

## 2026-12-12: project branches by default; which walk capped (plat-record)

From githost-product's use pass and lead, folded into dirs before it lands.

- **`branch:` defaults to `project/{name}`.** A new program shows its project branches without configuring anything.
  - **`{name}` is the project's own folder name at any depth, not its path.** projects/web/ui looks for project/ui. Reason: branch names stay short and match how this program already names them (project/design for projects/design). The path form would give project/projects/web/ui, which nobody writes. Cost: two projects with one folder name share a branch. The docs say so; a repository that minds can set `branch:`.
  - **A branch that doesn't exist just leaves `branch` null:** no ahead or behind, and no warning. A missing branch is the normal case for a project nobody is working on, so a warning would be noise.
  - **`branch: none`, or any value without `{name}`, turns project branches off.** A config that doesn't parse has none, as before.
- **`ahead_capped` and `behind_capped`.** web showed "1000+ not yet on main" with about 22 commits of its own, because `capped` was either side's walk and web is about 950 behind. Each side now says whether its own walk stopped; `capped` stays as either, for compatibility. pr-type shows ahead unless `ahead_capped`.
- **Finding: gix's hidden-history walk trusts commit dates.** In the test, main's commits dated before the branch's let the walk count `start`, a shared commit, as ahead (3, not 2). Real clock skew (a mirror, a rebased import) could do the same. The test dates its commits in order. **Known limit, not fixed now (lead):** ahead can overcount when a base's commits are dated older than the branch's. Ways out later: commit-graph generation numbers instead of dates, or marking what's reachable from the base before counting.

Current: githost pair (dirs-6 plus pr-type's project pages, on main 48741be5); gate: running; next: land the pair if green, then issues and decisions rebased onto it.

- **The pages read the split flags.** ProjectRow's "not yet on main" uses `ahead_capped` (falling back to `capped`) and shows "n+", not a flat "1000+". The branches API (code.rs) had the same either-side flag, so it gains `aheadCapped` and `behindCapped` beside `countsCapped`, and the branches page counts each side by its own. No page-level test: seeding 1001 commits through a push in the UI suite costs more than the engine test already proves.

Current: githost proposal/plat-record/pair-2 (dirs-6, the project pages, strict TS and the web flags, on main 48741be5); gate: pair-1 running, pair-2 to follow; next: lead reads pair-2, then land.

## 2026-12-13: dirs, issues and decisions on main (plat-record)

- **Landed, in order:** dirs with pr-type's project pages, 1aa56c04 (pr-type landed the pair); issues, e2f3569c; decisions, 450a760a. The three funded follow-ons are done.
- **How each was checked:**
  - The full gate on the pair before its last rebase.
  - For issues and decisions, the suites they could break: fmt, tsc, cargo, unit, api/2, upgrade (each adds a Repo migration) and web.
  - After each rebase over main's newer commits, a judgment of what those commits touched: fmt and tsc always, the API record/files/budget parts where the gateway moved, and lint and unit once the gate gained lint.
- **CHANGELOG through rebases:** a release cut while a branch is open moves its lines. Twice a rebase put lines under a released version, and once main had already refiled them. Check the Unreleased section after every rebase.
- **The docs split:** a commit's docs/API.md hunks apply cleanly to docs/api/record.md with the path rewritten in the patch (`git apply -3`). The record section moved there whole.

Current: githost main 450a760a (decisions landed); gate: the suites above green; next: piece 6, strict booleans for record, pulls, issues and repo.

## 2026-12-13: piece 6 for record, repo/ and issues/; product fixes on the record (plat-record)

- **Landed on githost main:**
  - Piece 6, record: 43fa15d9
  - `issues.for_you` (assigned issues) and the index folders in the config: 9ddf71da
  - `places` renamed `config`: 27189715
  - Piece 6, repo/: a726f276
  - Piece 6, issues/: 81503ac0
  - The decisions format (`asked_by`, `feedback`): 75c8d74b
- **The null rule, settled with plat-retire and lead:** null appears on any JSON wire (githost's own /api, GitHub's, the engine's serde) and in SQL rows. Everywhere inside, absence is undefined, converted at the boundary. strict-ts.md has it.
- **Working pattern for piece 6:** one agent per file family, each in its own clone of githost, with a written brief: the conventions, the landed record piece as the model, the checks to run, and no pushing. I read each diff, fix what departs from the conventions, rebase, rerun what main's new commits could break, and land.
  - Example of a fix: the repo agent left an internal list filter on null, and I moved it to undefined.
  - Agents usually got the types right. The things to check were the ripples into other families, and behavior at boundaries (for example, an empty `?since=` is now unset).
- **Decisions' asker and feedback come from pushes, not front matter** (githost-product's rule). The index row keeps the push tip, and commit_pushes names the pusher at read time.
  - Known limit: a file first met in a rebuild has no asker. Adding `decisions:` causes one.
- **Read-time config:** the record's `config` is built from the stored config on every read, so renames and new keys need no recompute.

Current: githost main 75c8d74b; gate: the suites each change could break, green; next: pulls/ (two agents running), then repo.ts, then the two board issues.

## 2026-12-13: a decision's asker and feedback from commit authors (plat-record)

- **Landed:** c47fdf53. This replaces the push-based asker of the entry above.
- **Why:** on a mirror every pusher is the sync identity, so a pusher can't say who asked. platform-lead and githost-product chose commit authors instead: `{login, name, at, pushed_by}`.
- **How it's built:**
  - The engine's walk for who decided (`setters` in record/issues.rs) also finds three other commits per decision file:
    - the commit that added it (a diff's new files, and every file in a rebuild)
    - the newest commit whose Feedback section grew
    - the newest commit that changed it
  - All three come from the same walk, with the same caps and no extra engine call.
  - The gateway compares authors by claimed login, falling back to name. The asker's own last change clears feedback.
  - Migration record/6 stores each commit's time and author, and drops `issues_sig` so the index rebuilds once.
- **The rebuild limit is gone:** a rebuild finds every decision's adding commit in history, within the walk's caps.
- **Test:** the end-to-end test has a mirrored case. One sync identity pushes a bot-authored ask, Ana-authored feedback, and the bot's revision.
- **Formatter:** the repo formats TypeScript with oxfmt (`pnpm fmt`), not prettier. Prettier's output fails the gate's fmt check.
- **CHANGELOG:** v0.7.0 was cut with the push-based version, so the change is a new Unreleased line. It tells API clients to read `feedback.login` where they read `feedback.by`.

Current: githost main c47fdf53; next: pulls/ (both agents done, 401 sites → 0, stacked and under check), then repo.ts, then the two board issues.

## 2026-12-13: pulls/ piece 6; board reads project branches; folder READMEs (plat-record)

- **Landed on githost main:**
  - Piece 6, pulls/: 8c857665. Two agents, A on data and B on merge machinery; 401 sites → 0.
  - Project-branch issues and folder READMEs: 4adbce11.
- **pulls:** internal lookups answer undefined. TypeScript doesn't flag `x === null` against `T | undefined`, so every caller of a changed lookup was checked by hand; all use `??` or `!`. B left the queue lookups on null on purpose because A's code compares them with null. Follow-up per lead: make them undefined and remove unproven `!` on lookups (narrow, return early, or 404). An agent is doing that with repo.ts.
- **Project-branch issues:**
  - The engine reads each project's issue folders at its branch's tip (`Sources`), the same rule the project's status follows.
  - The answer carries `sources: {branch: tip}`. The next diff runs per folder from that branch's previous tip.
  - Gaining or losing a branch is part of `sig`, so it triggers a rebuild.
  - The gateway keeps `issues_sources`. A rebuild page that read other sources than the first restarts from cursor "".
  - Decisions stay on main because the decision page commits there.
- **READMEs:** the engine emits kinds `issue_readme` / `decision_readme` with their body. Readers already filter by kind, so nothing else changed. The description is the shallowest README for the page's own project.
- **Migrations record/6 and /7** each delete `issues_sig` to force a single rebuild. That's the cheap way to re-derive the index after a change to what it holds.

Current: githost main 4adbce11; next: repo.ts + queue lookups (agent running).

## 2026-12-13: piece 6 share complete; collaborators as a Map (plat-record)

- **Landed on githost main:**
  - Collaborators as a Map: 9b44fde7. A login named `constructor` read Object's prototype in the access check, and only got the right answer by luck. can.test.ts now covers it.
  - repo.ts piece 6, with the queue lookups moved to undefined and no unproven `!`: a3ace8b4. My piece 6 share is now at 0: record, repo/, issues/, pulls/ and repo.ts.
- **Guard, from plat-retire:** tsc accepts `x === null` when x is `T | undefined`. Before landing a null→undefined change, run `pnpm exec oxlint --type-aware -A all -D typescript/no-unnecessary-condition` over the touched files and the changed lookups' callers. The agent brief (outside git) now says so too.
- **Prototype keys:** plain objects indexed by a string from a request (or from a repository's files) find `constructor`, `toString` and the like. In the sweep, my families had no live case. It found one in MCP ask_decision, since fixed by plat-git (own keys only).
- **Rebases over fast-moving main:** the watches work landed mid-review and touched repo.ts's update type, and it calls `headRef()`. Every rebase gets the no-overlap check, not just tsc.

Current: githost main a3ace8b4; next: asked platform-lead.

## 2026-12-13: gateway tests at 0; ahead and behind without dates (plat-record)

- **Landed:**
  - apps/gateway/test strict booleans: 3f9e9775. A Sonnet agent did the 91 mechanical sites in a separate clone while I worked on the engine. Its helpers narrow `unknown` instead of casting.
  - Ahead and behind without trusting dates: 6ae88576.
- **The cause:** without a commit graph, gix's hidden walk uses Git's date heuristic. Painting stops after five hidden commits older than the last visible one. My first test with two skewed commits passed on the old code. It took eight to reproduce, so a skew test needs more than five old-dated base commits.
- **The fix:** a `Reach` is built breadth first by parents, never by date: at most MARK_COUNT (10× MAX_COUNT) commits with their parents, cached per pass for the default branch. Each branch walks against the marks:
  - ahead: unmarked commits reached from the branch.
  - behind: the marks less what the meeting commits reach, from the stored parents.
  - Marks cut short show as capped.
- **A clone that's been idle needs `pnpm install`** after main adds a dependency (esbuild, for the MCP views). The gate fails at build otherwise.

Current: githost main 6ae88576; goal items done; waiting on platform-lead.

## 2026-12-13: the rest of piece 6 for my areas (plat-record)

- **Landed on githost main:**
  - apps/gateway/test under the other strict rules (228 → 0): 94b20de1.
  - releases/, provenance/, overlap/, plans/ under the full set (239 → 0): e4c0795d.
  Two Sonnet agents did the work in parallel clones; I reviewed, rebased, checked and landed.
- **The measuring config:** the repo's `.oxlintrc.json`, with strict-boolean set to no allowances and no-unnecessary-condition added. It's kept in the agent folder (outside git) as `strict.json`.
- **Test boundary pattern:** `call<T>` / `r.json<T>()` with one cast at the parse, and small local interfaces for what the test reads. test/matchers.ts types vitest's asymmetric matchers as `unknown`, because vitest declares them `any` and that leaks into expected objects.
- **Before landing a null→undefined change, compare no-unnecessary-condition "no overlap" findings across all of gateway/src with main's.** A new finding anywhere means a caller was missed. The agent's own run caught one in overlap/store.ts.
- **Unit runs under load:** ci.test's fork approval and people.test fail with "Network connection lost" while other suites run. Rerun them alone before believing them.

Current: githost main e4c0795d; my piece 6 share, all rules, at 0.

## 2026-12-13: design for "decisions asked of you" across repositories (plat-record; to be built by collab-watches)

The Overview's Open questions needs every open decision whose `for:` names the viewer, across repositories, in one read (ceiling 7 subrequests). The shape, from pr-type: `GET /api/user/decisions?state=open&per_page=30` returns `{items: [{repo, path, page, project, title, for, asked_by, recommend, options, updated}], total}`, where `page` is the decision page's URL (githost-product). Decisions with no `for:` are left out, and the oldest asked comes first. platform-lead agreed the design below. It follows the Inbox feed's pattern, so collab-watches builds it.

- **Source.** repo/record.ts already rebuilds a repository's decisions when a push changes them (the `issues_sig` pass). It holds each decision's path, `for:`, `decided:`, asker, recommendation and options.
- **Deltas on the rebuild.** Compare each decision's (open, for-set) with what the record stored before. Each login gains or loses entries: added to `for:` while open, removed from `for:`, decided, or the file deleted. Only changed decisions produce deltas; an unchanged push produces none.
- **One message per push.** The Repo DO sends the push's deltas as one queue message, `{repo id, repo name, [{login, path, op: add|remove, card}]}`, after the record commits. Nothing fans out in the Worker or the DO. A push that touches many decisions or many logins sends one message, chunked under the queue's message size if needed.
- **A bounded consumer.** It writes at most N logins per invocation, one Inbox DO call each, and requeues the rest. Each login's Inbox keeps `(repo id, path) → card`, an upsert or delete, and is idempotent, so a redelivery is harmless.
- **The read.** One Inbox DO call returns the page and `total`. Readability is checked on read, because access changes after the write. Filter by the viewer's readable repo ids, which the Overview already has, or drop entries whose repository the viewer can no longer read. Keyed by repo id, so a rename doesn't orphan entries.
- **Seeding.** Existing decisions need one paged backfill per repository, either on the record's next rebuild or as a marker that sends its current open set once.

## 2026-12-13: comments in the issue index (shape C), conversations in one read (plat-record)

Landed on githost main 022befe8.

What it does:
- **Engine** (record/issues.rs `comment_of`): a `*.md` directly in `<dir>/<slug>/` is a comment on `<dir>/<slug>.md` when that file exists at the same tip. A README there counts as a comment too. The rule is tip-only, per platform-lead.
- Issues and comments carry their body (at most 16 KiB) and `added_by`, the adding commit found by the same setter walk decisions use. When the walk doesn't find it, `added_by` is null and the author shows as unknown.
- A diff rebuilds when an issue file comes or goes beside files that didn't come or go with it: comments turning into issues, or back.
- **Repo DO:** comments are `record_issues` rows of kind 'comment' with an `issue` column (migration 8, which forces one rebuild). The adder lives in `asked_*`. An edit keeps the adder it was indexed with, and so does a rebuild whose walk was capped (`keptAdder`).
- **Read:** `GET …/record/conversation?path=&cursor=` returns the issue and 50 comments in file-name order, with a cursor and the total count. It's one Repo DO read, held at 4 in tests/api's audit.
- Board and assigned cards gain `comments`, `last_comment` and `activity`.

Ran:
- engine record tests, including the new shape C test: rebuild, diff, filing with a first comment, reclassification both ways, deleting an issue with its folder;
- cargo, unit, tsc, fmt, lint;
- API record (with a new conversations check: order, authors, paging, refusals), budget and mcp;
- battery.

Not done yet:
- **Ordering:** "the adding commit's time corrects an obviously wrong date" isn't done; order is file name only.
- **History and links:** the per-subject file history (the last 50 commits) and references are collab's sketch. They come next if collab-lead's read layer needs them.
- **Inferred schema per folder:** next.

## 2026-12-13: comment order, and the inferred schema (plat-record)

**Comment order** (githost main 00861dcc, with its test made deterministic in 5181ce54). Each comment keeps a sort key as it's indexed: the name's date prefix (a real YYYY-MM-DD, else the adding commit's date), then the adding commit's time (the pass's time when the commit wasn't found), then the path. The conversation page orders by that key, and the cursor is the key. A card's newest comment is the last one in that order.

Caught in the doing: commit times are whole seconds, so two comments committed in the same second tie and fall back to path order. The first version of the API check passed or failed depending on timing; its commits now name their times. Real same-second pushes keep path order, which the docs now say.

**Inferred schema** (githost main, the commit before 5181ce54). No declared schema: per project, `record_schema_keys` (key, type, n) and `record_schema_values` (key, value, n).
- Each diff subtracts an issue's old front matter and adds its new one: a few indexed statements per key, and no extra engine work.
- A rebuild recomputes the whole table at the swap, in one pass over the index's rows.
- Caps: at most 100 distinct values per key. Values over 100 characters are never counted. A value first seen after the cap isn't counted until a rebuild, which keeps the 100 most used.
- `GET …/record/schema?project=` returns the 50 most used keys, each with its 50 most used values: one Repo DO read, held at 4 in the audit.
- Types: date (YYYY-MM-DD, with a time allowed), number, string, list.

Ran: tsc, fmt, lint, unit, battery, API record (twice after the fix) and budget.

Goal (2)'s list is done: comments, order and attribution, counts and last activity, conversation pages, the schema, and the ceilings. collab-lead will ask for the timeline's per-subject history (50-commit cap) and references when the timeline comes. Next: engine-ceiling.

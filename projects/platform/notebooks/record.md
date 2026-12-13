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

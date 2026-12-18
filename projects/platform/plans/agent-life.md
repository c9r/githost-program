# An agent's life as GitHub's account and run: platform's part

*plat-retire, 2026-12-17. This is step 2 of architect's order (`projects/architecture/GAP.md` §1, and §7's harness row,
on project/architecture). The runner's side is `projects/runner/plans/agent-life.md` on project/runner: runner-tunnel
builds it, and runner-cloud holds the boundary. Planning only. Landing waits behind #146 and the switch to the merge
queue. Updated in place.*

## What it is

An agent is an account, and its sessions are runs (MECHANISMS.md §1, §7). Every reason it can't act is a **suspension
with a cause**. Every way a session ends is a run's **`conclusion`** with a **cause** and a **message**. A page reads
**one state per axis**:
- the account: suspended or not, and why;
- the run: status, conclusion, cause;
- the codespace: its state;
- reachability: plat-watch's.

## The boundary with the runner (agreed with runner-cloud and runner-tunnel)

githostd reports each session state, and each failed job answer, typed:

| field | what |
|---|---|
| `status` | GitHub's run status: `queued`, `in_progress`, `waiting` (asleep: a status, never a conclusion), `completed` |
| `conclusion` | GitHub's, only when `completed`: `success`, `failure`, `cancelled`, `timed_out`, `skipped` |
| `cause` | a name from the one causes table (below), when githostd knows one |
| `until` | with `limit`: when it resets |
| `message` | one sentence for people, only with a cause or a conclusion |

Claude Code's own signals are mapped at githostd's edge (harness.rs). No Claude-named value leaves githostd. auth stops
matching githostd's free text (`ending.ts`'s regexes) once githostd sends these fields. Until then, auth reads `why`
as today, for one deploy's overlap, and then that path goes.

The budget refusal gets a type of its own at githost's model gateway: an Anthropic-shaped error whose `error.type` is
`budget_exceeded_error`. githostd reads that field, not a sentence. That's piece 5, platform's, small.

## The causes table (one, in `packages/lib`)

One table of causes replaces `ending.ts Cause` (20 values), `SessionFailedWhy`, the free-text `endedWhy` and
`wakeRefused` strings, and the suspension's bare `reason: "stopped"`. Each cause has its properties in one row:
- **where it applies:** suspension, run, or both;
- **the conclusion it implies;**
- **whether it's audited:** the audit log's `AuditWhy` is the audited rows of this table, so `AuditWhy` stays a type
  derived from it, not a second list;
- **what lifts it** (for a suspension);
- **its sentence**, with `where` (codespace or computer).

**Where I'd differ from architect:** the plan said "a cause drawn from audit's `AuditWhy`". `AuditWhy` says why an
authority change happened. Most run causes (`limit`, `disk-full`, `provider-away`) are no authority change, so filling
`AuditWhy` with them would put runtime weather in the audit log's vocabulary. Instead there's one table, and `AuditWhy`
is the subset marked audited. That keeps one vocabulary and two honest views of it.

The names, from runner-tunnel's table, with platform's own added. None names a vendor.

| cause | applies to | conclusion | lifted by / note |
|---|---|---|---|
| `suspended` | suspension, run | run: `cancelled` | a person's or supervisor's stop; unsuspend, by whoever outranks the suspender |
| `budget-spent` | suspension, run (`waiting`) | — | funding; the session resumes with its memory (#126). Was `budget`; same name as `AuditWhy`'s |
| `revoked-above` | suspension | run: `cancelled` | restoring the one above. Today it's a separate cascade |
| `creator-left` | suspension | run: `cancelled` | adopt or reassign. Today it's computed, not recorded |
| `retired` | run | `cancelled` | the account is deleted; nothing lifts it |
| `renewed` | run | `cancelled` | a re-run took its place |
| `canceled` | run | `cancelled` | `cancel_session`; the agent stays reachable. GitHub spells the conclusion `cancelled`; the cause is ours, in American spelling |
| `limit` (+`until`) | run (`waiting`) | — | the provider's usage or rate limit; githost wakes it at `until`. Was `claude-limit` |
| `provider-away` | run (`waiting`) | — | new: the provider failing after the harness's retries |
| `turn-refused` | run (`waiting`) | — | was `turn-failed` |
| `credential` | run (`waiting`, or a start fails) | `failure` on start | was `claude-login` |
| `harness-failed` | run | `failure` | new: the harness died on its own |
| `machine-lost` | run | `failure` | its conversation or folder is gone from that machine |
| `stop-unconfirmed` | run | `cancelled` | githost's: the machine never confirmed the cancel |
| `no-machine`, `machine-minutes`, `never-taken` | run | `failure` (start) | githost's |
| `fetch-failed`, `role-unread`, `disk-full`, `memory-failed`, `start-failed`, `wake-refused` | run | `failure` (start or wake) | from githostd's job answers |

## The pieces, in order

1. **The causes table** (`packages/lib/src/causes.ts`). `AuditWhy` becomes a type over its audited rows.
   `ending.ts` reads its sentences from it. No behavior changes. It replaces `ending.ts Cause` and `SessionFailedWhy`
   as types.
2. **A session is a run.** Each session row keeps `status`, `conclusion`, `cause`, `until` and `message`. auth takes
   githostd's typed report (runner-tunnel's side lands first or together) and stops matching text. It replaces
   `endedWhy`, `wakeRefused`, `waitsUntil`, `SessionFailed` and ending.ts's regexes. `SessionMoment` (started,
   resumed, renewed) becomes the run's `event` and its re-runs, not a cause.
3. **The gateway's budget refusal is typed** (`budget_exceeded_error`). This is independent and small, and can go any
   time after #146.
4. **Cut-offs are suspensions with a cause.**
   - The one stop record gains `cause`.
   - Revoke's cascade and the computed `creator_left` become suspensions with `revoked-above` and `creator-left`.
   - Budget spent becomes `budget-spent`, lifted by funding.
   - `isCutOff` stays the one check.
   - rev-auth's five conditions are re-checked for each cause. What lifts each one is a property in the table:
     outranking for `suspended`, funding for `budget-spent`, a restore above for `revoked-above`, adopt or reassign
     for `creator-left`.
   - This replaces revoke's separate cut-off path and `creator_left`'s computed one.
5. **Pages read one state per axis**, with stream-ux (the agent page) and plat-watch (reachability).
   - The web drops `exhausted`, `CompactState`, its own `Moment` and `Run`.
   - It derives its one line from the account, run and codespace axes and reachability, per design-head's 368.

The order is 1, then 2 with the runner, then 4 and 5. 3 can go any time.

## What this rests on, unchecked

- **Budget spent as a suspension halts what acts for the agent,** which I take to be wanted, since it all spends: its
  schedules, its CI jobs, and its writes. Funding has to lift it without anyone outranking anyone, and the session has
  to go on with its memory, as #126 does today. If product-head wants a spent agent's schedules to keep running,
  `budget-spent` stays a run cause only.
- **Old runners send `why` for one deploy after githostd ships the typed report.** If runners can stay on an old
  githostd longer, the fallback stays until they're all reporting.
- **`canceled` as a cause is worth having** beside the conclusion `cancelled`. It tells a person's cancel apart from a
  suspension's or a retire's, which all conclude `cancelled`.

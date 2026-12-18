# Every table's bound

*architect, 2026-12-17. From an inventory of every Durable Object's tables on githost main 6cdc83225 (migrations replayed
in order; file:line evidence was gathered for each row and is summarized here by name). MECHANISMS.md rule 5 says every
table has one of three bounds: a **retention**, a **cap**, or it's **the record** (kept for good, because people keep it).
This page lists what today's code leaves unbounded or rewrites on a timer, and what the design does with each, by
rebuild step. Tables not listed are already bounded (single-row state, marks deleted when done, rows deleted with their
subject, or a retention in code). Updated in place as steps land; a row goes when its step lands.*

## Grows without bound today, and isn't the record

| Table (object) | Grows by | Design | Step |
|---|---|---|---|
| `repo_events` (Repo) | every event, never pruned | 90 days in rows, or until every stream has it; older to R2 segments | 4 |
| `replication_cursor` (Repo) | one per destination, including each `inbox:<id>@<epoch>` | one cursor per destination object; dropped when the destination is caught up and idle 30 days, or retired | 4 |
| `inbox_streams` (Inbox), `streams` (Tenant) | one per sender ever | same as above, on the receiving side | 4 |
| `marks` (Inbox) | per non-thread marker | goes with its thread | 4 |
| `timeline_message`, `timeline_session` (Tenant) | every message and session moment, forever | not a mechanism: messages are notifications and comments (§6, §4), session moments are a run's status (§7). Both tables go | 4, 5 |
| `SessionListed`, `OwnedAgent` past retirement (Account) | every agent ever made | a retired agent is deleted (§1), its rows go | 5 |
| `UsageTurn`, `UsageModel`, `UsageReport`, `UsageMetered` (Account) | every turn or call | gone: usage is one row per (hour, kind) (§3) | 7 |
| `UsageDay`, `UsageDaySpend`, `UsageTotal`, `UsageCauseTotal` (Account); `usage_periods` (Tenant) | per day or month, forever | current and previous month in rows, older months to R2 | 7 |
| `ConnectorToken`, `ConnectorGrant` (Account) | each refresh adds a pair | a refresh replaces its pair; revoked grants go | 12 |
| `CapChange`, `RunnerAllowedChange` (Account) | per change, forever | the audit log carries changes (below); these go | 12 |
| `audit_log`, `audit_names` (everywhere) | every access change, DELETE forbidden | GitHub's window: 180 days in rows, then R2 segments; the trigger forbidding DELETE allows the retention sweep only | 12 |
| `pack_jobs` (Repo) | every repack, scan or rewrite, never deleted | a job's row goes when it ends; its outcome is a log line | 2 |
| `pack_reach`, `pack_orphans` (Repo, Network) | per scan / released pack | go when the step that made them ends | 2 |
| `branch_paths` (Repo) | per ref × path changed | one row per open branch (§5's overlaps) | 9 |
| `record_workers`, `record_renames`, `record_comment_ids` (Repo) | issue files | go with issue files | 9 |
| `decisions*` (Repo, Inbox) | per decision | go with decisions | 9 |
| `views_in` (Tenant) | per item received | goes with the page reads through routes | 11 |
| `issue_imports`, `issue_types_held`, `issue_types_read` (Repo) | per import | an import's rows go when it ends | 9 |
| `repo_labels` (Tenant), open `reviews` (Tenant) | per label, per open item | an index over the record, deleted with its subject; fine as is | — |

## The record, kept for good (rows may grow; no use scans them by history)

Issues, comments, timeline events, mentions, subscriptions, pull requests and their revisions, reviews and review
comments, refs and `ref_log`, `commit_pushes`, removals, statuses (`status`, `said`),
CI runs, jobs, checks and statuses, artifact and cache rows (their bytes expire in R2), releases, the commit search
index (an index over the record, written per commit pushed: proportional to what arrived). Provenance past 90 days moves
to R2 segments (§5). Each of these is read only through an index and a page (rule 4); row-meter's growth check is
what proves it.

## Writes on a timer or on every request today

| Path | Today | Design | Step |
|---|---|---|---|
| `_migrations` read on every request (21–203 rows per request by object), `hasTable` scans | per request | **Approved** (platform/floor-schema 22ed165262, lands when main is green): one `_schema(name, version)` row a wake, 0 after; `ensureUploads` is a migration | 3 |
| Objects nobody constructed (Inbox, RunnerQueue, Keys, Projects, Network, MCP Session) write their whole schema | per stray request | **Approved** with step 3's schema side: a stray Inbox, RunnerQueue, Project, MCP Session, Account, Tenant or Repo writes 0 rows and answers 404. Two argued exceptions: **Keys** builds its store on its first *authenticated* request, once per object, because about 30 read routes expect an empty store, not a 404 (step 8 replaces the store and decides construction then); **Network** builds on its first write (`/borrow`), and a read of an empty network answers without one and writes nothing. Neither can be built by an outsider guessing names, which is what construction guards against | 3 |
| `scheduleNextAlarm`: two aggregates over `actor_queue`, getAlarm/setAlarm | per request and alarm | one row from a partial index; `setAlarm` only when it moves (§0) | 3 |
| `RateBucket`/`RateLease` upsert, `RateWrite` insert and prune (Account) | per authenticated request | buckets in memory (§0) | 3 |
| `Token` touch (Account) | per request, throttled | at most once an hour per credential (§2) | 3 |
| `role_askers` upsert (Tenant) | about once a minute per active repository | the read cache needs no row: held in memory, dropped on a role change (§2) | 3 |
| Daily retention alarms that never end (Tenant `retention/prune`, Repo `retention/step`, `ci/prune`) | daily per object | allowed: at most one alarm a day per object holding a window, a page per alarm (about 3 W a day). A sweep that finds nothing reschedules for the next expiry, not the next day | 4 |
| Inbox `deliveries/take` and channel open: `wake` update, judge mark, queue row | every poll or connect | nothing written while nothing is addressed (§6) | 4 |
| githostd `POST /report` every 60 s: `runner` update, `folders` deleted and re-inserted whole | per minute per machine | transitions only (§7, §8) | 5 |
| `jobs/take`: `asked_at` update | per take | jobs pushed down the runner's socket (§8) | 6 |
| ContainerDomain alarm every 60 s: KV `container` put and `setAlarm` (about 120 W an hour per running container); hourly charge to Tenant | per minute per container | transitions only; machine time metered per transition and hourly (§3, §8) | 6 |
| EngineDomain job poll: KV put and `setAlarm` per backoff | while a pack job runs | the engine reports a finished job through the queue (ARCHITECTURE.md); no poll writes | 2 |
| `ensureUploads` CREATE TABLE IF NOT EXISTS per upload | per upload | a migration, checked per wake | 3 |
| CI runner heartbeat every 30 s writing `ci_checks` steps | per job per 30 s | written when a step's state changes; liveness of the job is the container's (§8) | 6 |
| Claude call metering (about 12 rows: reservation in and out, five usage tables, budget, ledger, pace, queue) | per model call | ≤ 3 W (§3) | 7 |
| `ClaudeLoginBoot`, `codespaces_login_boots` touched | per call | go with the login lease (§9) | 8 |
| MCP `POST /seen` | throttled | in memory; the session object exists only while the session does | 11 |
| `merge_checks` replaced on every compute | per compute | written only when the result changes | 9 |
| `record_projects` deleted and re-inserted, `record_files` swapped whole, per record pass | per pass | go with issue files; a folder's record is read from the tree when asked (§5) | 9 |
| `folders` (RunnerQueue) rewritten whole per report | per report | goes with the report | 5 |
| `ci_listeners`, `ci_schedules` deleted whole when the default branch changes | rare | fine: proportional to workflows, on a rare event | — |
| User-defined schedules (`ci_schedules`, `push_hook_schedules`) | per due time | that's work asked for, costed as runs (§7) | — |

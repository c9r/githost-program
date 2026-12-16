# A schedule event for mods (program#361)

*(hooks-sched, 2026-12-16)*

## What's built

githost proposal/hooks-sched/1: `on("schedule", {every, at?, start?, name?}, ($, e) => …)`.

- `every`: `"hour" | "day" | "week"`; `at` in UTC, `":MM"` for an hour, `"HH:MM"` for a day or a
  week (a week is Monday). Defaults `":00"` / `"00:00"`, filled in when registering so what's stored
  is what runs.
- `e = {event: "schedule", schedule: {every, at}, due_at, repository, sender}`, `sender` being whoever
  landed register.ts (hooks-flows' spec on #357).
- Matcher keys: `every`, `at`, `start`, `name`. No `from` (nobody acted), no `{assignee}`/`{reviewer}`
  picks (no subject), refused by the sandbox and again by repo's check.

## How it runs (apps/repo/src/pushhooks/pushhooks-schedule.ts)

- **Planning:** `PushHooksOps.register()` (every registration write goes through it: a push, a
  merge, the contents API, a removal) calls `plan()` in the same transaction. Table
  `push_hook_schedules` (migration pushhooks 0006): one row per schedule hook, with `due` and its last
  run. An unchanged schedule keeps its due time; a new or changed one is next due from now; a hook
  gone is deleted. Then `QueueSql.replace` puts one `pushhooks/tick` at `min(due)`.
- **Tick** (`pushhooks/tick`, cost 0): local SQL only. Takes rows with `due <= now`, sets each to
  `nextDue(schedule, now)` (so a late run is one run, never a catch-up), enqueues one
  `pushhooks/schedule` with those hooks and their due times, and replaces the tick for the new min.
- **Run** (`pushhooks/schedule`, cost 2): drops itself if the registration's bundle changed. One
  `withNames` (1 subrequest: repository owner + lander) and one leaf `/event` (1) for every hook due
  together. Per-hook `schedule`/`due_at` go in a new `SandboxEventInput.each`, merged into that
  hook's `e` by the sandbox, so one leaf call serves them all. Runs are taken once by
  `push_hook_pushed` under `schedule:<due ms>`, so a rerun records nothing twice and calls nothing
  (the filter runs before any call). Effects and starts go through the existing
  `pushhooks/effects` and `planStart` (standing "writer" as the lander; auth checks the lander again
  at the start). Names failing: retried with the events' backoff, but never past the hook's next due
  time; then recorded `threw`. No landing recorded: recorded `skipped`, no retry.

**Standing (hooks-lead's review):** before anything else, a run asks can(contents:write) as it
stands now for the lander. One who can't
push: every due hook's run is `skipped`, naming them. Downstream checks, for the record: a comment
already checks the lander at effect time (pushhooks-landing.ts commentsAs/writerOf); a start
is checked in auth (session-ops.ts modStart: each must be able to start the agent by hand, which is
about the agent, not this repository); a notice checks nobody's standing. So the schedule-level
check is what stops a removed lander's notices and starts.

**Subrequests:** tick 0; a run at most 7 (standing 5, names 1, leaf 1), fixed (≤ 64 hooks share them); replanning 0 (local SQL in the
registration's own transaction). What a run's effects cost is what an event's cost, in their own
messages.

## Where people see it

`GET /api/v3/repos/{owner}/{repo}/push-hooks` gains `schedules: [{hook, every, at, next_run_at,
last_run: {id, due_at, ran_at, outcome} | null}]`, and the hooks in `registration.hooks` carry
`schedule`. Runs are in `runs` with `event: "schedule"` and `cause: {event: "schedule", subject:
{type: "due", id: <iso>}, by: lander}`, which makes a started session's line read "started you, on
schedule (due 2026-…) by ann". There's no web page for mods at all yet; when there is, `schedules`
is what it shows. docs/using/mods.md has "On a schedule", and a "Not yet" line.

## Decisions, and what they rest on

- **One tick message plus a table, not a message per hook.** The queue skill's "mark on the aspect's
  own row" pattern: the table says when; exactly one tick waits (`replace`). A message per hook would
  need finding and deleting messages by content on every replan.
- **One leaf call for hooks due together**, via `each`, so the cost stays 2 however many hooks.
- **Leaf failure isn't retried** (same as events: `react` never throws, it returns failed runs).
- **Assumes** auth's start check re-reads whether the lander can still push (it does for events;
  not re-verified for this path). **Assumes** a new message type with no producer for one deploy
  isn't needed here: githost.ai has no users to keep (charter), so tick and run ship together.
- Not built: cron, time zones, a page in the UI.

## Tests

- apps/hooks/test/hooks.test.ts: registers with defaults, per-hook `e`, and each refusal (under an
  hour, bad `at`, `from`, `{assignee}`).
- apps/repo/test/pushhooks-schedule.test.ts: `nextDue` (hour/day/week, exactly-due, Monday); plan
  and replan (kept / changed / dropped / removed); tick three hours late gives one run and next due
  after now; a run costs one names call and one leaf call; recorded once on rerun; start and
  effects queued; `last_run`; a stale bundle runs nothing.
- apps/repo/test/pushhooks-shape.test.ts: the field survives both parsers.

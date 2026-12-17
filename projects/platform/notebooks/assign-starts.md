# Assigning an issue starts the agent (program#393, journey 4)

*plat-retire, 2026-12-17. The design is platform-lead's proposal on program#393 (its second comment there).
This notebook records what the code does today, read on main 2ea46d955, and the plan for building it.*

## What's there today

- **Every assignment goes through one function:** Repo `IssuesOps.setAssignees` (apps/repo/src/issues/issues-ops.ts).
  - It stores who assigned whom, and with what standing (`insertAssignee`; `record_assigned` for issue files).
  - It emits `issues.assigned` / `pulls.assigned` through `RecordEvent.event`.
  - Issue files reach the same event through the record pass after a push, already asynchronously.
- **A mod's `start: {assignee}`** goes Repo `planStart` (DO queue `pushhooks/start`) → `receiveStart` → Workers Queue `githost-mod-start` → auth `POST /session/mod` → `modStart`.
  - It starts *as the lander of register.ts*, not as the assigner.
  - Refusals are written only to the hook's run; nobody is told.
  - The repository never calls auth directly, by design.
- **`start_agent`** goes through auth `POST /session` → `startSession`.
  - Who may start: `StopOps.standingOf("start")`. An agent starter also needs `agents: write`.
  - A live session (starting, running or asleep) answers 409 `busy`; suspended is 409; retired is 422.
- **No "start or wake with this goal" exists.** `setGoal` needs a live session; `wakeSession` too.
- **An assignment reaches a running agent** as an Inbox line (reason `assign`).
  - `wake/judge` wakes an asleep session if the author is trusted.
  - With no session nothing starts: the line waits.
- **Subrequests:** a start costs auth about 14–15. The assignment routes are at `CALLER_CALLS + 3` in api, and 16–17 in the Repo DO. So the start must be asynchronous, never inline in the assignment request.

## Plan

One path for every start (assignment, mod and start_agent): **start or wake with this goal**.

1. **auth: one operation that starts or wakes an agent with a goal.**
   - No live session: start one, as today.
   - Asleep: set the goal and wake it.
   - Running: it hears the assignment line; nothing restarts.
   - A 409 `busy` stops being an answer for an asleep agent. This is platform-lead's "every start wakes an asleep agent with the new goal".
2. **Repo: an assignment of an agent enqueues a start on the Repo DO's own queue**, in `setAssignees`' transaction, and from the record pass for issue files.
   - The receiver sends on the existing `githost-mod-start` queue, or a sibling: `kind: "assigned"`, naming the assigner (who is already stored), the agent, and the issue as its goal.
   - It skips retired agents' handed-back work (`handedFrom`).
3. **auth's consumer starts as the assigner,** through `standingOf("start")` plus `agents: write` for an agent assigner.
   - The cause is `{kind: "assigned", by}`, so the agent page can say who started it.
   - The agent's own budget is spent.
4. **A start that can't happen comes back as a failure** to whoever answers for it:
   - out of budget: the assigner, "X is out of budget; fund it to start";
   - the assigner can't start it: the agent's lead;
   - in every case, one line on the issue's timeline.
   - The assignment always stands.
5. **The mod's `start: {assignee}`** becomes redundant for the common case. Whether it stays is hooks-lead's call.

**Open:** hooks-lead's reply on program#393, which I'll check before building. rev-auth reviews the start-as-assigner path.

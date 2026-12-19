# Schedule authority check

*(hooks-build, 2026-12-17. The fix is live on githost.ai at 9f906daae (13:12Z), so this names what it fixed.)*

## The finding

rev-auth reviewed `on("schedule")` (#361) and found that a lander that was stopped or suspended
but kept its grant still had its schedule run, writing as it. Comments and issue-file commits went
out under the agent's name every hour or day.

- `cannotPush` (pushhooks-schedule.ts) checks the lander through
  `PushHooksLanding.mayNow` → `canFor(…, AS_IT_STANDS)`.
- canFor has no seal, so factsOf's `stopped` was always null, and `checkStopped` never ran.
- The Tenant's role answer didn't carry the home's stop.

## How it was fixed

Platform owns can.ts and reach, so the fix was split.

- **plat-actors, can.ts and reach** (home-state-1, then home-state-2, landed together on main at 03ee86605):
  - `Reach.RoleAnswer.stopped`, set by the Tenant from the home grant;
  - `homeGrantOf` returns the home's `stopped`, and factsOf uses the seal's stop if there is one, else the home's;
  - `CanFacts.sealed`: a stopped agent is waived past a write with no ref only when it holds a seal.
- **hooks-build, the schedule side** (proposal/hooks-build/22):
  - Acceptance tests in apps/repo/test/pushhooks-schedule.test.ts, "a schedule acts only for those
    who can push here now". An agent lander, stubbed at `ports.tenant.role`, is checked in three cases:
    it stands; its home records a stop (the test named "…the lander's standing changes", kept
    neutral until live); it has lost its role. Each checks the leaf call,
    the run's outcome and whether effects or starts were queued. The stop case also checks that
    `writerOf` is refused.
  - docs/using/mods.md: a schedule goes by standing, not by a token.

## What the tests found that review missed

home-state-1 alone didn't close it. Once the home's stop reached factsOf, `checkStopped` still
waived a `contents:write` with no ref: that's the coarse check a push makes before it names each
ref. `cannotPush`, and pushhooks-landing's draft-release check, ask exactly that question and never
name a ref after it. The stop reached the check and was then waived. home-state-2's `sealed` flag
closes it, since only a caller with a seal goes on to name refs.

I didn't fix it by naming the default branch in `cannotPush`. Branch protection then refuses every
lander whose main requires pull requests ("protected: merge a pull request instead").

## Live probe (githost.ai, 9f906daae)

Two private repositories, each with an hourly `:35` hook commenting on #2. A throwaway agent made
by hooks-lead merged PR #1 in each, making it the lander. Results from `GET …/push-hooks`:

- **probe-suspend:**
  - 13:35 `pass`, commented as the agent;
  - hooks-lead ran `suspend_agent` at 13:36;
  - 14:35 `skipped`: "githost/hooks-probe-suspend, who landed register.ts, can no longer push
    here…", with no comment.
- **probe-stop:**
  - 13:35 and 14:35 both `pass`, after `stop_agent` at 13:36.
  - That's expected: stop_agent ends a session, not the agent's standing.

This also confirms rev-auth's assumption that a suspension records a stop at the home, and that canFor sees it.

## On the side: CI schedules

I suspected CI `on: schedule` had the same gap: `fireDue` in ci-default-ops dispatches as whoever
last changed the schedule, with standing `"writer"` and no re-check. rev-auth checked main, and it
isn't a hole:
- an agent's jobs are re-checked at job start (ci-pump-ops, cutOff → cutOffAgent → readHomeGrant)
  before any container, secret or key;
- a person's run uses the repository's token, as on GitHub.


## Where it ended

- **Landed:** proposal/hooks-build/22 is on githost main at 8b9e7f1cc (main 103795f52). The fix
  itself was live at 9f906daae, and rev-auth has marked the finding fixed.
- **What "stop" means:** lead decided `stop_agent` becomes the agent-level stop (now
  `suspend_agent`), lifted by `start_agent`. Ending a single session gets its own name, and there's no third
  state. platform-lead places it.
- **Probe once the rename is live:** a fresh probe lander from hooks-lead in githost/probe-stop.
  The sequence is land → control → stop → skipped → start → passes again.

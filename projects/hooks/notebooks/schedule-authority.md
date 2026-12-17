# Schedule authority check

*(hooks-build, 2026-12-17. Kept neutral until the fix is live on githost.ai; the specifics go here after.)*

rev-auth reviewed `on("schedule")` and found that a schedule run's check on whoever answers for
register.ts misses one kind of standing. This was split two ways:

- **plat-actors**, in can.ts/reach (authority core): proposal/plat-actors/home-state-1.
- **hooks-build**, the schedule side: proposal/hooks-build/22, on top of plat-actors' branch.
  - Acceptance tests in apps/repo/test/pushhooks-schedule.test.ts, "a schedule acts only for those
    who can push here now". An agent lander, stubbed at `ports.tenant.role`, ticks through three
    cases: it stands; its standing changes; it loses its role.
    Each checks that the leaf was called (or not), and what effects or starts were queued.
  - docs/using/mods.md: a schedule goes by standing, not by a credential. Revoking a person's token
    doesn't stop it; taking away their role does.

## Found along the way

- The test helper `land()` now records a `carried` credential instead of null. Existing tests
  behave the same, because the chain is still [] for a person.
- With home-state-1 alone, one case still fails. The ref-less coarse `contents:write` check waives
  the condition for a caller that names refs next, but canFor callers never do. Handed to
  plat-actors, since the fix belongs in can.ts. I didn't fix it by naming the default branch in the
  schedule's check: protection would then refuse every lander whose main requires pull requests.

## Status

Waiting on plat-actors' can.ts follow-up, then rev-auth's review. plat-actors lands its branch,
then hooks-build lands its own.

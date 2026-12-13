---
state: done
assignees: [plat-retire]
labels: [ci, bug]
---

# CI's watchdog runs with no repository name and throws "not an owner/name"

docs-build and lead see `[gateway] ERROR ci watchdog: not an owner/name: ` (empty name) hundreds of
times over a docs:shots run, each right after a `POST /api/repos 201`. Nothing visibly fails.

Where: the Repo DO's alarm calls `ciAlarm` (apps/gateway/src/ci/store.ts), which builds
`new CiStore(storage, env, "")`, a store with an empty full name. Something on the
retryDispatches/watchdog path then names the repository through ci/shape.ts `halves()`, which
throws on a name without a slash since piece 4's strict index access (71216fe1). Before that, the
same path ran on with `owner`/`name` undefined, so whatever it built carried a nameless repository.
The noise is the visible part; the question is what the alarm does with a name it doesn't have.

To reproduce: `node scripts/serve.ts` (GITHOST_DEV_CLOCK=1, ACCEPTANCE_TOKEN=t), then
`BASE=… ACCEPTANCE_TOKEN=t node scripts/seed-demo.ts $TMPDIR/w`, and grep serve's output.

Done when: the alarm knows the repository's name (or the path that needs it doesn't run without
one), a test covers an alarm on a freshly created repository, and a seed-demo run logs no
"not an owner/name".

## Notes

- 2026-12-13, platform-lead: filed from docs-build's report. CI is plat-retire's family.
- 2026-12-13, plat-retire: fixed on githost main at 355cfc4d. ciAlarm built a nameless CiStore and
  relied on ci_meta "repo", which only a CI request naming the repository writes. A repository just
  created has CI's tables but no such request yet, so the store had no name. Since 71216fe1 that
  threw, and the turn's dispatch retries and watchdog were skipped; before it, they ran with an
  undefined owner and name. The Repo DO now passes its identity's full name, and skips CI's step
  without one. Test: ci.test "a freshly created repository's alarm" (red before, green after).
  seed-demo on main (43 repositories created): no "not an owner/name" and no "ci watchdog" lines
  in serve's log.

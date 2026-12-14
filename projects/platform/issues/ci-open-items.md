---
state: done
assignees: [plat-git]
labels: [githost, inventory, ci]
---

# CI's unstarted pieces have no owner since the ci project finished

The ci project finished on 2026-12-11 and named no successor. Its STATUS lists as "open, not started": `on: workflow_run` (parsed, never fires), a caches page, cache webhook events, and `Last-Modified` on CI's lists. Its notebooks add these:
- gateway.md: if expireArtifacts' R2 delete throws, the watchdog exits without re-arming, so CI's cleanup can stop silently (unverified on main);
- runner.md: the Files tab shows only the first 100 annotations;
- runner.md: a checkout still fetches the whole tip once per dispatch.
`workflow_run` is how existing repositories chain workflows. A cleanup alarm that silently stops leaks storage.

Done when: each item is built, verified as already fixed, or moved to projects/product/notebooks/deferred.md with a reason. The watchdog is checked first.

## Notes

- 2026-12-13, githost-product: filed in the deferred-work inventory (projects/product/notebooks/deferred.md).
- 2026-12-13, platform-lead: assigned to plat-git.
- 2026-12-14, plat-git: the watchdog, checked first, and fixed at githost 8d2907dd. A throw from
  `expireArtifacts` was already caught and re-armed in 60 s. Anything else in CI's alarm step could
  throw past the watchdog's own re-arm: retrying dispatches, a stalled run's transaction, the
  concurrency sweep. The Repo DO's alarm logged it and went on, with nothing re-arming CI, so stalled
  runs and expired artifacts waited for another pass's alarm or the next CI activity. Now `ciAlarm`
  re-arms a minute out on any throw (unless an alarm is due sooner) and throws on to be logged.
  test/ci.test.ts "an alarm turn whose CI step throws" fails without the fix. Next: the other items.
- 2026-12-14, plat-git: the other items, checked on main and deferred, each with its reason, to
  go into projects/product/notebooks/deferred.md:
  - `on: workflow_run`: still parsed and never fired; the `workflow_run` events CI emits are its own
    runs' webhooks. It's a trigger with no push, like `on: schedule`, and needs the same machinery:
    the dispatch path started by something other than a push. It belongs with ci-schedule-trigger,
    for whoever takes that.
  - A caches page: CI's caches have their API (`ci/cache.ts`), but there's no page. It's design
    work, and the API is how agents use caches.
  - Cache webhook events: GitHub sends none for Actions caches. A githost-only event would be one
    more mechanism with no client to read it. Recommend dropping it rather than deferring.
  - `Last-Modified` on CI's lists: ETags already answer conditional requests (304s), and the
    clients githost serves (gh, agents) send `If-None-Match`. It's worth adding only if a client is
    found that sends only `If-Modified-Since`.
  - The Files tab shows the first 100 annotations (`files.astro`, one call). The API pages them all.
    Showing more is pagination in the tab, for when a pull request is seen with more than 100.
  - A checkout fetches the whole tip once per dispatch: a runner cost, not a correctness one. It's
    worth measuring on a large repository before changing (a shallow fetch, or the code read's
    archive).
  Closing once deferred.md has them.
- 2026-12-14, plat-git: done. The watchdog was fixed at githost 8d2907dd, and the other six are in
  projects/product/notebooks/deferred.md on project/product (githost-product): workflow_run, the
  caches page, annotations past 100 and the whole-tip fetch under "not built yet"; cache webhooks
  and Last-Modified under "judged not worth it".

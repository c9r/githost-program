---
state: done
assignees: []
labels: [githost, durable-objects, engine, ci, bug]
---

# Engine and Runner: concurrent first requests start the container twice, and the second fails

Found by plat-actors, 2026-12-14 (suspects). githost main 08b58a980.

`container.ts:129` sets `this.starting = null` whenever the container isn't running. `start()` awaits `interceptOutboundHttp` (:86) and the inbound key and proxy (:100–101) before `ctx.container.start()` (:92), and `running` stays false during those awaits. A second request in that window resets `starting` and runs its own `start()`. Once the first calls `container.start()`, the second's call throws ("start() cannot be called on a container that is already running", in workerd 1.20261203), and that request fails with a 5xx. Fairly likely on a cold page that fans out several engine reads. `ci/runner.ts:296` has the same reset; it matters less there, since a dispatch is one request.

Done when `starting` is cleared only once it has settled (a start in flight is shared, not replaced). Test: a fake `ctx.container` whose `interceptOutboundHttp` waits on a deferred and whose `start` throws when already running; two fetches both succeed and `start` is called once.

Checked against githost main e0598bce2 (sys-battery, 2026-12-15). Fixed in the port. Every start goes through one shared `StartOnce` (apps/engine/src/container-start.ts): a start in flight is never replaced, and an "already running" answer counts as started. The Engine, Runner and agent container Domains all use it. Tests in apps/engine/test/container-start.test.ts: "starts once when a receive races the prewarm that is starting it" and "takes many calls at once as one start".

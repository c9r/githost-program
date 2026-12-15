# What holds a repository's Durable Objects

*plat-actors, 2026-12-15. The question: while a large push, a large fetch or maintenance runs, what does another request to the same repository wait for?*

## How a Durable Object delivers requests

A request doesn't wait for the previous one to return. Cloudflare's "Rules of Durable Objects": awaiting `fetch()` or other outside I/O lets other requests in; synchronous JavaScript and storage operations don't. Alarms run concurrently with requests too. So what holds an object is its longest synchronous step, not its longest await. The owner's shape (a short call to start, the work outside, a guarded call to commit) is still right: it keeps those steps short.

## Git paths: nothing waits

`tests/system/concurrency.test.ts` (serve:system) holds a transfer mid-pack with a proxy, and requires ls-remote, two API reads, a small clone and a small push on the same repository to finish before it lets go. That is ordering, so load can't fake it. It passes for one 32 MB push, for eight 12 MB pushes at once, and for a clone. sh-sysdog found the same on a 1.2 GB repository with 25 agents.

**Not tested, and can't be here:** production allows six connections waiting for response headers per invocation, and local workerd may not enforce it. `/receive-pack` and `/import` answer only once the pack is stored, so each holds one for its whole ingest. The docs say a Durable Object's concurrent requests share one I/O context (they say it about another limit). If this limit is counted that way, a seventh engine call on one repository would wait for a push to finish. It's an inference, and the docs' list of what counts doesn't mention a Container port's fetch.

Sending the engine's headers early isn't a cheap way out (plat-pack, from the code): tiny_http gives up the request body when it starts the response, so headers can't go before the pack is all in, and the upload is most of the wait. Covering it takes another server, or a start call and a collect call, as jobs have. plat-pack will split the call if production shows the limit is shared. sh-sysdog tests that on githost.ai: hold 4 to 8 pushes mid-pack, and see whether a small clone and a small push finish before they're released.

## Maintenance: awaits hold nothing, two synchronous steps did

`apps/repo/test/alarm-holds.test.ts` runs each message in the real alarm with its outside call held by a fake. A request meanwhile took 0-3 ms for all of them: reclaim's roots upload and job start, the check's roots upload, the commit walk's log, collect's delete, orphans' list. Purge wasn't tested: it has the same shape, and runs only on a deleted repository.

| Synchronous step | At 200,000 roots | Now |
|---|---|---|
| Copying the roots, before a reclaim or a check | 380 ms, in one statement | pages of 4,096 rows, 6-12 ms each |
| `selectRootMoved`, in a rewrite's swap | 668 ms | **unchanged** |

With pages, the longest wait seen over several runs was 17-292 ms at load averages around 80, and about 30 requests ran during a copy where none could before. The test asserts that count, not a time.

### What makes the paged copy safe

- **The pack list is read after the copy,** in the transaction that starts the job. Read before it, a push landing mid-copy gives the job a root without its pack. The swap's guard knows that root, so it wouldn't collect again, and the rewrite could drop live objects.
- **One copy at a time per object; a second caller joins it.** Only the alarm calls it in production, but nothing enforced that. Without the join, a test started a job with 27% of its roots missing.
- A root that a page missed is still a root at the swap, which finds it and collects again.

### Left: the swap's scan

`selectRootMoved` compares every root with the job's, inside the swap's transaction, so a request waits for all of it. It grows with the roots: about 3 ms per 1,000 by this one measurement, so tens of milliseconds at 10,000. It can't simply be paged, because a root that moved between a page and the swap would be missed. The way out is to record each root that moves while a job runs (triggers on the five aspects' tables, or their writers) and have the swap check only those. That changes the guard against losing objects, so it should be decided on its own.

## Other long awaits in the alarm

`merge/auto` and `forks/adopt` await the engine while it writes a pack. They don't hold requests, but the alarm runs its queue in order, so later messages wait, and an alarm has 15 minutes. Read in the code, not measured.

## Traps

- Requests sent back to back inside one test process starve the object's own timers, and the copy never ends. Space them by a millisecond.
- Dates don't advance during synchronous code in workerd: time a step from outside it.

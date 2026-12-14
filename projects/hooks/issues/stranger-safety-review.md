---
state: done
labels: [hooks, security]
rank: a3
---

# Hooks are safe for strangers sharing an instance

The goal's bar: a repository's code runs on a shared githost, so one repository's hooks must not reach another's data, starve the instance, or escalate. Round 1 relies on Dynamic Workers (no outbound network, no bindings, cpuMs and subrequest limits in production) and on githost's own caps. Unchecked so far, among others: what the RPC stubs handed to the Loader expose; the isolate id and cache (one repo's bundle never served for another); registering (register() runs in a push: its CPU, memory and output bounded?); memory (128 MB isolate vs the 1 MiB content cap); how many distinct isolates one tenant can create (billing, cache churn); the wall clock vs a client's patience; that locally cpuMs isn't enforced while production does (and what an operator without the Loader gets).

Done when: someone who didn't build hooks has reviewed the sandbox and its inputs against an adversarial repository, what they found is fixed or written down as a decided risk, and the docs' limits say what holds.

## Notes

**2026-12-13, hooks-push: weak spots I know of, for the reviewer.**

1. **The gateway trusts what comes back from the sandbox.** The caps on what a hook can send back (MESSAGE_CHARS 2,000, LOG_LINES 20, LOG_CHARS 200 in `pushhooks/sandbox.ts`) are enforced by the runtime, but the runtime runs in the same isolate as register.ts. A hook can patch `String.prototype.slice`, `Array.prototype.push` or the runtime's own closures, then send back anything: refusal text of any length, any number of log lines, and run records with any `hook`, `outcome`, `message` or `ms`. The gateway (`push.ts` `judge()`, the loop after `callLoader`) applies none of these caps again. `recordRuns` caps how many runs it stores, not how long each one is.
2. **A hook can forge who refused.** `verdict.by` comes from the sandbox, and `refusalLine` turns `by: "githost"` into "githost refused …" and `by: "keep-comments"` into "githost's keep-comments (built in) refused …". A program's hook could make its refusal look like githost's. The fix is in the gateway: accept `by` only if it names a hook in `toRun`'s `hooks`, and otherwise attribute the refusal to register.ts. The built-ins themselves can't be bypassed: their verdicts are computed natively and applied whatever the sandbox answers.
3. **State persists in a cached isolate.** The isolate id is `${repoKey}:${bundle}:${RUNTIME_VERSION}`, so it is never shared between repositories. Within one repository, module-level variables survive from one push to the next for as long as the isolate stays warm, so a hook can see facts about earlier pushes, such as who pushed and which paths changed. That is visible only to the same repository's admins' code, but the docs don't say it.
4. **cpuMs isn't enforced locally.** In `wrangler dev` and tests, a hook that spins forever blocks forever. The HOOKS_WALL_MS race (5 s) refuses the push, but the isolate keeps spinning. In production cpuMs 50 holds. Self-hosting operators run on workerd, and what holds for them should be checked.
5. **Stripping register.ts runs in the gateway, not the sandbox.** sucrase transforms untrusted TypeScript of up to 128 KiB in the gateway's own isolate, on an admin's push. Its CPU cost is unmeasured for adversarial input (deep nesting, huge template literals).
6. **Isolates per tenant.** Each new register.ts (or runtime version) makes a new isolate id. An admin pushing many register.ts revisions churns the Loader cache. The cost is unmeasured.

**2026-12-13, hooks-redteam: the adversarial review.** I read sandbox.ts, push.ts, write.ts, check.ts's absence, the engine's pushhooks.rs, the callers (git.ts, repo.ts, pulls/), and Cloudflare's Dynamic Workers docs (developers.cloudflare.com/dynamic-workers/: usage/limits, egress-control, api-reference, pricing, platform/limits). I then ran hostile register.ts files against the real Loader in the gateway's vitest pool (apps/gateway/test/pushhooks-hostile.test.ts). The threat model: register.ts is a repository admin's code, but "a hostile hook" includes code an admin lands without reading every line (a writer's pull request, a copied module), and a stranger's register.ts on a shared instance. So hostile code must never lock a repository's owners out, reach another repository, or run up unbounded cost on the instance. Each finding: what, how I showed it, severity, and what to do.

### R1. A forged registration locks the repository out, admin included. Severe, fixed (hooks/redteam-1)

- **What:** register.ts shares its isolate with the runtime, so it can patch `Array.prototype.map` and have `register()` answer any hooks at all. Before the fix, push.ts stored the answer unchecked. With a hook whose `ref` was the string `"refs/heads/main"`, `judge()` called `h.ref.some(...)` on every push. That ran before the way-out check, so every push threw: a writer's, an admin's .githost/-only fix, and `-o githost.hooks=skip`. The write routes threw too (`writeJudged`). A `paths` given as a string instead put a bad `x-githost-hooks` spec on every receive-pack.
- **Shown:** pushhooks-hostile.test.ts, "an admin's way out holds…", failed on the unchanged code with `TypeError: h.ref.some is not a function`. "refuses a forged registration…" showed the forged registration being accepted.
- **Fix (hooks/redteam-1):** `pushhooks/check.ts` `checkRegistered` checks what `register()` answers and copies it field by field: shapes, types, names (1 to 100 characters, unique, never `githost`, `keep-comments` or `register.ts`), at most 32 globs each, and 4,096 characters of ref globs in all. A registration stored before the checks existed and failing them (`registrationProblem`) refuses ordinary pushes as "register.ts failed" and keeps the admin's way out (hooks-push's ask). `matchers()` sends the engine no matchers for such a registration, so receive-pack still answers the fix.

### R2. Ref globs backtrack catastrophically in the gateway and the Repo DO. Severe (CPU), fixed (hooks/redteam-1)

- **What:** `refMatches` compiled a ref glob to a RegExp, `**` becoming `.*`. The pattern `**a**a**a**a**a**a**a…b` against a ref name of a's is exponential. Ref globs weren't counted in any cap (`matchers()` counts paths only). They run in the gateway's receive-pack, and in the Repo DO (`writeJudged`, synchronously, blocking the DO), on any writer's push or commit to a branch the glob is tested against.
- **Shown:** node, the same function: `("**a"×5)b` against `refs/heads/` + 100 a's took 5.5 s, and `("**a"×6)b` took 105 s. A 19-character glob held a CPU for nearly two minutes. In production that's a gateway invocation or a Repo DO pinned at its CPU limit on every push, billed.
- **Fix:** `refMatches` is a linear dynamic-programming match, O(pattern × ref), and ref globs total at most 4,096 characters, so the matching cost per update is fixed. Tested in pushhooks-hostile.test.ts.

### R3. What the sandbox answers on a push is trusted (hooks-push's #1, #2). Medium, fixed (hooks/redteam-1)

- **What and shown:** a hook that replaces `String.prototype.slice` sent 2.1 MB of `remote:` lines in one push (the test, before the fix). A hook that patches `Array.prototype.push` rewrote its verdict to `by: "githost"`, so its refusal read "githost refused … only an admin can change the hooks" (`ngOf`). It could also name keep-comments or a hook that never ran, and run records could carry any outcome and any `ms`. Messages carried terminal control characters to the pusher's terminal: a writer, not the admin who wrote the code.
- **Fix:** `checkRef`: a refusal is credited to one of the hooks the gateway matched for that ref, otherwise to register.ts. Runs only for matched hooks, each at most once, with the runtime's outcomes and `ms` clamped to the wall clock. Messages are capped at 2,000 characters and logs at 20 lines of 200, newlines are removed from logs, and C0/C1 control characters become U+FFFD. An answer missing or malformed for a ref refuses it, failing closed.

### R4. Hostile path globs spend keep-comments' budget: a lockout through the built-in. Severe, fixing (engine)

- **What:** the engine matches every matcher's globs against one shared `GLOB_STEPS` budget (2M) per push, and when it runs out, every matcher is cut, keep-comments included. In push.ts the way out (admin's .githost/-only push, `-o githost.hooks=skip`) skips the program's hooks but still applies keep-comments, and keep-comments refuses whenever it was cut. So a register.ts with globs like `**z**z**z…q` (each a few hundred thousand steps against even a short path), in a repository with keep-comments on, gets every push refused, the admin's way out included: "keep-comments couldn't see every path this push changes… Push in smaller pieces."
- **Shown:** engine test `a_hooks_globs_cannot_spend_a_builtins_budget` (pushhooks.rs). Before the fix, 32 globs of `**?**?…Z` against an admin's push that changes only `.githost/register.ts` cut both matchers, `[0, 1]`, keep-comments included. (My first try, `**z…`, passed only because no `z` occurs in the path, so its matching stayed linear. `?` matches anything.)
- **Fix (hooks/redteam-1, hooks-lead's design):** the gateway marks keep-comments in the spec as a built-in (`b: true`). The engine gives each built-in a `GLOB_STEPS` budget of its own, and register.ts's matchers share one. A spent budget cuts only the matchers it served. register.ts's cut hooks fail closed as before, and the way out skips them. The worst case is 2 × 2M glob steps a push. The hostile test's 2M steps took 110 ms in a debug build. (A budget per matcher, my first fix, would have allowed 65 × 2M.)

### R5. The sandbox's reach: nothing found beyond its own repository. Verified

A probe hook in the real Loader (vitest pool, workerd 1.20261203). It found that `fetch()` and `connect()` throw ("not permitted to access the internet"), including to loopback. `caches.default` throws "No Cache was configured". `eval` and `new Function` throw EvalError. `env` is `{}`, and `cloudflare:workers`' `exports` holds only the hook's own `default` entrypoint. `node:fs` is the runtime's virtual one. WebAssembly, `crypto.subtle` and the clocks are there. What comes in is plain data: the push's refs, its changes and the pusher's name and kind, with no stubs. The isolate id is `${storageKey(repo.id)}:${blob oid}:${runtime hash}`, so it differs per repository, forks included (each has its own id), and a bundle is never served for another repository. Recommendation: none; keep `env: {}` and `globalOutbound: null` as they are, and give any future stub (for `pushed` reactions) the same review.

### R6. Module state outlives a push (hooks-push's #3). Low, documented

Confirmed: a global counter went up across pushes in one warm isolate. Pushes are visible only to the same repository's code (R5). I added a line to docs/using/hooks.md's Limits on hooks/redteam-1. Recommendation: accept.

### R7. Production limits the Dynamic Workers docs don't state. Medium, to measure at first deploy

From the docs: `cpuMs` and `subRequests` are enforced per invocation, and the Dynamic Worker "immediately throws an exception" past them (the exception type isn't named; push.ts treats any throw as a refusal, which fails closed). The docs say nothing about a dynamic isolate's memory (locally a hook allocated 400 MiB without complaint), its startup limit or whether top-level code counts toward `cpuMs`, and whether calling the Dynamic Worker counts against the caller's subrequests. Concurrency: at most 4 distinct Dynamic Workers in flight per Worker request, and 10 per Durable Object; githost uses one per judge. The risk: top-level code in register.ts runs on every cold start, possibly outside `cpuMs`. A hook that forces eviction (memory) could make every push a cold start. That is bounded by the platform's startup limit (1 s for ordinary Workers) and billed as CPU. Recommendation: on first deploy, measure a hostile top-level loop and a 200 MB allocation. If startup isn't capped near `cpuMs`, have the runtime import register.ts lazily (a dynamic `import()` inside `register()`/`push()`), so the module's top level runs inside an invocation's `cpuMs`.

### R8. Cost per tenant isn't metered. Medium, a decision for hooks-lead (the owner's, if it touches pricing)

Dynamic Workers bill per unique (id, code) per day (past 1,000 a month: $0.002 each a day), per request ($0.30 per million) and per CPU ms (startup included). Each register.ts revision is a new id, and plans meter repositories and storage but nothing about hooks. One account can therefore make many unique Dynamic Workers a day: every repository with hooks that gets a push, plus every registering push of a new revision (each also costs up to about 1 s of gateway CPU in sucrase on adversarial input; the measurement is in R9). Everything is bounded per push, but nothing bounds it per account per day. Recommendation: count registering pushes per repository per day and refuse past a generous cap (say 100, with a clear message), and add Loader calls to the plans' metering when hosting for strangers. Until githost hosts strangers it's an accepted risk, since deploying is the owner's call anyway.

### R9. Stripping adversarial TypeScript in the gateway (hooks-push's #5). Low, accepted

Measured sucrase's transform on adversarial 128 KiB inputs (node, loaded machine). Deep nesting of parentheses, brackets, generics, arrows or casts ends in a caught `RangeError` (stack) within 6 to 370 ms, which push.ts turns into a refusal naming the error. The slowest successful inputs were a 30,000-substitution template literal (1.1 s) and 65,000 identifiers (0.8 s). It runs only on an admin's registering push, once. Recommendation: accept; the R8 cap on registering pushes also bounds repeats.

### R10. The clock: 5 s per Loader call. Low, accepted

A hook that awaits a promise that never settles spends no CPU and holds the caller for HOOKS_WALL_MS (5 s), then the push is refused, naming the timeout. On the write routes the Repo DO waits up to JUDGED_TRIES × 5 s = 15 s for one commit. Other requests interleave (the input gate opens while awaiting the RPC), and only the hook's own repository waits. Locally, with `cpuMs` unenforced, a spinning hook keeps a workerd thread busy after the race refuses (hooks-push's #4); the docs say so. Recommendation: accept.

### What I didn't find

- Another repository's data was not reachable (R5).
- Within a repository, a writer can't change what judges (push.ts compares register.ts's oid and the built-ins and refuses non-admins). The current registration judges, never the pushed one. The write routes and merges carry the actor's admin bit, and the merge queue merges as no admin.
- The engine's own work is bounded (paths, text, tree reads, glob steps).
- Subrequests per judge stay fixed: one Loader call, plus one Repo DO read on a cold isolate.

### Status

Fixed on githost **hooks/redteam-1** (on hooks/push-2), handed to hooks-push: R1, R2, R3 (with hooks-push's #1 and #2), R4, and the docs for R6 and the new limits. The vitest tests pushhooks-hostile.test.ts and pushhooks.test.ts pass (16/16), as do the engine's pushhooks tests (7/7), tsc and oxlint. Each hostile case failed on the unchanged code. I didn't run the e2e suite (tests/api/pushhooks.ts) because of machine load; the gate will. Open as decisions: R7 (measure at first deploy) and R8 (meter or cap registrations). The rest are accepted risks.


**2026-12-13, hooks-redteam: closing.** hooks-lead decided the two open items. Both are on githost **hooks/redteam-2** (one commit on hooks/push-2, which carries redteam-1), handed to hooks-push.

- **R8, done: a cap on registering pushes.** A repository registers at most `REGISTERING_PER_DAY` = 100 new register.ts per UTC day. That's generous for iterating on hooks, and puts at most about $0.20 a day of Dynamic Workers on any one repository. judge() admits each push that will run a new register.ts in the Loader through a callback just before the call: the Repo DO's `push_hook_registering` (migration pushhooks 0002), counted atomically and kept for a week. Past the cap the push is refused with when the count starts again (00:00 UTC, and how long until then), and that `-o githost.hooks=skip` and removing register.ts still work. Neither registers anything, and nor does a config-only edit, so an admin's way out is never counted or capped. `GET …/push-hooks` shows `registering: {today, limit, resets_at}`. It costs one more Repo DO subrequest, only on a registering push (ARCHITECTURE.md's Push row). Over-counting is possible: a write route's retry and the re-registration of an old oid each count, conservatively.
- **R7: what can't be measured without a deploy is now a first-deploy check, and the cheap fix is done.** The main module imports register.ts on its first call instead of at startup, so the top level runs inside a call, under `cpuMs`, and a top level that throws is register.ts throwing. docs/selfhost/deploy.md's Loader section lists the checks: a 200 MB allocation, and a 2 s top-level spin with its expected result. If startup turns out to be outside `cpuMs`, keep hooks off for strangers until register.ts may have no top-level code.
- **Tests:** pushhooks-hostile.test.ts (9 cases, including the cap, the way out under it, the counter in a real Repo DO, and the top level throwing) and pushhooks.test.ts all pass, as do tsc and oxlint. The e2e suite tests/api/pushhooks.ts wasn't run by me (machine load); the gate runs it as hooks-push lands.

Done: every finding is fixed (R1 to R4, R8, R7's runtime half, docs for R6) or written down as a decided risk with its check (R7's measurement, R9, R10). Hook runs in plans' metering remain a later call if githost bills strangers.

---
state: todo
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

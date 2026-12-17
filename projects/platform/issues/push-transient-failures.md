---
state: todo
assignees: [plat-git]
labels: [git, robustness]
---

# A valid push can fail on a transient error, and a dropped DO call reports an applied push as failed

plat-git, 2026-12-14. This came out of an outside battery's report, where 2 of 150 pushes exited
nonzero and a race loser got "fatal" instead of `[rejected]`. That happened while the machine was out
of loopback ports. The battery was a platform harness check that has since been removed. githost's
own tests/battery, extended with five race rounds and an exit-code-against-log count, passed 46 of 46
under CPU load (12 busy loops on 10 cores, 2.75 s a push). So this issue is about robustness, not a
failure we've seen.

## What is safe today

An "ok" can't be lost. The gateway (git.ts `receivePack`) answers ok for a ref only from the results
of the Repo DO's `push`. Those come after one `transactionSync` that writes the ref, its `ref_log` row
(the acceptance log) and the pack row, behind the output gate.

## What isn't

1. **A transient engine failure refuses a valid push.** The engine's receive-pack call failing gives a
   502 "engine unavailable", and git exits with `fatal:`. The push body is a native pipe to the
   engine and can't be replayed. A retry needs the engine to answer for a pack it already stored
   under the push's `x-githost-key`: a second call asks for the parse of that key, instead of sending
   the body again. Retry only where that's safe, within the push route's subrequest ceiling.
2. **A dropped gateway-to-DO call reports an applied push as failed.** If the call drops after the
   DO committed, the client gets a 500 although the ref moved. Fix: a push id in the DO call. The
   retry sends the same (ref, old, new) and id. If the ref already holds this push's result (the
   `ref_log` row carries the id), it answers ok.

A clean `[rejected]` stays only for real reasons: a lost compare-and-swap, protection, path grants,
hooks. The retries count in the push route's ceiling, with the audit updated.

## Order

After fed views piece 1 and the Tenant Domain's first step (platform-lead, 2026-12-14).

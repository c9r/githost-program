# A streamed fetch's CPU on the system

*plat-pack, 2026-12-15. Tool: `projects/platform/tools/stream-cpu/bench.ts`.*

## Why

A streamed clone or fetch is one invocation of each Worker it passes: EngineService's
`/packs/concat` reads the stored packs and hashes the trailer, RepoService pipes the answer, and git
frames it in side-band. The runtime cuts an invocation off at its CPU limit, and the client reads
"early EOF". So the bound, MAX_STREAM_BYTES (32 GiB, in the engine contract), has to fit each of
those Workers' `cpuMs` at the measured cost per GiB with a 4× margin. `apps/engine/test/stream-cost.test.ts`
counts that.

Until now the cost was main's figure (0.75 s/GiB, the gateway in one Worker), and rev-engine and
platform-lead asked for the system's own.

## How

The bench uses two Workers under Miniflare. An origin streams N MiB in 1 MiB chunks, and a reader
behind a service binding (as git is behind repo) reads it one of four ways. A Node client drains the
answer. Each mode runs in its own process under `/usr/bin/time -p`, whose total includes the workerd
child once it's reaped, and the bench's own node CPU is subtracted. The sandbox doesn't allow `ps`.

```
for m in pass pieces sliced hash; do /usr/bin/time -p node bench.ts <githost> 1024 1048576 $m; done
```

## Measured (1 GiB, workerd CPU)

| mode | what | s/GiB | over pass |
|---|---|---|---|
| pass | the body handed on untouched | 5.5 | (the floor: origin, binding, serving the client) |
| pieces | git's `Framed.read` and side-band, as git stepped | 13.7 | **+8.2** |
| sliced | the same on 1 MiB BYOB `readAtLeast` slices | 6.0 | +0.5 |
| hash | concat: 1 MiB BYOB slices and DigestStream SHA-1 | 6.8 | +1.3 |

A run at 512 MiB gave the same increments to within 0.5 s/GiB. Wall time was noisy under the
machine's load (pass 21–60 MiB/s), so throughput isn't a result here. Pieces was consistently a third
to a half of sliced's rate.

**What it found:**
- A 1 MiB chunk from the origin reaches the reader as 4 KiB pieces across the binding (131,072
  pieces for 512 MiB).
- git's `Framed` stepped once per piece, with three copies, a frame and a hand-off. At about 8 s/GiB,
  32 GiB × 4 is over 1,000 s, more than three times the 300 s limit, and even without the margin it's
  close to it.
- Main hit the same thing as the dogfood's crawl, and fixed it with `sliced` (/24, main 9851ce47b).
  The system's git had never been given that fix.

## What changed (proposal/plat-pack/107)

- git's entry (`apps/git/src/sliced.ts`, `index.ts`) slices repo's fetch answer and a push's body
  with `readAtLeast`.
  - `readAtLeast` is workerd's own extension (the Workers docs list no standard minimum read), and
    git's unit suites run serveGit in Node.
  - So only the entry slices, and serveGit takes whatever stream it's given.
  - Tradeoff: repo's answer is sliced from its first byte, so an engine-built pack's first bytes,
    and any progress in them, wait for the first MiB. Main sliced after the protocol lines
    (`first`).
- `STREAM_CPU_MS_PER_GIB` is 1,300: the system's busiest Worker on the path, the concat. 32 GiB ×
  1.3 s × 4 is 166 s, within 300 s.
- tests/system/git.test.ts (real git on serve:system: clone, push, incremental fetch) passes on it.

## Open

- These are workerd numbers on Apple silicon, local. Production cores and R2's handoff are what the
  4× margin is for.
- RepoService's pipe (IdentityTransformStream `pipeTo`) wasn't separated from the floor; it runs
  natively.

# Push throughput on serve:system: where a large push's time goes

*plat-actors, 2026-12-15, investigating sh-cfdeploy's report: 160–1,200-object packs took 12–40 s, a 7,009-object pack 2.5 s.*

## Finding: bytes, not objects, and not the engine

- The engine's "pack received and indexed" timer starts at the pack's first byte, so it includes waiting for the upload. The program repository is mostly 2–5 MB PNG screenshots, so a 64 MB import step can be about 160 objects, while text-heavy steps are a few MB.
- Reproduced at main on serve:system: 63 MB of incompressible files pushed from a repacked clone (git reuses the stored data, as a mirror push does). Each push took 5.6–16.5 s, at load averages of 30–55 on the shared machine.
- Same 63 MB, part by part:
  - `git pack-objects` with reuse: 0.56 s. `git index-pack`: 0.66 s. Without reuse, the client spends 9–19 s deflating.
  - A timing proxy between EngineDomain and the native engine: workerd delivered the bytes over 14–16.5 s, and the engine held back no write (0 ms).
  - The native engine (tiny_http) drains a 63 MB chunked body in 17–98 ms.
  - A lone Miniflare Worker hop passes 63 MB in 0.1–0.4 s, even in 4 KiB pieces and at load 55. curl into a Worker that drains: 0.1–0.2 s.
- So the time is in the chain web → git → repo → EngineDomain inside one workerd: about one 1 MiB slice per 130–250 ms.

## Hypothesis, not proven

Every slicer is pull-based with `highWaterMark: 0`: apps/git/src/sliced.ts, the engine's packstore, and @githost/lib/sliced. So only one slice is in flight across the whole chain, and each hop's scheduling latency adds up per slice. A read-ahead of 4 measured 7.6–12 s against 13.8–16.5 s, but the load changed between the runs, and the A/B was cut short by a platform restart. It needs repeating on a quiet machine, and then a check against production, where each hop is its own invocation.

## Landed or proposed

- proposal/plat-actors/slices-1: repo's frame and the engine Domain's push count read in 1 MiB slices. Repo stepped through 15,365 4 KiB pieces of a 63 MB push, twice; now 61. It saves CPU; throughput didn't change.

## How to measure

The harness (not committed) starts serve:system, makes an agent and a repository through /acceptance, commits 3 × 20 × 3 MB random files, repacks, then pushes HEAD~4..HEAD one step at a time with async `git push`. The engine binary comes from the bin cache (`node scripts/build.ts --prebuild`), with no cargo. Two traps:
- A synchronous `execFileSync` push stops the harness reading serve's pipes.
- `ps` is denied inside the sandbox.

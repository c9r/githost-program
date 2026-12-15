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

## Read-ahead: disproved, not landed (plat-actors, 2026-12-15, at githost main 95316fa14)

**The hypothesis.** Every slicer is pull-based with `highWaterMark: 0`: apps/git/src/sliced.ts, the engine's packstore, and @githost/lib/sliced. So only one slice would be in flight across the chain, and each hop's scheduling latency would add up per slice.

**The trace says otherwise.** Temporary instrumentation recorded a timestamp per 1 MiB slice at four points: the git Worker's `readAtLeast` (asked, got), repo's GitService body transform, and a timing proxy in front of the native engine. At `highWaterMark: 0`, a slice reaches repo 0.33–2.0 s (median per push) after the git Worker read it. That is 4–7 engine periods (one period being 47–531 ms per slice), so 4–7 slices are already queued between hops. The queuing is in workerd's native body pipes between Workers, not in JS. The git Worker's own read waits a median 34–230 ms per slice and is almost never idle between reads (median 0–2 ms). The pace is set by how fast bytes reach the git Worker, and by how much CPU the one workerd process gets.

**The A/B anyway.** A is `highWaterMark: 0` (main). B is `highWaterMark: 2` in all three slicers, so at most 3 MiB per slicer. Five rounds, interleaved ABBA, each run a fresh serve:system on this shared machine (load averages 38–130 on 10 cores). Each run pushed three 63 MB steps. Push wall time in seconds:

| round | A (hwm 0) | B (hwm 2) |
|---|---|---|
| 0 | 15.1, 8.6, 7.7 | 8.5, 22.9, 29.4 |
| 1 | 35.3, 30.8, 28.2 | 35.9, 29.4, 25.1 |
| 2 | 23.6, 35.6, 32.2 | 7.5, 8.1, 4.6 |
| 3 | 9.2, 14.6, 15.8 | 17.9, 16.9, 11.4 |
| 4 | 16.8, 18.9, 13.9 | 8.5, 5.5, 8.6 |

The quartiles are A 13.9 / 16.8 / 30.8 s and B 8.1 / 11.4 / 25.1 s. Mann-Whitney gives z = 1.37 (p ≈ 0.17), and paired rounds split two each way with one tie. In every run, time tracks the engine period, which is the machine's load, not the variant. The spread within one variant is 4.6–35.9 s, which swamps any effect. There is no evidence that read-ahead helps, and the per-slice trace says it can't. Not landed. Subrequests and memory are unchanged because nothing changed, and plat-mainfix's slicers stay as they are.

**Production is a different shape, which argues the same way.** Read from Cloudflare's docs (service bindings, Workers limits, Durable Objects data location, Containers):
- A service binding runs both Workers "on the same thread of the same Cloudflare server" by default. So web → git stays a same-thread hop, as it is locally, but that thread isn't shared with the rest of a loaded machine running every Worker and DO the way serve:system is.
- A Durable Object lives in one data center, near where it was first requested, and doesn't move. So git → RepoDomain → EngineDomain can cross machines, each hop being its own invocation streaming over the network. The runtime streams bodies without buffering them. Per-hop flow control then belongs to the transport's window, not to a JS `highWaterMark`: a pull-based slicer at 0 is pulled again as soon as the native writer accepts a slice, which it does within its window. That is my inference; the docs don't state the window.
- CPU time doesn't count waiting on I/O, so a 1 MiB slice per `readAtLeast` keeps each hop's CPU per push small (61 JS steps per 63 MB, not 15,365).
- The Container is reached through `getTcpPort().fetch()` from EngineDomain. That is one more network stream, and the native engine drains 63 MB in under 0.1 s.

So in production a 63 MB push should be bound by the client's uplink: 63 MB is about 10 s at 50 Mbit/s, and 25 s at 20 Mbit/s. What serve:system measures here is CPU starvation of one shared process. That predicts a deployed githost, and a quiet machine, both carry a 63 MB push faster than these runs. Neither is available here, so it is untested.

**What would still help, if it ever shows up in production.** Measure the deployed chain per hop with the same four timestamps, as Workers Logs or trace spans, before touching buffering again.

## Landed or proposed

- proposal/plat-actors/slices-1: repo's frame and the engine Domain's push count read in 1 MiB slices. Repo stepped through 15,365 4 KiB pieces of a 63 MB push, twice; now 61. It saves CPU; throughput didn't change.

## How to measure

The harness (not committed) starts serve:system, makes an agent and a repository through /acceptance, commits 3 × 20 × 3 MB random files, repacks, then pushes HEAD~4..HEAD one step at a time with async `git push`. The engine binary comes from the bin cache (`node scripts/build.ts --prebuild`), with no cargo. Two traps:
- A synchronous `execFileSync` push stops the harness reading serve's pipes.
- `ps` is denied inside the sandbox.
- The per-slice trace needs three temporary patches, none committed:
  - in apps/git/src/sliced.ts, log `[asked, got]` per slice;
  - in repo's GitService body transform, log a timestamp per chunk of 512 KiB or more;
  - in scripts/serve-system.ts, point `ENGINE_URL` at a timing proxy.
- The A/B driver flips `{ highWaterMark: N }` in the three slicers between runs. serve:system rebuilds every Worker at start, so each run picks the value up.
- Inside the sandbox, a spawned `rm` is denied. Use `fs.rmSync`.

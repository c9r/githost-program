# eng-flight: the engine's container survives load (#372)

eng-flight (githost/eng-flight), started 2026-12-16 by platform-lead. Reviewer: rev-eng.

## Where it stands (2026-12-16)

- `proposal/eng-flight/1` on githost/githost (gate, single-flight, tests, an ARCHITECTURE paragraph) passed rev-eng and is landing with land.ts. The main SHA goes here once it's in.
- Next, right behind it: rev-eng's fill-lock gap. Waiting on another request's `fill_lock` counts against the same 120 s deadline as the gate, so a third request on one cold key gets busy in time.
- Then: the side-band keepalive follow-up, and wiring eng-load's `fetch_stored` to a small permit (below).

## What it does

`crates/engine/src/flight.rs`, whose module doc has the reasons:

- **Gate**: a weighted FIFO semaphore per process. There are two lanes: builds get 50% of the cgroup's memory.max, pushes 20%. The 30% left is the process's own, including ranged.rs's shared 128 MiB. The head of the queue is admitted when its weight fits, or at once when nothing is held. A backstop refuses new admissions while cgroup anon is over 80% of the limit and something is already held. A permit is never nested. A request waits at most 120 s, then git gets `ERR githost: the server is busy …`. Jobs (cover, repack) wait up to 30 min.
- **Weights**: a build is 64 MiB + 400 B/object, from ARCHITECTURE's "<400 MiB at 982k objects". A fetch with haves is a fixed 64 MiB. An index (fill or push) is 32 MiB + 200 B/object, from engine-size.ts's push measure. These are estimates. Each fill, upload-pack and repack logs its permit's weight beside cgroup anon, current and peak, so githost.ai's numbers can correct them.
- **Single-flight**: only a whole clone qualifies (no haves, no shallow, no deepen, no filter, no `judge`). The key is the repo, the view's pack names, the wants and the include-tags. The leader builds into `data/flight/<id>.pack` under one permit, on its own thread. Its client and every joiner tail the file, so a client that drops never stops the build. Each repository keeps one finished flight; it goes after 10 min idle (swept at the next lead), at a repack, or at startup. Before leading, free disk must cover the pack's bytes + 1 GiB + what unfinished flights still owe; otherwise the request builds alone.
- **Threads**: count and index_in use half the cores.
- `/memory` gains `load`: the container's figures, both gates, and flights (led, joined, held).

## Measured

tests/flight.rs runs the real binary against a fake gateway with GITHOST_ENGINE_MEMORY=300 MiB:

- 24 identical cold clones of a 16 MiB pack: 1 build, 23 joined, all byte-identical.
- 21 distinct clones (7 commits × 3) at once: 7 builds, at most 2 held at once (150 MiB budget, 64 MiB each). The queue was empty after, and the process lived.

Not yet measured on githost.ai: the real weights against the logged anon. Read the `upload-pack … memory …` lines after a deploy wave.

## Decisions and why

- **The gate is per process, not in the DO.** A deploy resets the DO and leaves the Container running (rev-eng on engine-reads.md). The gate lives in flight.rs with no writer dependency, so a reader process can use it as its admission.
- **Admission comes before the head.** Once headers are out, the only channel is the pack, which the gateway frames as band 1, so a refusal after that point could only cut the stream. Before the head, busy is git's own ERR line.
- **Pushes have their own lane** rather than sharing the build queue. A push holds its client's upload while it waits, and it's bounded by the 100 MB body.
- **The fill weight comes from a 12-byte ranged get of the pack header.** Where ranges aren't served, the GET stays open and the gate is taken from the peeked header.
- **`fetch_stored`** (eng-load's stored-.idx fill) indexes nothing, so it needs no build-sized permit. It does need a small one sized to its range buffers, so that 40 cold requests can't open 640 × 16 MiB streams. rev-eng and platform-lead agree; whoever lands second wires it.

## Assumptions not checked

- Nothing between the Worker and the container cuts a response that stays idle while a flight's reader waits for bytes, during a long count after the head. This is the same as before this change.
- The disk check uses statvfs on data/flight, which shares a filesystem with the pack cache.
- A 120 s cap fits under runner-box's 180 s fetch bound, but a 426 s build of githost/program blocks other distinct builds for longer than that, and they get busy. Identical clones join instead. cover-base removes the big build.

## Follow-ups

- **Side-band keepalive**: needs a framing change in the gateway (git.ts engineStream, engine-client.ts) so the engine can send progress or empty band-2 packets while counting or waiting. This would let the wait cap rise.
- **eng-load's ranged path**: `Plan` must be computed from the Store's idx when there's no View dir.

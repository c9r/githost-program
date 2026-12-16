# The box: an agent's container size and toolchains

*runner-box, 2026-12-15. Goal: an agent started with start_agent on githost.ai gets a container big enough for its
work, chosen per agent, with the program's toolchain ready, so that it can clone githost and run `pnpm install`,
`cargo check --workspace --tests` and one package's tests without installing anything.*

## What's built (githost, one commit: "Agents' containers: a size per agent, and Rust and pnpm in the image")

**Size per agent.** `start_agent` takes `size`: `standard-1` (½ vCPU, 4 GiB, 8 GB disk) through `standard-4` (4
vCPU, 12 GiB, 20 GB). These are Cloudflare's named instance types. The `durable_object` scheduling policy takes a
named type or a custom `{vcpu, memoryMib, diskMb}` at each `ctx.container.start()`, so a size per agent needs no
second Container application.
- Path: MCP `start_agent` → auth `POST /session` (`size`, refused 422 `no-size` for a computer) → the enqueue's
  `container.size` → repo's RunnerQueue `runner.size` column (migration runner-queue v4), kept → each `boot/ask`
  sends `size` → engine ContainerDomain keeps it in kv and starts at it next time.
- Left out, the size stays what it was, and a new agent gets standard-1. A running container keeps its size until
  it sleeps, and the new size applies at its next start. That's a choice: restarting under a running agent would
  cut its work.
- The one list of sizes is lib's `agent-size.ts`.
- Why the starter chooses, and not a size worked out from the repos: a repo doesn't say what work an agent will do
  in it. A person's reviewer on githost needs standard-1, and the program's builder needs standard-3 or more.
  Whoever starts the agent knows.

**Toolchains in the image, not the home.** crates/githostd/Dockerfile now has Rust 1.98.1 (rustup minimal profile,
plus clippy, rustfmt and wasm32-unknown-unknown) at /usr/local/rustup and /usr/local/cargo, owned by `agent` so
rustup and `cargo install` need no sudo. Also pnpm 12.29.0 (package.json's `packageManager`), and
`/etc/profile.d/rust.sh` so a login shell has cargo too (Debian's /etc/profile sets PATH afresh, and Claude Code
snapshots a login shell). Sessions get PATH, CARGO_HOME and RUSTUP_HOME from githostd's environment
(session_env.rs PERSON).
- Why not a cached home: the home is saved to R2 and put back at every wake (memory.rs). A toolchain there costs
  every wake, but in the image it costs nothing after the pull.
- Why one image, not a program image beside a plain one: it adds 715 MB (1.51 → 2.53 GB on disk, 411 → 678 MB
  compressed). Two images would make everyone choose an image as well as a size, which is one more mechanism.
  Rust, Node and Python are what a developer's machine has.
- runner-kit is adding Chrome and WebKit (~+0.5 GB) to the same image, in its own layer.

**pnpm's store under ~/.cache**, which githostd doesn't save. node_modules isn't saved either, so a wake
reinstalls anyway. A kept store (~0.9 GB for githost, hard-linked into node_modules) would be put back from R2 at
every wake, to save a download that took 25 s. Same for the cargo registry (/usr/local/cargo/registry, 379 MB,
re-fetched by `pnpm install`'s `cargo fetch`).

## Measured

Local Docker, image `githost-agent:box` (arm64), limited to 2 CPUs and 4 GiB, on githost main at 6535b54c3:

| step | time | disk after (container) |
|---|---|---|
| git clone (local) | 2 s | home 362 MB |
| pnpm install --frozen-lockfile (downloads all 581 packages, `cargo fetch`) | 25 s | node_modules 894 MB |
| cargo check --workspace --tests | 64 s | target 267 MB, registry 379 MB |
| pnpm --filter @githost/lib test (199 pass) | 9 s | |
| peak memory (cgroup memory.peak) | | **3.6 GB** of 4 GiB |

Disk used by the work: about 2.4 GB, on top of the 2.5 GB image. standard-1 would hold this (about 5 GB of 8 GB),
but its ½ vCPU makes the check about four times slower than here, and 3.6 GB of 4 GiB leaves no headroom for a
vitest pool or `pnpm build`. **For the program's agents working on githost: standard-3 at least, standard-4 for
anyone running builds or serves.** Still to confirm on githost.ai itself (below).

## Seen on run.githost.ai (2026-12-16, main ad369cb12, agent image src-b6d26c76727b, 2.53 GB)

rb-1, started with REST `size: "standard-4"` (agent-run.ts with SIZE), cloning githost from githost.ai:

| | |
|---|---|
| cold start, start → running | **14 s** (07:10:55 → 07:11:09) |
| machine | 4 vCPU, 12.6 GiB (cgroup max 12 GiB), so the size took |
| disk | one filesystem, /dev/vdb 19074M, **1502M used at start**: the image (2.53 GB) doesn't count against it, and runner-kit's standard-1 shows the same 1.5G of 7.5G |
| toolchain | cargo 1.98.1, wasm32 installed, pnpm 12.29.0, store under ~/.cache: nothing installed |
| git clone https://githost.ai/githost/githost.git | 21 s |
| pnpm install --frozen-lockfile (cold store) | 21 s, node_modules 888 MB |
| cargo check --workspace --tests (cold registry) | 88 s |
| pnpm --filter @githost/lib test | 6 s, 208 + 10 pass |
| disk used by all of it | ~1 GB (1502M → 2485M, target 269 MB) |
| memory.peak | 4.07 GB, page cache included |
| spend | $0.17 |

So the goal's run works with nothing installed. **Size for program agents on githost: standard-4** for builds and the
gate, standard-3 for lighter work. standard-1 fits the disk but has ½ vCPU.

## WebKit in everyone's image? No (2026-12-16)

On run.githost.ai, standard-4, cold start from start to running: main's image (2.53 GB) took 14 s on its first start
after the deploy. runner-kit's WebKit variant (34b993e8c, ~3.3 GB) took 51 s on its first start and 25 s on a
second fresh agent. Disk used at start was 1864M against 1502M. One sample each. runner-cloud read it as option
(b): WebKit stays out of the shared image, and runner-kit chooses how the agents that need it get it.

## A wake's corrupt pack (2026-12-16, githost 8afea1e76)

sd-budget's wake on githost.ai failed with "pack-…: corrupt deflate stream", and a retry restored it. Packs are
written once under random names, so the read was bad, not the object: the body was cut short without an error.
githostd now checks the read's length against Content-Length and reads again, and it re-reads a pack or manifest
that won't decompress up to three times. Where the cut happens (R2, the egress Worker's stream, the container's
outbound) is not known. If short reads keep showing up in logs, look there.

## Not yet seen on githost.ai

- **The check that says product's workers can move** (runner-cloud, from back-budget): githost's
  `scripts/budget-set-served.ts` in a githost.ai container. It runs `serve:system` with a native githostd build (12 min
  cold here), a real Claude Code binary, stand-in model servers on loopback, auth's workerd suite and the Astro
  build. Record its time and peak memory here, at standard-3 and standard-4.

- Cold start with WebKit (~3.3 GB image, runner-kit's 34b993e8c), against the 14 s above: it decides whether
  WebKit goes in everyone's image.
- Whether a wake's reinstall (no store, no registry, no target) is acceptable. It's the price of a small home.
  If it isn't, the next step is a cache that isn't the home (an R2-backed store read on demand), not a bigger home.

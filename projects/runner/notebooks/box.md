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

## Not yet seen on githost.ai

- **The check that says product's workers can move** (runner-cloud, from back-budget): githost's
  `scripts/budget-set-served.ts` in a githost.ai container. It runs `serve:system` with a native githostd build (12 min
  cold here), a real Claude Code binary, stand-in model servers on loopback, auth's workerd suite and the Astro
  build. Record its time and peak memory here, at standard-3 and standard-4.

- The same run in a real container on run.githost.ai (an rb-* agent with `size: "standard-4"`): cold start with
  the larger image, the times above at 4 vCPU, and that the size took.
- Whether a wake's reinstall (no store, no registry, no target) is acceptable. It's the price of a small home.
  If it isn't, the next step is a cache that isn't the home (an R2-backed store read on demand), not a bigger home.

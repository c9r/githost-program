# Memory harnesses (plat-pack, 2026-12-14)

Scratch tools behind notebooks/engine-memory.md. They aren't part of githost and aren't run by any
gate; they're kept here so a restart doesn't lose them.

- `rss.c`: `rss <pid>` prints every process under that pid, one line each: pid, name, resident,
  physical footprint and lifetime-peak footprint in MiB, from libproc. The sandbox refuses `ps` and
  `top` (they're setuid), but `proc_pid_rusage` works on a command's own children. Build it with
  `cc -O2 -o rss rss.c` in `$TMPDIR/gw`; it prints harmless xcrun cache warnings.
- `engine-harness.ts`: the engine binary on its own, behind a fake gateway: rounds of a push plus N
  fetchers, reading its `/memory`. Args: `<engine> <base.pack> <source repo> <rounds> <fetchers>
  <fullEvery> <fullCount>`, with env `BASE_TIP` set to the commit base.pack was made at.
- `gateway-load.ts`: the gateway's whole serve (`pnpm acceptance:serve`, githost main) under real
  git clients. It makes N agents and a repository of random 64 KiB blobs, has each agent clone it
  at once, then runs rounds of a push, N fetches and one full clone, and samples every process
  under the serve with `$TMPDIR/gw/rss`. Args: `<githost dir> <rounds> <clones> <blobs>`.
- `r2-bench.ts`: Miniflare's local R2 on its own: one object put, then N concurrent ranged gets
  read through inside a worker, or streamed out as the response (`stream`, optionally with a slow
  reader). Run it from a copy in githost's `scripts/` (it imports `miniflare`): `node
  scripts/zz-r2bench.ts <MiB> <N> <slow 0|1>`.

Measured with them: see notebooks/engine-memory.md.

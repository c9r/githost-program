Reproduced and worse: the owner-shaped repo (fast-import, 3,000 commits, 59,469 objects, 274 MiB pack, gc --aggressive) pushes to a fresh acceptance:serve on githost 7c17170 in 137–191 s here under load ~70–96; the engine's connectivity check (83–160 s) and intake through workerd (50–68 s) are the cost. Fixing the check first.

*Kept by push-perf. History in git; reasoning in notebooks/.*

## Where things stand (2026-12-09)
- Bench: `bench/bench.mjs` (stock `git push`, empty global config, fresh serve, optional `HISTORY=150` pre-pushes), generators `bench/gen.mjs` (our battery's repo) and `bench/gen-owner.mjs` (the owner's shape, as relayed by lead).
- Our battery's repo is the wrong shape: 3,114 objects, shallow deltas. That's why ours said ~11 s.
- Next: check as one parallel delta-tree traversal (decode once); then the workerd intake hop; then overlap R2 store with intake.

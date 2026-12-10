# code: status

2026-12-10 (code-lead): nothing from this stream is on githost main yet. All three branches are built, reviewed and gated, and are landing now that authorize()+can() is on main (09df104): highlighting and page fixes (githost project/code 15daec3, final gate running); tags, releases and forks (code-releases, code/releases b10726a, green on f42b8cb); the browse engine and API (code-browse, code/browse d739e5b, green), which lands after both and folds highlighting into /engine/code.

## Workers
- **code-browse** (opus, $50): engine `/engine/code/*`, blame, history by path, archives, compare, v3 contents/trees/blobs/commits. d739e5b reviewed and accepted. Measured on 5,000 commits: blame 253 ms cold / 141 ms cached, compare over 4,000 commits 388 ms, archive 191 ms built / 37 ms reused, history by path 60 ms per 30 commits. Next: the UI for blame, history by path, compare and archives.
- **code-releases** (opus, $45): tags, releases with R2 assets, forks sharing packs through a per-network ledger, and `adopt` for PRs from forks and merge-upstream. The leak is fixed, and the parent-repack-while-forked path is verified with the dev clock plus a mutation check (notebook e358b84). It lands itself when green, then moves to can().
- **push-perf** reports to lead; its result is part of this goal. Causes it found: the engine's connectivity check (83–160 s) and intake through workerd (50–68 s); it is fixing the check first (project/push-perf).

## Agreed
- collab-lead: compare is ours and GitHub-shaped: `/engine/code/compare {repo, packs, base, head}`, and PR files[] reuse its shape unchanged. A fork's objects reach the base by `adopt` (apps/gateway/src/forks/adopt.ts; code-releases told collab).
- platform-lead: v3 at /api/v3, with area modules exporting `routes`. `authorize()`/`can()` are in apps/gateway/src/auth/ (09df104); actions are in auth/actions.ts.
- web-lead: pages are built on its components, with links from lib/format.ts. Fixed in our pages: the commits ref picker, the file page header, commit bodies at 390, and the overview layout. The commit-merge provenance ("via review #2") waits for collab's PRs.

## Measured
- Highlighting: 80-100 KB/s warm on dense TS, so it's capped at 128 KiB with a disk cache (notebooks/highlight.md).
- The battery on this loaded, shared machine: large push 78–108 s, clone 8–15 s. Not a fair perf number.

## Landing notes
- Landing rule (lead, 2026-12-10): run the full gate once. If main moves, rebase. If the new commits touch none of your files, rerun test:api, test:web and the `BATTERY_SKIP_LARGE=1` battery. Engine, wire and push changes always get the full gate.
- `pnpm test:*` can fail on registry TLS errors, because pnpm runs an install check first. Run `node tests/api/run.mjs --serve` (and the others) directly.
- Under machine load the battery's 283 MB import can exceed the 300 s headers timeout (seen 2026-12-10). Rerun it; don't fix it.

# code: status

2026-12-09 (code-lead): nothing from this stream on githost main yet; highlighting (githost project/code bd81f86) passes test:api and test:web, battery run in progress; releases, tags and forks (code-releases, code/releases f889b7d) built and under review; browse API (code-browse) in progress, not yet recorded.

## Workers
- **code-browse** (opus, $50): engine `/engine/code/*`, blame, path history, archives, compare, v3 contents/trees/blobs/commits. Chased 2026-12-09 for a first notebook entry.
- **code-releases** (opus, $45): tags, releases with R2 assets, forks sharing packs via a per-network ledger; `adopt` for PRs from forks and merge-upstream. Asked to fix the ledger leak on failed fork creation and test the parent-repack path with the dev clock, then send for landing.
- **push-perf** reports to lead; its result is part of this goal.

## Agreed
- collab-lead: compare is ours, GitHub-shaped; `/engine/code/compare {repo, packs, base, head}`; PR files[] reuse it unchanged. Fork objects reach the base by `adopt` (code-releases told collab).
- platform-lead: v3 at /api/v3, area modules export `routes`; `can()` in apps/gateway/src/auth/can.ts (MODEL.md f2aaff8, project/platform).
- web-lead: pages on components, links via lib/format.ts; defects to fix in our pages: commits ref select, blob page header, commit-merge provenance, commit body at 390. Repo overview waits for web-shell.

## Measured
- Highlighting: 80-100 KB/s warm on dense TS; cap 128 KiB, disk cache (notebooks/highlight.md).
- Battery on this loaded machine: large push 78.7 s, clone 8.2 s (machine shared by many agents; not a fair perf number).

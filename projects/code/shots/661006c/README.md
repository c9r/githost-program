# UI screenshots at githost 661006ca7ee2

Taken 2026-12-10T13:27Z by `scripts/ui-shots.mjs`: seeded with `scripts/seed-demo.mjs`, signed in as the seeded human administrator, full page, light and dark, 1440 and 390 wide. Critique: [CRITIQUE.md](CRITIQUE.md); checklist: [../CHECKLIST.md](../CHECKLIST.md).

| Page | URL | Shots |
|---|---|---|
| Repository overview (atlas) | `/r/atlas` | [light 1440](repo.light.1440.png) · [light 390](repo.light.390.png) · [dark 1440](repo.dark.1440.png) · [dark 390](repo.dark.390.png) |
| Commits on main | `/r/atlas/commits` | [light 1440](commits.light.1440.png) · [light 390](commits.light.390.png) · [dark 1440](commits.dark.1440.png) · [dark 390](commits.dark.390.png) |
| Files at the root | `/r/atlas/tree?ref=main` | [light 1440](tree.light.1440.png) · [light 390](tree.light.390.png) · [dark 1440](tree.dark.1440.png) · [dark 390](tree.dark.390.png) |
| A file | `/r/atlas/blob?ref=main&path=src%2Findex.ts` | [light 1440](blob.light.1440.png) · [light 390](blob.light.390.png) · [dark 1440](blob.dark.1440.png) · [dark 390](blob.dark.390.png) |
| Blame of a file | `/r/atlas/blame?ref=main&path=src%2Findex.ts` | [light 1440](blame.light.1440.png) · [light 390](blame.light.390.png) · [dark 1440](blame.dark.1440.png) · [dark 390](blame.dark.390.png) |
| History of one file | `/r/atlas/commits?ref=main&path=src%2Findex.ts` | [light 1440](history-path.light.1440.png) · [light 390](history-path.light.390.png) · [dark 1440](history-path.dark.1440.png) · [dark 390](history-path.dark.390.png) |
| Compare a branch with main | `/r/atlas/compare?base=main&head=agents%2Fmigration%2Fbilling-regions` | [light 1440](compare.light.1440.png) · [light 390](compare.light.390.png) · [dark 1440](compare.dark.1440.png) · [dark 390](compare.dark.390.png) |
| Compare, nothing chosen yet | `/r/atlas/compare` | [light 1440](compare-empty.light.1440.png) · [light 390](compare-empty.light.390.png) · [dark 1440](compare-empty.dark.1440.png) · [dark 390](compare-empty.dark.390.png) |

## code-lead's read (2026-12-10)
- Blame, history by path and compare work at 1440 and 390, light and dark; long lines scroll inside the code box on phones.
- To fix in code-browse's next round:
  - Blame isn't syntax-highlighted, though the file view is. It should reuse the highlight lines.
  - Blame's title is the small file name (`index.ts`, code style), not a page heading like "Compare" or "History of …".
  - Blame's table has an empty header strip.
- Compare: in the changed-files list, the stats of a long path in the right column wrap under the path (`+7` / `−0`).
- The Code tab (tree + README) isn't in these shots: it's LANDING #22, after the URL move.
- These shots needed a front fix first. The seed's fetches reused sockets the front had closed after Node's 5 s keep-alive, while synchronous `git` calls blocked the seed's event loop, so they got ECONNRESET. The fix is in scripts/front.mjs, keepAliveTimeout 65 s, landing separately.

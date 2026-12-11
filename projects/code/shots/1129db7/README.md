# UI screenshots at githost 1129db7c052a

Taken 2026-12-10T16:47Z by `scripts/ui-shots.mjs`: seeded with `scripts/seed-demo.mjs`, signed in as the seeded human administrator, full page, light and dark, 1440 and 390 wide. Critique: [CRITIQUE.md](CRITIQUE.md); checklist: [../CHECKLIST.md](../CHECKLIST.md).

| Page | URL | Shots |
|---|---|---|
| Repository front page: files and README (atlas) | `/acceptance/atlas` | [light 1440](repo.light.1440.png) · [light 390](repo.light.390.png) · [dark 1440](repo.dark.1440.png) · [dark 390](repo.dark.390.png) |
| Branches | `/acceptance/atlas/branches` | [light 1440](branches.light.1440.png) · [light 390](branches.light.390.png) · [dark 1440](branches.dark.1440.png) · [dark 390](branches.dark.390.png) |
| Files at the root | `/acceptance/atlas/tree?ref=main` | [light 1440](tree.light.1440.png) · [light 390](tree.light.390.png) · [dark 1440](tree.dark.1440.png) · [dark 390](tree.dark.390.png) |
| A file | `/acceptance/atlas/blob?ref=main&path=src%2Findex.ts` | [light 1440](blob.light.1440.png) · [light 390](blob.light.390.png) · [dark 1440](blob.dark.1440.png) · [dark 390](blob.dark.390.png) |
| Blame of a file | `/acceptance/atlas/blame?ref=main&path=src%2Findex.ts` | [light 1440](blame.light.1440.png) · [light 390](blame.light.390.png) · [dark 1440](blame.dark.1440.png) · [dark 390](blame.dark.390.png) |
| History of one file | `/acceptance/atlas/commits?ref=main&path=src%2Findex.ts` | [light 1440](history-path.light.1440.png) · [light 390](history-path.light.390.png) · [dark 1440](history-path.dark.1440.png) · [dark 390](history-path.dark.390.png) |
| Compare a branch with main | `/acceptance/atlas/compare?base=main&head=agents%2Fmigration%2Fbilling-regions` | [light 1440](compare.light.1440.png) · [light 390](compare.light.390.png) · [dark 1440](compare.dark.1440.png) · [dark 390](compare.dark.390.png) |

## code-lead's read (2026-12-10)
- The Code tab opens on Files: a branch picker, the latest commit (pushed by / authored by), the file list and the rendered README. About, Recent activity, Who has access and Waiting on review are in the side column; at 390 they follow the README. The Branches subpage lists tips, protection and files/history/compare.
- Small fixes, sent to code-browse:
  - Branches reads "8branches" (missing space).
  - "Protected" mixes `refs/heads/main` with `release`; use short names.
  - The About clone field truncates the URL at 1440 ("http://127.0.0.1"); widen it, or end-ellipsize so the repo path shows.
  - The underline of "8 branches" starts on a leading space.
  - The Code sub-nav should fade and scroll at 390, like the repo tabs (web-review).

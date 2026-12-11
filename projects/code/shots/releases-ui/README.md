# Releases UI, Tags and blame at 390 (githost code/releases-ui, shots at e7a6aec)

Taken 2026-12-10 by code-browse with `scripts/ui-shots.mjs --shoot --only tags,releases,release,blame`, run through bounded.sh. Seeded with `scripts/seed-demo.mjs`, which now adds three releases on atlas:
- v1.0.0, with notes and two assets;
- v1.1.0-rc.1, a pre-release;
- v1.1.0, a draft.

Signed in as the seeded human administrator; light and dark, 1440 and 390, full page. One change since these shots (fafa99c): a draft's "2 assets (including the source code archives)" now reads "0 assets", because a draft's tag doesn't exist yet.

| Page | URL | Shots |
|---|---|---|
| Releases | `/acceptance/atlas/releases` | [light 1440](releases.light.1440.png) · [light 390](releases.light.390.png) · [dark 1440](releases.dark.1440.png) · [dark 390](releases.dark.390.png) |
| A release | `/acceptance/atlas/releases/tag/v1.0.0` | [light 1440](release.light.1440.png) · [light 390](release.light.390.png) · [dark 1440](release.dark.1440.png) · [dark 390](release.dark.390.png) |
| Tags | `/acceptance/atlas/tags` | [light 1440](tags.light.1440.png) · [light 390](tags.light.390.png) · [dark 1440](tags.dark.1440.png) · [dark 390](tags.dark.390.png) |
| Blame (390: the author's badge only) | `/acceptance/atlas/blame?ref=main&path=src%2Findex.ts` | [light 1440](blame.light.1440.png) · [light 390](blame.light.390.png) · [dark 1440](blame.dark.1440.png) · [dark 390](blame.dark.390.png) |

Page costs, measured by tests/web/budget.mjs (subrequests, with the shell):

| Page | Cost | Calls |
|---|---|---|
| Releases | 5 | One call to the v3 list as html+json. The engine renders the notes inside that call. |
| A release | 6 | The release by tag (html+json), and the tag's commit. |
| Tags | 5 | `GET /api/repos/:repo/tags`. |

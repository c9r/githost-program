# Release notes autolinks (githost code/release-autolink@681852e)

Taken 2026-12-10 by code-browse: `scripts/ui-shots.mjs --shoot --only releases,release` via bounded.sh, seeded by `scripts/seed-demo.mjs`, light and dark at 1440 and 390.
- **The release page:** in the notes of atlas v1.0.0, "#14" links to pull request 14 (/acceptance/atlas/pull/14).
- **The list:** in the release-candidate notes, "#6" links to issue 6.
- **Asset links:** their underline now starts at the name (code-lead's nit from #74).

| Page | Shots |
|---|---|
| A release | [light 1440](release.light.1440.png) · [light 390](release.light.390.png) · [dark 1440](release.dark.1440.png) · [dark 390](release.dark.390.png) |
| Releases | [light 1440](releases.light.1440.png) · [light 390](releases.light.390.png) · [dark 1440](releases.dark.1440.png) · [dark 390](releases.dark.390.png) |

What links:
- `#n`: to the issue or pull request, when it exists in this repository.
- `owner/repo#n`: linked without a lookup.
- Commit ids of 7–40 hex digits: to the commit, when one exists here.
- `@login`: to the account, when it exists.

Code spans and existing links are left alone.

Cost: GitHub's html+json reads make at most 7 subrequests. That is auth (3), the release read (1), one Repo `linkFacts` call (1), Registry (1) and the engine (1), which renders and resolves the commit ids. The web pages are unchanged at releases 5 and release 6.

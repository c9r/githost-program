# Branches, blame and the front page: before (githost 1129db7) and after (code/subnav-scroll 2c9af19)

Taken 2026-12-10 by code-browse with `scripts/ui-shots.mjs --shoot --only repo,branches,blame` (seeded with `scripts/seed-demo.mjs`, signed in as the seeded human administrator, full page, light and dark, 1440 and 390). The "before" shots are the 1129db7 set ([../1129db7](../1129db7/README.md)). These "after" shots were taken from the working tree just before commit 2c9af19. The one difference since: on the default branch's row, the behind | ahead cell now reads "—" (with a screen-reader text) where it read "default".

| Page | Before (1129db7) | After |
|---|---|---|
| Branches | [light 1440](../1129db7/branches.light.1440.png) · [light 390](../1129db7/branches.light.390.png) · [dark 1440](../1129db7/branches.dark.1440.png) · [dark 390](../1129db7/branches.dark.390.png) | [light 1440](branches.light.1440.png) · [light 390](branches.light.390.png) · [dark 1440](branches.dark.1440.png) · [dark 390](branches.dark.390.png) |
| Blame | [light 1440](../1129db7/blame.light.1440.png) · [light 390](../1129db7/blame.light.390.png) · [dark 1440](../1129db7/blame.dark.1440.png) · [dark 390](../1129db7/blame.dark.390.png) | [light 1440](blame.light.1440.png) · [light 390](blame.light.390.png) · [dark 1440](blame.dark.1440.png) · [dark 390](blame.dark.390.png) |
| Front page | [light 1440](../1129db7/repo.light.1440.png) · [light 390](../1129db7/repo.light.390.png) · [dark 1440](../1129db7/repo.dark.1440.png) · [dark 390](../1129db7/repo.dark.390.png) | [light 1440](repo.light.1440.png) · [light 390](repo.light.390.png) · [dark 1440](repo.dark.1440.png) · [dark 390](repo.dark.390.png) |

## What changed (code-lead's items)
- **Branches.** Each branch shows:
  - its last commit: the tip, its author (Who, linked when the email names an account) and its age;
  - behind | ahead against the default branch;
  - the open pull request from it, as a state label linked to `#n`;
  - its protection: "merge by review only" and "direct push" now use the same Label.

  The list is paged at 30 per page (Newer and Older links). The page makes one API call, `GET /api/repos/:repo/branches`, which costs a fixed 7 subrequests at most: auth 3, Repo state 1, one engine call that covers every branch's ahead/behind and tip, one Repo pulls query, and one Registry lookup.
- **Blame.** Each hunk shows its author (Who) between the commit id and the subject. The commit column is wider (22rem) to make room.
- **Front page.**
  - "8 branches" has its space back, and its underline starts at the words.
  - Protected shows short names (`main release`).
  - About's clone URL sits on its own row, scrolled to its end, so the repository path shows.
- **Code sub-nav at 390.** It fades on the side with more and scrolls the current segment into view (shots in the earlier SubNav commit 7a10566).

## Reshoot at 7b57c8e (code-lead's three fixes, 2026-12-10)
The branches shots above are now from 7b57c8e. The blame and front-page shots are unchanged.
- **Long authors.** A long author name ends in an ellipsis, and the age stays visible. The full name is in the title.
- **Wording.** Cells read "1 behind · 1 ahead" under the header "Against main", and "no PR" where there is none. The phone cards name each cell (data-label).
- **Authors.** No row links its author, so main's builder-7 no longer stands out.

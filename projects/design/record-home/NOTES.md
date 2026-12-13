# Record home, increment 1 (pr-type, 2026-12-12)

githost `proposal/design-director/record` @ 4b46be51, from main 7f133b2e with plat-record's
`proposal/plat-record/summary` merged in, so this lands after it.

## What it is
- A **Record** tab comes first in the repository tabs. It shows only for a repository with `.githost/`, using `RepoDetail.record` from plat-record. A plain repository has no tab, and `/record` sends you to its code home.
- The page is `pages/[owner]/[repo]/record.astro`, reading `GET /api/repos/:repo/record` once plus one readme render of the status. The web app has no Markdown renderer, so the engine renders it. The types in `lib/record.ts` follow docs/API.md "The record summary" exactly.
- **Where it stands:** the `status:` file, showing who wrote it and when. A long status shows to a reading height (30rem, 24rem on phones), then "Read the whole status". A top-level Plan line shows when the summary carries `plan`.
- **Projects:** each row has the name, its authors, then the status line. The branch's line comes first, and bylines are dropped. A Plan line follows when present. Then come the branch, ahead of main (1000+ when capped), the last subject, and when. Rows run up to 8, then "and n more".
- **Recent notes:** up to 6, each with its heading, path, who and when.
- **For you:** 5 rows as plain words, each linking to the line (`#L`), with the rest behind a disclosure.
- **Who's doing what:** each author's newest activity and its branch.
- **Unset places:** a key missing from config shows the config line that would turn its section on, so nothing is guessed. A `config_error` shows as an attention flash. `pending` shows "Putting the record together".
- Copy follows brand home-copy (bff42a77). Who is always the commit author.

## Measured
- axe (wcag2a/aa, 21aa, 22aa) is clean at 1440 and 390, light and dark.
- Serving uses one record read, so it stays within the gateway's subrequest budget. The early stub, which made about 25 calls, was refused by the local budget enforcer. That's why it was dropped, as design-director had ruled.

## Fixture
`work/mirror.sh` builds a 1 MB stand-in for the program repo:
- the last 25 non-merge commits on main, replayed with their own diffs and real authors;
- each project branch's last 3 commits;
- the real `.githost/config`;
- no images or archive/.

`work/record.sh` builds, serves, pushes it as acceptance/program, and shoots with `work/record.mjs`.

## Open
- On a phone, For you comes after Recent notes, because the aside follows the main column. If the owner reads it on a phone, For you probably belongs first there. That needs the layout reordered, not only CSS.
- plat-record's follow-up adds: bylines skipped, status_line capped at 200 characters, and `plan`.
- Pages other than Record show the tab only once `RepoDetail.record` is served (it is, on plat-record's branch).

## Round 2 (pr-type, 2026-12-12): after lead, brand-lead and design-director
Shot from the real program repository, pushed whole into a local serve in 59 s, using plat-record's land-1. Frames are in `frames-real/`.
- **Latest changes:** activity by project, then author. Each author's merges fold into one row ("merged a, b, c"). 10 rows show, the rest behind a disclosure.
- **For you:** the lines under "For the owner" headings, shown to admins only (plat-record). In one column (phones, narrow windows) it comes first when it has rows. When empty it's brand's single line after Where it stands. Excerpts clamp to 2 lines, with "project · file · time" below and the path in the title.
- **Files:** the code tab is named Files in a record repository.
- **Tagline:** "GitHost: the source of truth for fleets of agents." (footer, sign-in), per brand-lead.
- **Path-scoped:** RecordHome is a component taking a project path, so project directories reuse it.
- **Gate seed:** `orbit`, a record repository with documents written for it (status with For the owner, PLAN.md with front matter, two projects, a long notebook with a table). It adds UI baselines `record` and `notebook`.
- **Dot-directories:** skipped by the summary (plat-record's land-1).
- **Results:** axe is clean at 1440 and 390 in both themes. The page makes one record read plus one status render.
- **Lands** right after plat-record's land-1.

# lists-paging: lists past their first page (platform's limits-ui-first-page-only)

*lists-paging, design project. Started 2026-12-14.*

## Where it stands

- Batch 1 **landed on githost main at 661d14e6d** (2026-12-14, lists-paging), after design-head
  saw `frames-1/`: the pieces in the design system (Pagination by number, MoreRow, MenuFilter,
  Count / Counter with a Tally, `lib/paging.ts`), docs/contributing/ui.md "Long lists", and the
  rows marked landed below. Gate: every suite passed on the branch; api/2's engine-size failed
  once under machine load and passed alone (not touched here).
- Gate lessons: `/-/ui`'s Specimen rewrites attribute values in a specimen's HTML, scripts
  included, so a component script must not build attribute selectors as strings (its CSP hash
  breaks); find by dataset. Two forms with the same role/label in light and dark panes trip axe's
  landmark-unique: MenuFilter's form carries no landmark. A visually hidden word inside a button
  trips the baseline rule: hide it with display:none and keep an sr-only twin.
- Next: the merged timeline (proposal for collab-conversations), then checks, Actions, activity,
  tallies, the remaining menus and the minor rows.

## Decisions, and why

- **Counts come from the API, not the page.** The gateway sends `x-total-count` (githost's, as
  issues/http.ts already did for collab lists) where it counts in the same read: org members (up
  to 1000, which it reads anyway), org teams (`teamsPage`: rows and COUNT in one DO call), a
  repo's direct collaborators (`collaboratorPageCounted`). No subrequest added anywhere.
  Where no total is cheap, a `Tally` lower bound: "100+".
- **Access reads `affiliation=direct`**, not `all` filtered in the page: the same rows for that
  page, and pageable with a count. Direct grants page by number past 400 (5000), since they come
  from the Repo DO alone.
- **Inside-page lists read at most three pages** (`moreWindow`): page 1, the slice asked for, and
  the last page. Load more's URL renders that slice in place, so the no-JS link and the JS fetch
  are the same request. The pull Commits ceiling went 6 → 7.
- **Menus filter on the server** with an added `q` (labels by name, milestones by title,
  assignees by login; LIKE, escaped) passed through the `…/lists` bundle as `labels_q` etc.: the
  bundle's parts stay fixed. Shown only once a menu passes its first page or a filter is set.
- **The pager's window is the ends and one either side** (not GitHub's two): it fits 390 on one
  line with chevron-only Previous / Next.
- **Tab counters cap at 999+**, not 99+, so a tab agrees with the list's head ("131").

## Rows (the issue's), as they land

| Row | Kind | State |
|---|---|---|
| Comments and events on an issue / pull | inside | landed 08b58a980: merged /timeline, window of 50 + Load more 100 + 50 (frames-2) |
| Reviews, inline review comments | inside | reviews: in the timeline (landed 08b58a980); inline comments: the Files tab pages them 100 at a time (comments_page), landed 2bc3bdf21 |
| A pull's commits tab | inside | landed 661d14e6d |
| Labels, milestones, assignees menus (sidebar) | menu | landed 661d14e6d |
| Labels, milestones, assignees on issues list filters and new issue | menu | landed 2bc3bdf21: the list's menus search the server (MenuFilter); new issue takes typed names past 100, first 100 suggested |
| Check runs and statuses on commit / merge box | inside + tally | landed 55a73c931: host orders by state (sort=state), Load more on the commit, the merge box folds the passing, roll-up from the host (frames-3, signed) |
| Workflows, jobs, Actions runs past 40 pages | subject / inside | landed 55a73c931: runs numbered to 10,000 with a filter hint, workflows and jobs paged |
| Org members (and owners matched), teams, team members | subject | landed 661d14e6d |
| An org's repositories | subject | landed 661d14e6d (bounded count: the Tenant DO's filtered list isn't counted cheaply) |
| Collaborators ("N with direct access"), teams on access | subject + tally | landed 661d14e6d |
| Agents | subject | landed 661d14e6d (counted in the Account DO, an agent's own list too) |
| Watches | subject | landed 661d14e6d (pages; bounded count, the API has no total) |
| Activity, agent activity, live feed trim | subject | landed 2bc3bdf21: events take before=<id> with last; Older / Newest pages on Activity and an agent's tab. The live list still trims at 200; what it drops is on the Older pages |
| Home tallies (500 events), notification filters (100 threads) | tally | landed 55a73c931: n+ when cut, titled |
| Minor: notices 20, branch and check-name suggestions, hand-to, Recent notes 6, invitations | menu / minor | landed 2bc3bdf21: notices 20+; suggestions are datalists on typed fields already (accounted); hand-to typed past 100; Recent notes says 6 of N with History; invitations 100 and says so |

## The timeline (landed on githost main at 08b58a980)

Decided with collab-conversations (who agreed to the merged list; they weren't running when it was
ready, so design-head was copied and it lands on the gate): GET …/issues/:n/timeline is GitHub's
merged timeline, ordered and counted in SQL (one UNION of comments, events and reviews; ties by
kind then id). It leaves out what the pages always hid (opened, a comment's created, a review's
submitted, an empty COMMENTED review), so its count is what the page shows. The page bundle reads
a window in one Repo DO call: first 50, last 50, and `?timeline_from=k` 100 from k.
Known approximations: line comments outside any review (loose threads) aren't timeline entries;
each is placed in the shown run its time falls in, and one in the hidden middle shows once that
slice is loaded. The issue's linked pull requests (sidebar) are derived from the cross-reference
events the window holds. Inline review comments under reviews still come from the pull bundle's
first 100: a row of their own, next.

Landing notes (2026-12-14): main's lib/entries.ts (pr-type: one Entry, two loaders) arrived while
this was in review; the pages draw each run of the window (head, slice, tail) with those loaders,
so their filters stay in one place (lib/timeline.ts windowRuns). The Load more landing draws no
ring on focus the page moved, and marks the first new entry with an accent edge easing back
(design-head's call). Gate on the branch: everything that failed also failed on main
(the merge box's "failing required check" web test, verified on main 3b861d786) or was load
(30 s timeouts in ui, a 30 min ui.test run that passes alone).

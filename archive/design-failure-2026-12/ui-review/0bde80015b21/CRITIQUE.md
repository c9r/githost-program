# Critique: githost 0bde800

*web-review, 2026-12-09.* From the shots in this folder (seeded demo data; the set also covers
3a84e3d, which landed just before without its own set). Every page seen at least once, in both
themes and both widths across the set: full-size for needs-you, repos, repo, activity,
agent-busy and the reviews; contact sheets for the rest. Against [../CHECKLIST.md](../CHECKLIST.md).
Compare [../d2dc89092cdf](../d2dc89092cdf/CRITIQUE.md).

## Works

- **Runs collapse** (3a84e3d, the top item last time). activity, agent-busy: "builder-7 updated
  `agents/builder-7/init` 13 times in ledger", with the 13 updates behind a disclosure. The
  agent feed now reads as work, not as noise.
- **Long names no longer wrap a row into four lines**. Feeds, needs-you, reviews and agents
  truncate names with an ellipsis, and the full name is in `title`.
- **Needs you** still answers in five seconds: merge, verdict, conflicts, lately. The one
  primary action ends each row. The failure flash (needs-you-flash) is a focused `alert`
  above the lists, and it names the review.
- **Review header and Decide**: state, mergeability and "waiting on builder-7 to answer
  reviewer-sam" sit under the title. At 390, Decide comes before the conversation and the
  diff (review-open.light.390). The success flash takes focus with a visible ring
  (review-done.dark.390).
- **Revoke** says exactly what it does before you do it (agent-confirm-revoke). Revoked and
  quiet agents are designed states, not leftovers.
- **Dark theme** is designed: surfaces step up, and badges keep their words and meanings.
  Diff +/− signs mean colour is never the only cue.

## Fix next (in order of harm)

1. **Pages wider than the phone.** repos.*.390 is **554 px** wide. It was 390 at d2dc890, so
   3a84e3d regressed it. repo.*.390 is 400 px (existing). Likely cause: `.ref` is now
   `inline-block; white-space: nowrap; max-width: 100%` inside an auto-width table cell, and a
   percentage max-width doesn't cap a cell's min-content contribution. The full
   `agents/builder-7/currency-rounding-…` therefore widens the card even though it draws
   truncated. Fix: in `.cards` cells, give `.ref` and `.who > a` a definite cap (`max-width:
   calc(100vw - 4rem)` or `min-width: 0` on a block/flex parent), and add a test that
   `document.documentElement.scrollWidth <= 390` on every page. The repo tabs at 390 also
   clip "Reviews 3" to "Review…" with no affordance, on every repo page (repo, commits, log,
   tree, blob). Let the tabs scroll with a fade edge, or shorten them to fit. → web-shell
   (styles, RepoTabs).
2. **Truncation hides the column that differs.** At 1440, "Who changed what" (repo-scoped.light.1440)
   shows `agents/build…` on all 14 rows, so `init` and `currency-rounding…` look identical.
   WHO reads `migration-p…` (repo.dark.1440), while CHANGE keeps ~80 px of slack and spends
   ten characters on `00000000`. 0bde800's intent ("WHO and REF share the width CHANGE
   leaves") isn't met at 1440: the clip cells get ~110 px each. The same inversion shows in
   review commit tables (review-approved.light.1440): MESSAGE is cut to "Route e…" so that
   AUTHORED BY and PUSHED BY can print the full 38-character agent name twice. Fix:
   (a) refs keep their tail, not their head. Middle-truncate (`agents/…/init`) or show the
   last path segment in full. (b) For a create, CHANGE reads "created at d9154717" (no zeros).
   (c) In commit tables, MESSAGE gets the remaining width. When authored-by equals pushed-by,
   show one identity with a "verified" tick instead of two columns.
   → web-shell (LogTable, CommitTable, global.css).
3. **Clipped content in repo overview at 1440** (repo-scoped.light.1440). The Branches table
   overflows its column under the About panel: "PROTECTIO", "direct pusl", and history/files
   are invisible. A long default-branch name drives it. Truncate the branch cell (as in item 2)
   so the table never exceeds its column. → code-lead (`pages/r/[repo]/index.astro`), or
   web-shell if it moves the table to a component.
4. **The commits page lies about which branch it shows** (commits.light.390). The heading says
   "History of the default branch", but the select shows `agents/builder-7/reverse`: the
   select doesn't mark the current ref `selected`. → code-lead (`pages/r/[repo]/commits.astro`).
5. **Mergeability disagrees between pages.** A repository's reviews (repo-reviews.dark.1440)
   show MERGE "unknown" on every open review. /reviews shows clean, conflicts and fast-forward
   for the same reviews. Compute it the same way, or show nothing rather than an amber
   "unknown". → collab-lead (`pages/r/[repo]/reviews/index.astro`).
6. **Status colours mean two things.** In "Who changed what" the HOW badge `review` is amber,
   while feeds show `by review` in purple. Amber is "pending" and purple is "merged" in the
   checklist, and provenance is neither. Branch protection "merge by review only" is amber too.
   Give provenance (push / review / merge) and protection a neutral badge with its word, and
   keep status colours for states. → web-shell (Badge).
7. **My own page says I can see nothing** (me.*). For rhea, the administrator, Access reads
   "No repositories you can see." She sees all three. Either list them or say "Administrator:
   every repository". → platform-lead (`pages/agents/[name].astro`).
8. **Feed rows on an identity's own page** (agent-long.dark.1440, agent-busy). Every row repeats
   the agent's name, truncated with a gap before the verb ("migration-planner-for-legacy-b…
   opened review"). needs-you "Lately" has the same gap. On an identity's page, drop the name
   and lead with the verb. Elsewhere, let the verb follow the name with no reserved width.
   → web-shell (EventItem).
9. **File page has no real title** (blob.light.1440, blob-binary.dark.1440). The h1 is a 13 px
   monospace `index.ts`, smaller than the breadcrumb's visual weight and unlike every other
   page's header. Use the page-title style with the path in mono inside it. → code-lead
   (`pages/r/[repo]/blob.astro`).
10. **Copy and small states:**
    - review-merged: "docs-writer `agent`'s change is in main". The badge sits between the name
      and "'s". Write "Merged into main by rhea as 2e5b4b41". The section link says "0 commits"
      while the section says its commits are in main. → collab-lead.
    - reviews-all: merged rows show MERGE "done" in plain text. Rejected rows show a green
      "clean" beside red "rejected". Mute or drop mergeability on closed reviews. → collab-lead
      (or web-shell, if ReviewTable decides).
    - commit-merge: the commit a review landed doesn't say so. Add "Landed in main via review #2,
      merged by rhea". → code-lead.
    - commit.dark.390: the body's hard 72-column wraps re-wrap raggedly ("This moves the / lookup
      behind…"). Keep `pre` and scroll inside the frame, or reflow paragraphs. → code-lead.
    - agent-quiet: "Nothing recorded yet. Over the latest 0 events." Drop the second line when
      empty. → platform-lead.
    - repo-empty.light.390: the clone command is cut off with no copy button. The breadcrumb
      wraps to "/ quarterly-…" at a line start. → code-lead; copy button → web-shell.
    - tree-deep.light.390: size "298 B" wraps onto two lines (`white-space: nowrap` on .num).
      → web-shell.

## A11y beyond axe

- Focus: flashes take focus with a visible 2 px ring in both themes. Sign-in's focused input
  ring is clear. Not verifiable from static shots: rings on filled buttons. The next set
  should shoot a focused Merge and Approve.
- Targets: "history · files" links in Branches are ~16 px tall with only a "·" between them.
  That is under 24 px with no spacing exemption. Make them one "Browse" link, or pad them to
  24 px. → code-lead.
- Colour-only state: none found. Every badge carries a word, and diffs carry +/−.
- Reading order at 390: the repo overview puts About (the clone URL) after a 10-row log, at the
  bottom of a 2500 px page. On phones, move About above "Who changed what". → code-lead.

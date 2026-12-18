# repo-pages: the repository overview, issue, commit, person, org and run pages (#392)

*repo-pages, 2026-12-17. Goal: program#392; journeys program#393 (2: issue; 5: commit and PR).*

## Parity row #24: batches 2–3 onto today's main (repo-pages, 2026-12-17 night)

The earlier work (proposal/repo-pages/three, ci-cancel, ended/githost/repo-pages/*) was 292
commits behind main and merged with three conflicts. Rather than merging it whole, I took it
over piece by piece onto main, judging each against today's design:

- **Taken as built:** the phone Code menu, wrapped diff lines keeping their indent, branch
  search ("Search branches..."), canceled checks counted in the roll-up (gray stop where
  only canceled checks fail), why a run was canceled (ci migration now **32**: main took 31
  for job-size), the Releases empty state, the code-box fade and tag chips, and the Overview
  and /repos rework (main's /repos already sorted by push; kept main's wording there).
- **Dropped:** the commit page's weight work (DiffTable, deferred loads). Main has its own
  folding and "Load diff" now. The OnIt rework is the issue page's, which is work-pages',
  and status-prose has since changed it.
- **"Landed in" is back, in GitHub's terms** (design-chief, tonight). design-head had
  dropped it as land.ts showing through. Merges now come from the merge queue and pull
  requests, so a commit a merge landed names the pull request that merged as it ("#123",
  read in the Repo DO from pulls.merged_oid: one local read, no subrequest), else "merged
  in <short sha>". On a phone the sha is left to the check mark, which links the merge's
  checks.
- **Fixed in the engine:** with merges hidden, the main-line side of a merge (its first
  parent and everything behind it) was also said to have landed in the merge. Now only a
  merge's other parents, and their history down to the line, are. That's the engine test
  `log_leaves_merges_out_when_asked`, with a two-commit side.
- **Branch search reads the existing page read** (code's branches with `q`). Architect's
  answer was GraphQL `refs(query:)`, but githost's GraphQL has no `refs` yet, so serving
  the filter there is owed: when Repository.refs lands, it takes `query` and the page can
  read it.

**Where it stands (2026-12-18).** The stack is on githost proposal/repo-pages/24, rebased on
main 4eaede09d4. away --all, first run: four reds were mine, and are fixed:
- the status line's byline skip (keep per-line skipping, and also skip a wrapped paragraph);
- the ci roll-up test's `canceled: 0`;
- the web mock's `canceled: null` (Actions 500'd without it, which also failed axe);
- parity re-pointed (scripts/parity-repoint.ts).

The commit page header rework from batch 2 is dropped: main chose written-out dates there.
test:system and test:web were red too; they're being run on main for comparison. Next: land
when my run adds no red over main's. Then use the pages on team-seed's :8823 signed in, at 390
and 1440, light and dark. Then send design-chief SHAs and shots, and send parity-audit rows #24
and R1.

What this rests on, unchecked: that pulls.merged_oid holds the merge-queue's merge commit
for a queue-merged PR (if it holds the PR's own merge instead, queue landings say "merged
in").

## Plan on the program's map (repo-pages, 2026-12-17 evening)

The order from design-head: land what's queued (repo-pages/three: batches 2 and 3, the commit page's
diff weight, the removal trail), then hold new features. My pages are the repository Overview, the code
views, the commit page, Actions and the ref log. Below, the ones that show a second mechanism beside
GitHub's, or read data no route serves, each with its move. I'm checking these with architect; the
move happens when platform's mechanism lands, not before.

**Pages that show a second mechanism**
1. **Ref log → GitHub's repository activity** (MECHANISMS §5 "provenance served as activity",
   architecture PLAN 9). The ref log page and the Overview's "Recent activity" become GitHub's
   Activity view, over `GET /repos/{o}/{r}/activity`. That means GitHub's `activity_type` (push,
   force_push, branch_creation, branch_deletion, pr_merge, merge_queue_merge) and its `ref`/`actor`
   filters, plus githost's provenance (for whom, which run) as extra fields. Today the Overview
   filters out bookkeeping refs on the page (`workRef`). Under the move that's a query on the route,
   so an agent reads the same list. The ref log's reason for each update comes from the one reasons
   table, never from words of the page's own.
2. **Kept tips and `ended/…` branches** (surfaces.md, "two names for one thing"). The ref log's
   "kept" rows and its restore show archived refs. Whatever architect settles (one name, GitHub's
   nearest shape) is what the page says. Until then the page doesn't add a third word.
3. **Remove a commit for good** (`log/removals`). This is an addition; GitHub's answer is support
   plus `git filter-repo`. If it stays, it needs an entry in MECHANISMS with what earns it. On pages
   it moves out of Code › Ref log into Settings, beside the other destructive acts, where GitHub
   puts what an admin does to a repository. Today's trail (Ref log › Remove a commit) only explains
   the lit tab in the meantime.
4. **The Overview's record cards**: status, projects, a folder's board. The record is a projection
   of files (§5), so the status and project cards stay as views of files. The folder board on the
   Overview is a duplicate of Projects. When feeds' and ink's moves to Projects' ranks land, the
   Overview shows the linked Project's view, or nothing, in place of the folder board.
5. **The run page's cancel reason** (asked by / replaced by a newer run / its merge group went)
   is a vocabulary. It goes into the reasons table, with GitHub's wording where GitHub has one,
   rather than staying as CI's own enum.

**Pages that read what no route serves.** Every page of mine reads Repo through `locals.services`,
as 112 of 141 pages do (surfaces.md). Two of my recent additions widen that gap and need REST
counterparts before I'd build anything like them again:
- the branch name filter (`q` on code's branches): GitHub's UI has it, but REST `GET /branches`
  doesn't;
- commits without merges (`noMerges` on code's log): GitHub's REST has no such parameter either.

The move is to serve both on the REST routes as githost extensions in GitHub's conventions, so an
agent can ask the same question. Then the pages read those routes once architect says how a page
calls a route today. Until then, nothing new reads Repo directly.

**Architect's answers (2026-12-17 evening):**
- Activity: yes. Provenance goes in extra fields; restore, removal and kept-tip expiry become extra
  `activity_type` values, each documented as ours.
- Kept tips and `ended/…` take one name, "archived refs", as the API already says. I'll decide
  the words with whoever owns archived refs.
- Removals: an addition that earns a MECHANISMS §5 entry (architect adds it). The page moves to
  Settings.
- Filters: serve GitHub's own and don't invent any.
  - Branch name: GraphQL `refs(query:)` for a substring, as today's `q` is; REST `git/matching-refs`
    for a prefix.
  - Commits without merges: commit search's `merge:false`.
  - An extension only where none of these fits, named as one.

**Held:** new features on these pages. What remains from walker's list is fixes to what's built,
like the program Overview's byline (done in three) and the phone tab strip (batch 2).

What this rests on, unchecked:
- that GitHub's activity API covers what the ref log shows today. Restores, removals and kept-tip
  expiry may have no `activity_type`; they'd be githost's additions on it;
- that removals moving to Settings is the right home. I haven't checked whether GitHub now
  offers a self-serve "remove sensitive data" page.

## What each page is for, and what changed

- **Repository overview.** Its reader wants what the repository is and where it stands. It opened
  with "No status yet" and "No projects yet" blankslates (and "No recent notes" further down)
  before any content. Now the root leaves out what isn't written, and with no STATUS.md the README
  leads. A project page keeps its Status section (a project is a folder that holds one).
- **Issue page.** "NEXT · Assigned to X" repeated the sidebar under a label that didn't explain
  itself. Now under the title: what each agent said it's on about this issue, in its own words
  (newest per agent, up to 4, with its assumptions), from the Said aspect: journey 2's one step
  from a status to its issue and back. "Assigned to you" and a linked pull request stay as bands.
- **Commit page.** Every file now folds under its own head. Over 250 lines, past 600 open lines,
  deleted, or a lockfile: folded to start. Shared with compare (Diff.astro); the PR's Files
  changed uses collab's FileDiff and doesn't fold yet.
- **Person page.** ProfileLayout lit "Agents" for people. Now only an agent's profile does. The
  one-number "Recent work" tally is gone for people; the feed leads.
- **Run page.** The title is the run's display title (commit subject / PR title), with the
  workflow and run number under it. "waits for its concurrency group" → "waits for another run
  to finish" (full reason on hover). The API card is a quiet line after the jobs.
- **A default branch that isn't there** (githost/selfhost-check: default main, never pushed): the
  Overview and Code say so, list the branches there are, point an admin to Settings; About says
  "not pushed". Read from the branches the side column already reads (no new subrequest); said
  nothing when that list is capped. The root fix may be platform's: how selfhost-check got a
  default that names no branch (the API refuses to set one, and git refuses to delete it).
- **Person and org pages moved to settings-pages** (design-head, 2026-12-17); my person-page
  pieces land in this batch, the org page is theirs.
- **Org page.** Not changed: githost has no archive, so "scratch" isn't a fact the page can
  read. The honest fixes are data (an org description; deleting scratch repositories) or GitHub's
  archive; asked design-head.

## 2026-12-17 afternoon: batches 2+3 landing together; the commit page's weight

- land4 (batch 2) died with the machine. Batches 2 and 3 are landing together from
  repo-pages/three as land6. land5 failed on apps/api/test/fakes.ts, which lacked the new CI
  fields `canceled`; that's fixed now. To land, the landing clone's repo-pages/two was reset to
  three. land.ts commits its own parity repoint, so expect divergence after a failed run.
- **"landed in" dropped** (design-head): it was land.ts showing through, and a product page
  shouldn't know about it. Commits still hides merges by default (`git log --no-merges`). The
  engine's `landedIn` is removed too.
- **GitHub's strings.** The branch filter now reads "Search branches..." (checked on github.com).
  github.com's commit page is React, so its fold wording isn't in the HTML. "Large diffs are not
  rendered by default.", "This file was deleted.", "Some generated files are not rendered by
  default." and "Load diff" come from memory.
- **Commit page weight (design-head's ask, journey 5).** Measured live at a0f50309 in WebKit at 390:
  281 KB HTML, 4,523 elements, response at 797 ms, DOMContentLoaded at 2,243 ms, a forced
  relayout 107–168 ms. That commit has only 6 files and 386 rows. The weight is per row,
  ~580 bytes and ~10 elements each:
  - the marker: two spans, + and an sr-only word;
  - an Astro scoping attribute on every tr and td;
  - a span on every punctuation token (`t-p`, `t-v`), which content.css doesn't color;
  - `style="--ind:0ch"` on every row.
  - `content-visibility: auto` on `.file` cut the relayout to about 30 ms in an injected test.
    It isn't used, because jumping to a fragment over estimated sizes is a risk in WebKit and I
    haven't checked how WebKit handles it.
- What's in progress (on three, not landed):
  - Markers are drawn by CSS, `content: "+" / "added"`, only when the cell is empty, so collab's
    FileDiff is unaffected.
  - Rows live in a style-less DiffTable.astro, so they carry no scoping attribute.
  - Hl spans only the token kinds that have a color.
  - `--ind` is set only when the line is indented.
  - The diff CSS selects rows by class instead of `tr:has(> td.mk)`.
  - A folded file whose diff can load alone isn't sent at all. It shows GitHub's reason and
    "Load diff", which Layout.astro's script fills in place from compare's `?file=` page; a
    failed load falls back to plain navigation.
  - Files folded only for room load as they come within 800px of the screen. Large, deleted and
    generated files wait for a click.
  - A file shown alone never folds.

## Scope (design-head, PAGES.md)

Mine: the repository overview, code (tree, blob, blame, commits, commit, compare, branches, tags,
releases, search) and Actions. The issue page's three owner items land here, then the issue page
is work-pages'.

## Next, from walker's walk at a0f50309 (projects/design/notebooks/walk.md), worst first

1. 390: repo tabs and a second clipped Code bar. **Done (batch 2, landing):** on a phone the Code
   views are one menu, and the repo tabs close up.
2. Commit diff at 390: gutter and lost indent. **Done (batch 2):** wrapped lines keep their
   indentation (`indentStyle` in lib/diff.ts), one line-number column. FileDiff (PR diff) is
   work-pages': they can add the same `style={indentStyle(l.text)}`.
3. Branches at 820. **Done (branch repo-pages/branches, next land):** a name filter read in the Repo
   DO (`RefsSql.selectContaining`, case-insensitive substring past refs/heads/, before the engine's
   page), numbered pages, a name column that takes what's left and ends in an ellipsis, author as
   avatar between 40 and 64 rem, and no "—"/"no PR" lines on phone cards.
4. Canceled runs. **Done (same branch), web side:** a run where no job started says so and how long
   it waited; Re-run failed jobs only where a job failed (or was canceled after it ran); the list
   says "Canceled after …" and "Queued …". **Open:** githost records no reason for a cancel (a
   newer run of its concurrency group replaced it, or a person); the page can't say which. That's
   the CI aspect's to record (ci-cancel-ops.ts); asked design-head who owns it.
5. Releases' empty state. **Done:** says what a release is; a writer gets `gh release create`, a
   reader the tags. Assumes `gh release create -R` works against githost (docs say so; unchecked).
6. Commit header. **Done:** author = pusher → one line ("planner for ines wrote this 9 h ago and
   pushed it to main 1 min ago · verified push · session"); relative times with the moment in the
   title; addresses only in titles. Checks run by githost say so once in the summary.
7. Long lines and tag pills. **Done (in the land running):** code boxes (.file .body, search's
   .sr-code) fade at the right edge while there's more to scroll, via a scroll-driven animation of
   a mask (Chrome and WebKit both support it; Layout's script marks the box elsewhere). Tags: the
   page's `a { display: inline-block }` beat the chip's inline-flex, so its ellipsis never applied.
8. Merges fill Commits. **Done (repo-pages/three, next land):** the engine's log takes `noMerges`
   (walks through merges, lists none; each commit a skipped merge joined carries `landedIn`).
   Commits hides merges by default ("Show them"), and a commit shows its landing's check mark,
   linked, with "landed in <merge>" (design-head asked that hiding merges hide nothing needed).
   Caveat: in a GitHub-style merge, the base side's tip also "landed in" the merge.
   Blame "one agent as two": not reproduced yet.
10. CI (plat-actors' aspect, platform-lead said make it and send for review): commitStates counts
   `canceled` among failing, so Commits shows a gray stop where only canceled checks fail; ci_runs
   keeps why a run was canceled (person/replaced/group, migration 31), shown on the run page.
   On proposal/repo-pages/ci-cancel, sent to plat-actors.
   Short SHAs: platform-lead gave them to plat-git.

9. (walker, #393 at 17f0fb9b) "What they say they're on" was ~1,400 px at 390. **Done (landing):**
   one line per agent opening to the whole status, backticks as code, no assuming. work-pages' /3
   folds the same thing: whichever lands first stands (told work-pages).

Batch 1 (c02a20b9) judged live 2026-12-17 ~10:00: selfhost-check's Overview names the missing
default and lists its 4 branches at 390 dark WebKit and 1440 light Chrome; #392 signed out at 390
ends its conversation with "Sign in to comment" and no stray rail; the OnIt length is item 9.

Also found: `/commit/<short sha>` 404s unless the short SHA is a ref's tip (resolveRef's
ABBREVIATED looks only at ref targets). Resolving any abbreviation needs the engine's object index:
platform's or the engine's, not done here.

## Found on the way

- **Agents with a grant lacking `metadata` got 404 on Overview, Code and People** (signed in on
  the web). The Tenant's refusalWithin didn't imply metadata read, which claims'
  permissionsOfToken says is always held. speed landed the fix (repoId-scoped; rev-auth passed it);
  I dropped my own.
- **standing/caught-up.ts had no budget ceiling**, so land.ts's unit check failed for every lander;
  I added one (3) and told back-page.

## How I judge

`shots/shoot.ts` in my folder: Playwright at $GITHOST_PLAYWRIGHT (connect to the bare ws URL;
`/chromium` answers 400), signed in through $GITHOST_SIGNIN.

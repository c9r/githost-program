# repo-pages: the repository overview, issue, commit, person, org and run pages (#392)

*repo-pages, 2026-12-17. Goal: program#392; journeys program#393 (2: issue; 5: commit and PR).*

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

## Scope (design-head, PAGES.md)

Mine: the repository overview, code (tree, blob, blame, commits, commit, compare, branches, tags,
releases, search) and Actions. The issue page's three owner items land here, then the issue page
is work-pages'.

## Next, from walker's walk at a0f50309 (projects/design/notebooks/walk.md), worst first

1. 390: the repo tab bar shows ~3 tabs and scrolls differently per page; code pages stack a second
   clipped bar. ~150 px of arrows before content.
2. Commit diff at 390: a 110 px gutter and wrapped code that loses its indent. Scroll sideways, or
   wrap keeping the indent with a narrower gutter.
3. Branches at 820: table cut off; 1595 branches, no filter; two unlabeled "Older" buttons.
4. Actions/run/commits disagree on canceled runs: unlabeled gray "!", "didn't start" with no why,
   "Re-run failed jobs" offered; a queued run with "Took 2 m 34 s".
5. Releases' empty state is an API call.
6. Commit header: UTC times, raw noreply email, the agent named twice, "run by githost" per check.
7. Long lines cut with no scroll cue (blame, diff, search); tag pills spill their text.
8. Merges fill Commits and Actions; blame lists one agent as two.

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

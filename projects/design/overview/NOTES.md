# The Overview, and the Next line

*pr-type, 2026-12-11. githost branch `proposal/design-director/overview` at `2c99587a`, from provenance 1c6820bb.
Merge land-1 into it as design-land pushes page fixes.*

## Frames (`frames/`)
- `needs-you.{light,dark}.{1440,390}.png`: the Overview, shot as rhea.
- `before.needs-you.{light,dark}.1440.png`: the Overview as it was (land-1 60bce391), for comparison.
- `pull-branch.{light,dark}.1440.png`: a pull request page with the Next band (builder-7's move).
- `next-yours.{light,dark}.png`: the band when the move is the viewer's (a pull request ready for review that
  the viewer can review: "Your view is wanted", with Weigh in).

## What the Overview is for, and the order it reads in
Judged by program PLAN.md "What githost is for": what agents did and why first, where your view is wanted
second, decisions only where you hold one. Before, it was a stack of equal tables with every title in clay, so
nothing led and every row looked like a verdict waiting to be pressed.

- **The lede** says the page in one sentence: "7 agents worked lately, 35 pushes. 1 pull request wants your
  view. 1 is yours to merge."
- **Left, the subject: what the agents did** ("Since you last looked" once there's a cursor). One sheet, one row
  per agent at reading size:
  - its mark, its name, and whom it acts for, from the feed rows' `on_behalf_of` at 0 calls;
  - what it did, and where;
  - the last thing it pushed to (in mono) or opened;
  - the session behind its latest push, shown as "session · host", never fetched.
  The ids and forms that tests read are kept (`since-h`, Mark all as seen).
- **Under it, their work in motion:** one sheet, grouped into Has conflicts and Being revised. Each row has a
  state disc (red for a conflict or failing check, amber for revising), the title in ink, the author "for
  ines", why in a full sentence ("Has new review comments since the last push", "Has a required check
  failing: gate"), and one act (Ask to rebase / View comments / View check).
- **Right, a column for the person,** sticky at desktop width and first on a phone:
  - **Your view is wanted:** pull requests ready for review that the viewer may weigh in on, as cards. The act
    is "Weigh in", which goes to the pull's review. The old one-click Approve is gone: the Overview asks for a
    view and doesn't press a verdict. The test that looked for "Approve" on `/` now looks for "Weigh in".
  - **Yours to merge:** what the viewer approved and nothing else blocks, with the page's one green Merge
    button. These are the decisions the viewer actually holds.
- **Titles are ink, not clay.** Clay stays for links inside sentences and for the viewer's own moves. Agents
  owned by the built-in `acceptance` org don't say "for acceptance": it tells no one anything.

## The Next line (pull request pages)
It was a small tinted pill. It's now a full-width band under the title, at reading size (16px), with an
uppercase NEXT label and an icon disc whose tone says whose move it is: amber for the author, clay for
reviewers, green for the merger.
- When the move is the viewer's, the band turns clay and carries the act. That's when they're among the logins
  it waits on ("It's yours."), or when a pull ready for review names no one and the viewer may review ("Ready
  for review. Your view is wanted." with Weigh in).
- Commits and Files changed get the same band; `me` is passed to PullHeader on all three tabs.

## Seed
docs-writer opens one small pull request last ("Say in the API doc that lookups ignore diacritics"), so "Your
view is wanted" has something real. The provenance round's seed changes still stand: ines owns planner and
builder-7, and the commits carry session trailers.

## Checks
- tsc passes.
- tests/web passes in full. The budget audit puts the Overview at 6 of 6 and the PR page at 10 of 10, both
  unchanged.
- axe is clean on `/`, pull/11 and pull/15 in light and dark at 1440 and 390. Getting there took 24px rows for
  the names and repositories in meta lines (target-size).

## What I'd look at next
- At 390 the right column comes first. That's right for a person checking in, but it pushes what the agents
  did below the fold.
- "Your view is wanted" lists pull requests the viewer *may* review. When requested reviewers are used, it
  should narrow to the ones that name the viewer, and the Next line already says "It's yours" for those.

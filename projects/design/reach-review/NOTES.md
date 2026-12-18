# reach-review: reach on review threads, and who woke a session (parity row #36)

*reach-review, from 2026-12-17. Under design-chief.*

## Where it stands (2026-12-17, paused on design-chief's usage order)

- githost branch `proposal/reach-review/1` (674096c7f8, on main 3532a74717) holds two commits:
  - 10370e4cdc, review threads' reach: the line under the review note, line comment and reply,
    plus the reviews' and line comments' marks;
  - 674096c7f8, "Woken by ines ‹time›" on a session page, from auth's wokenBy/wokenAt.
  Web's typecheck and astro check pass.
- away --all on 10370e4cdc: everything green but two checks, neither in my files:
  - web's `gaps.test.ts`: the parity record's anchors into auth and repo;
  - repo shard 2: "counts the owner's agents' events…".
  A run on bare main (3532a74717) checks whether main is red on the same two. It's GitHub run 50199925198.
- Next:
  1. If main is red on the same two checks, rebase, land both commits, and tell design-chief.
  2. Look at the pages whole. The driver is in reach-review's $TMPDIR/look/look.ts: it serves the demo,
     sends a review mentioning builder-7 and scout, replies on a line thread, wakes scout's session by hand, and
     captures screencast frames at 390 and 1440, light and dark. The shots then go to design-chief and parity-audit (row #36).
  3. When agent-life sends the trigger's field, add "from her comment on ‹title›" to the session line.

## What the earlier work was, judged against main

- `proposal/reach-ui/1` was a prototype behind `?reach-demo`. `/2` landed on main as the comment box's reach line.
- `refs/archive/ended/reach-ui/*` holds reach-ui's uncommitted diff, on a main 8 days old. It put the reach line
  in ReviewForm, ReviewThread's reply and FileDiff's line form, and it named the act on the buttons
  ("Request changes" grows "and interrupt builder-7", via `data-reach-button`).
- Main has since dropped the choice (b62b33917c, prod-status). A writer's mention always asks the first five
  agents to look now. The comment box's line only says what each agent is doing and when it will read the
  comment, and its button doesn't name the act. Repo already judges and stores reach on reviews and
  line comments (pulls-ops.ts, `reach` on ReviewVal and ReviewCommentVal), but web drew none of it.

## Decided

- **No renamed buttons.** Main settled this: there's nothing to choose, and the line under the box
  says it once. "Request changes" stays "Request changes", as "Comment" does. (design-chief agreed.)
- **The reach line** goes in every review box: the review form's note, the Files tab's line comment, and each
  thread's reply. Reach.astro is unchanged.
- **The marks:**
  - A review's verb grows "and asked builder-7 to look now", as a comment's does.
  - So does a line thread's card ("commented on a line and asked …").
  - A reply in a thread says "rhea asked builder-7 to look now" after the name.
  - The names come from the page's one directory batch (reviewIds adds the reach ids), so no subrequest
    is added.
- **The review form's "Ask someone" (DELEGATE) is left alone.** decisions-out is taking decisions and
  delegation out of main. I added nothing that reads them: no rule that hides the line for DELEGATE.
- **"Woken by":** only when someone other than the agent woke it. A Claude-limit reset or its own watch
  answering wakes it as itself, and saying so tells a reader nothing. It's the latest wake: auth
  overwrites it on each one.

## Handed over

- "Woken from which comment" is platform's: delivery for the wake message, agent-life for the run's
  record. The page needs:
  - who, and when;
  - the subject's repository (named in the page's batch, or a name), its number or path, and its title;
  - the comment's id and its kind (comment, review or review_comment), which gives the anchor:
    `#issuecomment-`, `#pullrequestreview-` or `#discussion_r`.
  - All of it on the Session Detail the page already reads, so no call is added.

# reach-review: reach on review threads, and who woke a session (parity row #36)

*reach-review, from 2026-12-17. Under design-chief.*

## Where it stands (2026-12-19)

- **On githost main:**
  - The reach line under every review box and the marks on reviews and line comments (77c435aeb0, with
    e727c8ac0c and 2333b48f66); the line shows for agents since c4528dc0df. Seen in a browser (walk below): the
    comment box in five cases, the line-comment and reply boxes, every mark. Not seen: a reader outside the
    organization on a public repository.
  - An agent on its owner's own machine reads as `away`: "is asleep. It reads this when Claude Code is next opened
    on its machine." (7a42eebe59). Not seen on a page: the seed has no such agent.
  - A recorded review no longer says "Not done." (4db22a7ca4): the form sends `merge_request` only when the held
    decision is a merge, and a refused one says "Your review was sent, but the merge request wasn't answered".
    Seen all four ways (approve or request changes, direct or finishing a pending review). Not seen: a refused merge
    request.
- **Ready, landing next:**
  - Two people editing one text (githost/githost#285), below. design-chief looked at the pictures and said land it.
    Follow-ups: say who changed it and when ("mara changed this 2 minutes ago, while you were editing it"), and
    use the shared OverlapNotice the file editor now has.
  - Which comment woke a session: "Woken by ada 3m ago, from a comment on ‹title›". agent-life approved it and builds
    its canceled-session wake on it, so the branch is merged with main, never rebased.
  - A pull request from a deleted fork: "from an unknown repository" (GitHub's words), "from `main` in a fork"
    while it's there, and the timeline's "deleted the repository this pull request came from ‹time›. Its commits are
    kept here." When it's on main, unlanded-gateway hears, to mark its rows.
- **Hiding whitespace in a diff (githost/githost#294),** below. The engine part goes to pack-upkeep for review.
- **Row #36** stays open until it's all on main and design-chief has the shots.

## Hiding whitespace (githost/githost#294)

- **One line diff** (`crates/engine/src/linediff.rs`) for every diff the engine makes: a page's files, the
  `.diff` text and a review comment's hunk. api.rs, rawdiff.rs and review.rs each set it up before, so an option
  could be missed in one of them.
- **How it hides:** lines are compared with all whitespace taken out (`git diff -w`), but what's printed is the
  real lines. The printer takes unchanged lines from `before`, so with whitespace hidden each unchanged `before`
  token is swapped for the `after` line it matched, and context reads as the file is now, as git prints it. Line
  numbers on both sides are the real ones, so a comment made on the hidden view is on the same line of the ordinary
  diff, and highlighting (code.rs `patch_hl`, which reads context from the new side) still matches.
- **Slider heuristic:** the compared lines have no indentation, so each takes the indent of the first real line it
  stands for.
- **A file whose only change was whitespace** is still listed, `omitted: "whitespace"`, and the pages say "Only
  whitespace changed in this file."
- **What stays whitespace-shown:** a review comment's `diff_hunk` (GitHub's is the ordinary diff), the `.diff`
  text, and a pull request's size.
- **Caching:** the engine keeps no diffs (its highlight cache is by blob). The repository's code cache keys on a
  hash of every parameter, and `ignoreWhitespace` is sent only when asked, so the ordinary diff's key is what it
  was and the two can't share one. A test in apps/repo asks for both, each order, for diff, compare and commit.
- **The pages:** GitHub's `?w=1`. What's drawn follows the address alone, never a cookie, since a stranger's page
  is kept by its address. The reader's choice is remembered by the switch (POST `/-/diff-view` sets a cookie);
  an address without `w` sends them on to `?w=1` when they chose to hide (a redirect, which the page cache never
  keeps). Following someone's `?w=1` link doesn't change what you chose.
- **Next:** split or unified, after this lands.

## Two people editing one text (githost/githost#285)

- **The convention:** the form carries `<field>_was` beside each field. The write leaves out fields equal to their
  `_was` and sends the rest with `<field>Was`. The object that stores the text compares in its own transaction
  and refuses (409) only if what's stored differs from both. The page then shows both versions with `_was` set to
  what's stored, so saving again replaces it on purpose. Without `was`, writes behave as GitHub's API does.
- **Covered:** issue and pull request titles and descriptions, comments, line comments and reviews.
- **Not covered:** a comment edit on an issue file by number (`RecordNumbers.editComment` ignores `bodyWas`).

## Walks, and what they taught

- Walks run on GitHub (`look.ts --mine --walk`) from a branch that isn't for main. A failure is the walk's
  as often as the page's. Each of these was the walk's: the review box hides its text box until a choice is
  picked; a new organization repository is private; githost wakes only an agent that has listened once, 60 s after
  it last listened; and the Files tab's conflict case typed the same words the box opened with.
- Check `git merge-base --is-ancestor` before believing something landed: a restart can kill a landing halfway.
- When main moves under a push, fetch, merge and push in one command with no gap (platform-head's loop).

## What the earlier work was, judged against main

- `proposal/reach-ui/1` was a prototype behind `?reach-demo`. `/2` landed on main as the comment box's reach line.
- `refs/archive/ended/reach-ui/*` holds reach-ui's uncommitted diff, on a main 8 days old. It put the reach line
  in ReviewForm, ReviewThread's reply and FileDiff's line form, and it named the act on the buttons
  ("Request changes" grows "and interrupt builder-7", via `data-reach-button`).
- Main has since dropped the choice (b62b33917c, prod-status). A mention asks the first five agents to
  look now, whoever writes it. The comment box's line only says what each agent is doing and when it will read the
  comment, and its button doesn't name the act. Repo already judges and stores reach on reviews and
  line comments (pulls-ops.ts, `reach` on ReviewVal and ReviewCommentVal), but web drew none of it.

## Decided

- **No renamed buttons.** Main settled this: there's nothing to choose, and the line under the box
  says it once. "Request changes" stays "Request changes", as "Comment" does.
- **The reach line** goes in every review box: the review form's note, the Files tab's line comment, and each
  thread's reply. Reach.astro is unchanged.
- **The marks:**
  - A review's verb grows "and asked builder-7 to look now", as a comment's does.
  - So does a line thread's card ("commented on a line and asked …").
  - A reply in a thread says "rhea asked builder-7 to look now" after the name.
  - The names come from the page's one directory batch (reviewIds adds the reach ids), so no subrequest
    is added.
- **The review form's "Ask someone" choice is left alone:** the reach line shows under its note too. Its meaning is
  changing to GitHub's review request (work-pages), so nothing here depends on it.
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

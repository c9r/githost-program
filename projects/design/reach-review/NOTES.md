# reach-review: reach on review threads, and who woke a session (parity row #36)

*reach-review, from 2026-12-17. Under design-chief.*

## Where it stands (2026-12-19, evening)

- **Row #36 is on githost main.** The reach line and marks (77c435aeb0, e727c8ac0c, 2333b48f66, c4528dc0df,
  7a42eebe59) and the session page's "who woke it, from which comment" (ff8bacdfbc). parity-audit and
  unlanded-pages walked it on the shared server with a played runner (asleep words, a wake from a comment, "asked
  … to look now"); a working agent's words aren't walked anywhere, since nobody can run a turn.
- **Since, on main, from what reviewers found:**
  - A session's woken line agrees with its state (9b5b255e7f, 9aa1ba0152): asleep with a wake asked for since,
    or starting, it's **Waking**, "Being woken by mara, from a comment on …", with no Wake button, no "nothing for
    it to do", and the empty transcript saying Starting; once it has run and slept again, "Last woken by mara 5 h
    ago". The rule is `wokenWhen` (lib/account/woken-from.ts). The facts' dots are each fact's `::after`, so a
    wrapped line never starts with one.
  - The goal's reference reads as GitHub writes one: "#1" here, "harbor/host#1" elsewhere, never "host#1".
  - The reach line reads a name only once the caret has left it (f616576cfb): a line comment's box starts with a
    suggestion and its newline, so every partial name was read and the 8 reads ran out. Its live region leaves
    out what's aria-hidden.
  - A pull request from a deleted fork says "from an unknown repository" (34e58166e7). Main had the rest of it.
  - Hiding whitespace (#294) is live (03bcff6d1f); signed out it's a link, not a form (5d81370957).
  - A wake names what set it off: the newest waiting line, not the oldest still unheard (96138625d9).
  - Split view (#294 part 2) is on main (8d0154e39a); see below.
- **A woken-from report that wasn't a bug (PR 6 on the shared server):** a session that is given a line and
  sleeps without acking it is woken again at once by that line (wake-ops `asleep()` gives back its leases and
  judges with the quiet minute already passed). So "from a line comment" was right, and the later conversation
  comment came within a minute of that wake and started none. Tests showed the inbox names the newer comment when
  nothing given is left unacked.
- **Next:** #285's follow-ups (who changed it and when; the shared OverlapNotice), with the Request a review box's
  heavy border in light mode (design-chief); then work-pages' lost-text fix on line comments and reviews; then a
  walk of a working agent's reach words for parity-audit (needs a session mid-turn). Within-line marks are
  githost/githost#309.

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
- **Known edge (pack-upkeep):** the two diffs can pair lines differently, so rarely a line the hidden view draws
  as changed isn't a change in the ordinary diff. A comment on it is refused in words (422), never a 500.

## Split view (githost/githost#294, part 2)

- `splitRows` (apps/web/src/lib/diff.ts) pairs each run of removed lines with the added lines after it; context
  goes on both sides. FileDiff builds one list of rows (threads, notes, the form) and draws them either way.
- The choice is `?diff=split`, remembered in `githost_diff_split`. `diffView` redirects only to add what the
  address leaves unsaid (`w=1`, `diff=split`) and keeps what it says; adding the remembered `w` to an address
  that said `w=0` was a redirect loop.
- At 390 the table becomes a grid per pair, old over new, with unchanged right halves hidden, so it reads as
  unified.
- `/compare/base...head` (GitHub's form) now passes its query on (`w`, `diff`); it had dropped it.
- tsc doesn't read .astro frontmatter and `astro check` refuses TypeScript 7, so a name declared twice in
  Diff.astro was caught only by the build on GitHub. A walk run catches it before checks would.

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
- The change gate doesn't run tests/web. away.ts now runs the web checks for the pages a change reaches; before
  that, Hide whitespace landed with a stranger's POST form and an unrequested route that only the web suite saw.
- A filtered web run can fail on a setup another check makes (gate-green fixes those as they're named).
- Read a picture for whether the page agrees with itself, not only whether the new line is there: "Woken by mara
  just now" under "Asleep since 5 h ago" passed every check.
- zsh: `${c}:refs/...`, never `$c:refs` (`:r` is a modifier); `"${T}100644"`, never `"$T100644"`.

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

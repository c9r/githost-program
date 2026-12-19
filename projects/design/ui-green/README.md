# ui-green: layout defects, the one-sided border, and the door (2026-12-17)

## Where it stands

Landed on githost main:

- **884a0e5a04.** gate-green's list (62 views and 2 static rules) fixed.
- **b570561f6e.** /agents fixed (68 views, which came in with the last day's agents commits), and no rounded box has a one-sided colored edge any more.

On a serve of b570561f6e's tree, the full ui suite (`--rule all --every-page`, 680 views, Chrome and WebKit) passed.

### The door (parity row #26): on main, and used on a running githost

It ports proposal/door/1–4 to today's pages:

- **An ended session** goes to `/signin?again=1` from any page, says the session ended, and returns there after. Before, it was treated as a stranger's: the front page at `/`, "not found" on a private repository.
- **Sign-in names where it returns** in words ("issue #393 in owner/repo", `lib/place.ts`). Only names githost could have made are said, so a crafted `next` can't put a sentence on the page.
- **`/join` while signed in** says "You already have an account".
- **Mid-deploy** (a 503 with a `claims-*` type, `lib/changeover.ts`): the call waits once, then the page says "githost is updating" and reloads itself. A form sent then is told it wasn't saved, and isn't reloaded away.
- **A refusal** is one component, `Refused.astro`, for `/-/refused` and the error page: "Not yours to see", whom to ask, and the way back to the repository or owner.
- **The error page** says "This page didn't load".
- **A narrow page** names itself beside the menu.

Kept from main: the 429 page, whose clock is in the reader's zone; and `/500` loadable directly, because the ui gate loads it. 

**Left out: "a page draws each creature once"** (6d2bb96371). Refitted to today's pages and tried in Chrome and WebKit, it works: every mark finds its drawing. But gzip already removes the repetition. Issues went from 19.4 to 19.7 KB, /agents 16.6 to 16.8, an issue 21.3 to 20.8. Only a simulated list of 124 marks gained (27.5 to 9.7 KB with gzip, 13.4 to 9.3 with brotli). Against that, marks arrive after the rest of the page, and each script that swaps in markup has to carry the drawings along.

**Used** (GitHub run 50433005967: main of 2026-12-18 with the seeded team, Chrome and WebKit, 390 and 1440, light and dark): signing in from a link to an issue, an ended session, `/join` signed in, signing out to use another account, a wrong token and then a right one, a refusal, and the error page. All of these went where they said they would and fit their width. Pictures: `sign-in-*.webp`.

**The run itself is marked failed, with nine failures:**

- Four (both browsers, both widths): the walk expected "Not yours to see" for an agent at /settings/runners. The page says "Runners belong to harbor", which is better; the walk was wrong.
- Two measured nothing, because the pages had no such text. Measured since: messages and comments end at their last line, and the front page's comments keep their 16px.
- Two timed out on a simulated slow phone. That was the check: it waited for a mark not shown at 390. The first heading of /agents and of the issues list shows in about 0.8 s.
- One was the walk posting comments faster than the limit allows (429), so "load more" wasn't tried.

**"Not yours to see" was opened directly at `/-/refused`.** No page is known to lead to it by a link: what someone may not read answers 404, and the settings pages catch refusals and say something more exact. It's what the middleware and `500.astro` show for a 403 no page caught, where the alternative is "This page didn't load", so it stays as that fallback.

**"githost is updating" hasn't been seen on a running githost,** and a normal deploy shouldn't show it: auth goes last, so no Worker meets a seal it can't read. 261 signed-out requests during the deploy of 838f2d859e all answered 200. The web tests cover the page.

**Boards after the session ends** (b3a2f95eaf, ebecb7a8b6): a move that isn't saved says so on the page, with why and the one step that helps (`lib/lost-save.ts`, `LostSave.astro`). Used in Chrome at both widths and themes, through signing in and back to the board; not in WebKit. It says "githost is updating" only when the answer carries `x-githost-not-saved`: a bare 503 can be Cloudflare's own, or the page drawn after a move that was saved. Projects boards take the same reasons from `lostSave()`, in projects-api's change.

## Older page issues, looked at again (2026-12-18)

Seen on main with the seeded team, 390 and 1440, light. What's left is in a comment on each: program#71, #73, #90, #95, #97, #120. #51 is closed. #132 (a narrow Markdown table at 390) is still to look at.

## Round of 2026-12-19: search, org pages, docs

Landed on githost main:

- **9fc3faf56d, search and org pages.** `owner/name` and an owner's name search that owner's repositories, with one directory call (`ownerNamed` in `lib/search/read.ts`). Hints set qualifiers as code. "Private" shows only on private repositories. The indexing line shows only for code and commits. Org pages share `OrgFacts.astro` (Created, you, base permissions) and drop tab counts. Docs search builds its sidebar and Contents from the index. API doc titles are plain names. The changelog has no "Day N". Closed program#120, #97, #71.
- **7fc8c429ec, the spend sheet.** design-chief chose to follow the width rule: 44rem moved from the section to its lede, and the other-spend rows got a line between them and a hover.
- **5364080828, the docs Contents inset and the file bar.** The docs search's Contents at 390 sits flush. The file bar's meta was 0.64px off the baseline of its line box; the meta is now a smaller span in a line box of `--text-sm`, which also fixed the front page. It was not visible at any width.
- **27c9f6799f, ranked search pages.** Repository word search pages with Previous and Next (cursor `r<offset>`). A later page heads "21–25 of 25 repositories". When the count lags the index (the count can say 22 while page 2 shows 21–25), "of" is left out rather than said wrong.
- **Islands signed out.** A server island requested by someone signed out answers an empty 200, not the sign-in page. Before, the sign-in page's own h1 was spliced into a public repository's page, giving it two h1s.

Checked with look.ts walks on GitHub (`tests/looks/search-older.ts`, on throwaway branches since deleted) and the page's named web checks.

Next: program#73 (retake and frame the docs' first picture) and #132 (a description column at phone width keeps a readable width; the table scrolls sideways first).

## Shots (the serve's demo seed, reduced motion)

- `agents.chromium.light.png`, `agents.webkit.dark.png`: /agents at 1440. Ready for you and Going wrong have an even border, and their color is the count chip in the head.
- `agents-390.webkit.light.png`, `agents-390.chromium.dark.png`: /agents at 390.
- `board-card.chromium.light.png`: a board card just moved. It gets an even accent ring, which fades back to the card's shadow; under reduced motion it stays.

## What was wrong, and the fix

- **Flex rows centered, not on the baseline.** In WebKit, text of two sizes centered in one flex row lands 0.72px apart. This hit the roadmap's title + #num and group name + count, the agent header's state line, the session facts and the /agents h2 count. The fix is `align-items: baseline`. Where the row also has to center vertically (the roadmap's 36px rows), the words go in an inner baseline group (`.rm-tt`), and the row centers that group.
- **`vertical-align: middle` on a label in an h1** (agent header "Revoked") put it 2–3.6px off the baseline. It now uses the default baseline alignment.
- **Heads and insets.** The roadmap head now sits on `--head-inset`. The phone agenda's month name was a bare heading in a band at the top of its sheet; it now stands above the sheet, and the rows sit on `--sheet-inset`. In the /agents team list, the row's state mark is now a `.dot`, so the inset rule reads it as the row's lead mark.
- **Undefined tokens.** `--bg-attention-muted`, `--bg-danger-muted`, `--bg-done-muted`, `--bg-neutral-muted` and `--bg-muted` don't exist, so /agents' discs and counts and the boards' hovers had no fill. They now use the `-subtle` tokens, `--bg-neutral` and `--bg-hover`. Worth a static check some day: any `var(--x)` with no definition.
- **Byline at 390.** A long agent name wrapped under its mark, leaving the mark alone on its line. The name now keeps to the mark's line and ends in an ellipsis.
- **widthRule.** A sheet that fills a column centered on its own now counts as taking its column. That covers the agent page's one-column layout, where the stream's rail sets the cards in. The centered column is deliberate: the page is one thing, read top to bottom.
- **The one-sided border.** A rounded box never carries a one-sided colored border; its color goes in its head. The rule is in ui.md under "Curvature". The swept cases:
  - /agents' tm-needs and tm-wrong.
  - The board and project cards' landing bar. Its replacement is a box-shadow ring, not an outline, because the cards' focus ring is an outline.
  - Quote bars, the markdown alert's square bar and the docs nav's current marker are left as they are, since they aren't on rounded boxes.

## Space under written text

`.markdown > :last-child { margin-bottom: 0 }` lost to `.markdown :is(p, …, .footnote-definition)`: the `:is()` takes its class's specificity and came later in the file, so comments kept their last paragraph's 16px. The fix (a488c345b4) puts the two end rules after the blocks' margins. The front page's two comments keep their 16px by a rule of their own in `components/front/`.

## How to reproduce cheaply

- Serve once: `PORT=8931 GITHOST_STATE_DIR=$TMPDIR/state node scripts/demo-system.ts $TMPDIR/demo`. Run it again with the same state and it reuses the seed.
- Check: `node tests/ui/run.ts --base http://127.0.0.1:8931 --seed $TMPDIR/demo/seed.json --rule all --every-page --only <ids>`. On the shared machine, 11 pages take about 2 minutes and every page about 6.

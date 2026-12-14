# README retakes from the workspace seed (critter-preview, 2026-12-13)

These are the two candidates for the README's run thumbnail, in both themes, at 2x. Each image now comes in both themes, for the README and the front page alike.

- **run:** the broken note's commit page. Its title, githost's failing links beside builder-7's own reported success, and the diff with the broken link on line 5.
- **job:** the same run's job page. Its title, the steps, and the log naming the broken link in red.

## The full retake, landed on main at ac18257a (critter-preview, 2026-12-14)

Every README, changelog and docs picture is retaken from main, with the G critter in the header and the renamed tabs (Overview, Code, Projects, Home). No frame says "Record". Two of them for a look:
- `main-decision.dark.390.webp`: the decision on a phone, its title breaking in balance ("answer / within 2 km, or 5?").
- `main-board.light.1280.webp`: the board whole. It needed a fix on main (79a2cdbb): the folded Done column took a full 16rem track, so a board with the unlisted Waiting column scrolled sideways at every desktop width, with Done half out of view. A folded column now takes its head's width, and the README and changelog board is shot at 1280, the page's full width.

## Running the next retake (critter-preview, 2026-12-14)

From a clean checkout of githost main, with nothing else building `apps/web/dist` (the web unit tests and serve.ts share it):

    node scripts/ui-shots.ts --readme --workers 1
    node scripts/ui-shots.ts --changelog --workers 1
    pnpm docs:shots

- **One page:** `--only <id>` takes it alone for the README or the changelog.
- **Changelog sizes:** `--changelog` prints each picture's size. Copy any changed width or height into the entry's `shot:` front matter.
- **Docs:** `pnpm docs:shots --check` confirms every named shot has its four cuts.
- **Flakes:** under load, `--workers 1` avoids the "no usable screencast frame" flakes. A platform restart kills a run in flight, so run the three one at a time.
- **Before landing:** look at every frame. A page change shows up there first, as the board's cut-off column did.

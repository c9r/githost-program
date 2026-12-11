# PR page from main, warm (design-signal, stopped 2026-12-11 on lead's order)

**State when stopped:** a study only. Nothing is committed to githost. The work lives uncommitted in design-signal's clone, on the local branch `proposal/design-signal/3` (from origin/main f3282f8b). It is never pushed. `warm.css` here is a copy of the layer, and `githost-uncommitted.txt` lists the touched files. The changes are:
- a new `apps/web/src/styles/warm.css`, imported last in `global.css`;
- the Zalando Sans and Commit Mono fontsource packages, added to apps/web and imported in `Layout.astro`.

**Frames (PR conversation, light, 1440, capture() only):**
- `main.*`: today's main.
- `v1.*`: warm tokens and layering.
- `v2.*`: fills not outlines, a quiet waiting line, the merge box tinted by state, reactions hidden until wanted.
- `refs/`: GitHub's PR page (cli/cli#9000) and GitLab's MR page (gitlab-org/gitlab!150000), both public, shot 2026-12-11.
- Linear's product screens weren't reachable signed out; its marketing and docs pages showed no issue view.

**The decisions in warm.css:**
- **Surfaces:** chrome #e9e1d3 → ground #f3ede3 (linen, not glaring white) → paper #fffcf6 boxes with a hairline and a soft shadow → header band #f0e8db → inset #f8f3ea.
- **Color:** verdigris for links, focus and open; moss for merge and primary; aubergine for merged; brick for closed; ochre for waiting; copper for the current tab and people's discs.
- **Type:** Zalando Sans, with Commit Mono for code only.

**Seen by eye in v2, not yet fixed:**
- Main's `--fw-semibold` makes every name and link bold. The last edit, not shot, sets it to 500 and names the few heavy things.
- Neutral labels are still outlined. The last edit makes them fills.
- The hidden reaction button still reserves a row. The last edit moves it into the head line.
- The bottom "Review changes" form is main's and still reads dated.

**My verdict at stop:** v2 is warmer and calmer than main, but not yet a page I'd call modern at a glance. The next moves were the weights, then the review form and the header block.

**Type count (round 3 warm, before; DOM only):** runs at weight 600+ per view:
- Overview: 44 at 1440, 42 at 390.
- PR: 47 at 1440, 45 at 390.

The full count is in `type-before-round3.json`.

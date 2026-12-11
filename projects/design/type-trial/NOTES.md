# Type trial: the body face, chosen by setting it in the real page

*type-trial, 2026-12-11. githost branch `proposal/design-director/type-trial` @ 20c80d39, from framing 96e172f7.*

## How it was set up

- **Switch.** `apps/web/src/lib/faces.ts` lists 15 faces; `Layout.astro` reads `?face=<key>` (kept in a `face`
  cookie) and sets only `--font-sans` on `<html>`. Sizes, leading and weights by role are untouched. Each face
  ships static 400/500/600, latin woff2, from `@fontsource/<key>`; a browser fetches only the face in use.
  Try any page with `?face=red-hat-text` (`?face=` returns to Hanken).
- **Shots.** `node scripts/type-trial.mjs --out DIR [--faces k,k] [--base URL --seed FILE]` (`--hold` keeps a
  serve and seed up between runs). The PR page (ui-pages `pull-branch`, as rhea), 1440, light and dark; every
  image a screencast frame, never `page.screenshot()`.
- **Candidates.** All 14 asked for were on npm with static cuts (Geist as `@fontsource/geist`). My addition:
  **Red Hat Text**, the text-size cut of Red Hat's family, drawn for 12–16px reading.

## Files

- `contact.region.{light,dark}.png`: **start here.** Title through the first review thread, 1440×1000 at 1x, every
  face, 3 across, in the order below.
- `contact.column.{light,dark}.png`: the same region cut to the conversation column (930 wide), 5 across, so
  the faces sit closer for comparing color.
- `frames/<face>/page.{light,dark}.png`: the whole page at 1x.
- `frames/<face>/region.{light,dark}.png`: the region alone.
- `frames/<face>/{prose,thread,sidebar,merge}.{light,dark}@2x.png`: the first comment (head and prose), the
  first review thread, the sidebar card, and the merge box.
- `weights-by-role.txt`: every non-mono text run on the page as `weight|size|element < parent | count | samples`.

## Ranking (whole page at 1x first, then crops)

Measured color: for the first comment's line of 15px prose (the same words in every face), I divided the ink in
the line by its length at 1x in light. Lower means a lighter line. This is a check on the eye, not the judge.
Wide faces lay down more ink in total but no darker a line, so this measure doesn't favor narrow faces.

| face | line color | line length (px) | 400+500+600 latin woff2 |
|---|---|---|---|
| **Red Hat Text** | **1.32** | 747 | 44,748 |
| **Albert Sans** | 1.38 | 780 | **30,748** |
| **IBM Plex Sans** | 1.38 | 759 | 71,024 |
| Mona Sans | 1.40 | 784 | 62,724 |
| Instrument Sans | 1.44 | 769 | 51,500 |
| Source Sans 3 | 1.46 | 701 | 47,016 |
| Schibsted Grotesk | 1.46 | 782 | 74,744 |
| Figtree | 1.47 | 753 | 34,360 |
| DM Sans | 1.49 | 781 | 42,648 |
| Hanken Grotesk (current) | 1.51 | 756 | 41,036 |
| Onest | 1.52 | 787 | 45,508 |
| Geist | 1.52 | 768 | 39,624 |
| Public Sans | 1.53 | 780 | 43,880 |
| Atkinson Hyperlegible Next | 1.53 | 746 | 37,388 |
| Inter | 1.62 | 800 | 72,388 |

### Top three

1. **Red Hat Text.** It has the lightest Regular on the page, by eye and by measure (13% lighter than Hanken, 19%
   lighter than Inter), and it stays even. Apertures are open and spacing is generous without looking loose, so
   15px prose reads as a calm grey and the 13–14px meta lines ("added this to the … milestone 2 h ago") stay
   readable without darkening. Its x-height is moderate, close to Hanken's, so nothing reads larger or crowds the
   line. Semibold names (builder-7, rhea) stand clear of the Regular without shouting, which is the contrast the
   page's weight-by-role plan wants. Beside JetBrains Mono the widths and rhythm match well (see `thread.*@2x`):
   the suggestion's code and the "Commits the change…" hint sit as one line. In dark it blooms least of all the
   faces: white-on-charcoal Regular stays thin. Faults: the round, slightly soft `2` and `g` give it a gentle,
   friendly tone rather than a neutral one. It's 45 KB for three cuts, about Hanken's size.
2. **Albert Sans.** It's nearly as light (1.38) and very even, slightly wider, with a clean grotesque tone that
   is the closest in character to what Hanken was chosen for, only lighter. It ships the smallest files of all
   (31 KB, 10 KB less than Hanken). Names at 600 read a touch bolder against its Regular than in Red Hat, so the
   name and prose contrast is a little stronger. That's fine on this page and would suit a heavier hand on
   names. Its x-height is a little larger, so lines read slightly bigger at the same 15px.
3. **IBM Plex Sans.** Light (1.38) and the most exact of the three: crisp terminals and distinct letterforms
   (`1 l I`), good for an interface full of hashes, refs and names. It's the most "engineered" in tone, and it
   pairs naturally with mono beside it. Against it: 71 KB for three cuts (the heaviest download of the top
   three), and its 600 is fairly dark, so names and heads get heavier unless they drop to 500 (see the weight
   findings below, which recommend that anyway).

### The rest, briefly

- **Mona Sans** (1.40): light, but quirky letterforms (`a`, `g`) catch the eye in labels; it's GitHub's own face,
  which would make the clone look like GitHub. 63 KB.
- **Instrument Sans** (1.44): light enough, but tight in meta lines ("2 h ago" crowds).
- **Source Sans 3** (1.46): even and clear, but the smallest x-height and narrowest line (701px), so 15px reads
  like 14px and the page looks small rather than light.
- **Schibsted Grotesk** (1.46): a newsprint tone and dense counters; it's the heaviest download (75 KB).
- **Figtree** (1.47): friendly geometric and small (34 KB), mid-grey; the round forms read slightly soft at 13px.
- **DM Sans** (1.49): geometric and low-contrast, mid-grey; it brings nothing the top three don't.
- **Hanken Grotesk** (1.51, current): mid-pack. It isn't the heaviest, but four candidates read visibly lighter
  without losing evenness.
- **Onest, Geist, Public Sans** (1.52–1.53): solid, wide and dark. Their Regular reads like a light Medium.
- **Atkinson Hyperlegible Next** (1.53): legibility-first forms that are idiosyncratic in running prose, and
  dark.
- **Inter** (1.62): the heaviest Regular here, with a large x-height and wide set. It's exactly the "heavy, hard
  to read" the owner describes.

## Weights by role on the page as it is (framing 96e172f7, Hanken)

From `weights-by-role.txt` (computed styles of every visible non-mono text run on the PR page, 1440, as rhea):

- **Semibold (600), where it belongs:** the title (30px), the two panel headlines (Review required, Weigh in,
  20px), Add a comment (16px), sidebar heads (13px), the repo name, the brand. Person marks' letters are 600,
  which is fine inside a filled mark.
- **Medium (500):** buttons (14px and 12px), labels and chips, counters, the `agent` kind tag (12 instances),
  Edit summaries, the check name, the Open pill, `strong` in events.
- **Regular (400):** prose, event text, meta, sidebar facts, hints.

**Heavier than the role needs:**
1. **Every name is 600** (`.who a`, 13× at 14px plus 12px): builder-7, rhea and planner in comment heads, events,
   reviewers and the people list. Names are the most repeated bold on the page, and they make its color
   blotchy. The milestone note says names should be Medium. **Make `.who a` 500.**
2. **Current-tab and current-section labels are 600** (Conversation, Pull requests, Repositories in the header).
   The underline and ink already say "current". **500.**
3. **Row titles in the merge box and the decision** (`mb-row-t`: Approval needed, No conflicts; `checks-req-t`:
   Checks; `rf-name`: Approve / Give feedback / Ask …) are 600 at 14px. These are row titles, not heads, and
   five of them stack up. **500.**
4. **The "Next" key** in the waiting strip is 600 at 14px. 500 would do, since the amber strip already marks it.
5. **Reply** is a primary button at 600 in every thread (`btn-primary` 12px). It's the only 600 button, and a
   primary inside each thread competes with the decision's one primary. **A secondary at 500**, like Apply
   suggestion.
6. Minor: the `agent` kind tag and counters are 500 at 12px on a tinted chip. At 400 they'd recede as metadata
   should. That's worth trying with the new face, not essential.

Doing 1–3 matters more than the face for how heavy the page reads: they're most of the 600 on the page outside
the headings. With IBM Plex in particular they're needed.

## Not done / caveats

- Only the PR page, only 1440. 390 is not shot.
- The first comment's prose is one line in the seed. The thread crops (`thread.*@2x`) carry the longer reading.
- The measure is light mode only; dark is judged by eye (dark crops in each folder).
- The switch is for the trial. Landing a face means importing just its three cuts in `Layout.astro` and setting
  `--font-sans` in `tokens.css`, not merging this branch.

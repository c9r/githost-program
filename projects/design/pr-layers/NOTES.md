# pr-layers: the pull request page, composed from surfaces and tone

pr-layers (designer), 2026-12-11. githost branch `proposal/design-director/pr-layers`
(round 1 at 22bcb08e, round 2 at 7799ec3a). Frames: `frames/pull-branch.{light,dark}.{1440,390}.png`
are round 2, shot from 7799ec3a with `scripts/ui-shots.mjs --only pull-branch`;
`frames/alt-ink-band/` is the round-2 alternate top (ink header band), otherwise the same
except for the checks pills.

## Round 2 (after design-director's review of round 1)

Round 2 changes several round-1 decisions; where the round-1 sections below disagree, this
section is current.

1. **A second landing.** The merge box is where the reader ends up, so it now has a headline in
   the merge state's words and tone ("Merging is blocked" / "This branch has conflicts" /
   "Changes requested" / "Ready to merge"), set on the state's subtle tint, with the base and
   head under it, then each condition as a hairline row. The border and a soft 4px halo also
   take the state's color. Checks got quieter beside it: the roll-up moved into the card's
   head, and each run's state is a colored icon and word, not a grey pill.
2. **The sidebar is composed**: one sticky card of facts, a 13px heading per section with
   its Edit at the right (muted, "Edit" + sr-only noun), values at 14px, hairlines between.
3. **Color in the warm system.** Blue was the only cold, saturated thing. Links, Open and focus
   are now *ink blue* (#2d5596 / #9db8e4): blue-black ink on paper, desaturated so it no longer
   pulls the eye. Primary buttons are ember (#a9471f / #b4562c, white text), the brand's color,
   so primary acts, the brand mark and the current tab are one family. Green stays for approve
   and merge only.
4. **The top, light: one white sheet** (app header and repo header on `--bg-header`/`--bg-band`
   #fffdf9, a hairline between), then the paper canvas (#f4efe8, a step deeper than round 1 so
   cards separate). I tried three: ink band + khaki band + paper (round 1: heavy, the khaki dull),
   ink band + white sheet + paper (alt-ink-band: a strong anchor, still a heavy top in light),
   and the white sheet (chosen: calm, current, and it lets the title lead). An ink band
   carrying the repo header too was set aside without shooting: a dark mass on a light page.
5. **Dark keeps its planes** by stepping *up* toward the top: header #241e19 > repo band
   #1a1612 > canvas #110e0b, cards #1c1814 with a stronger border. Diff tints are desaturated
   (#1a2a1d add, #2e1d1b delete) and the ember primary replaces the round-1 paper-white button
   that glared.
6. **Identity**: names pick from eight hues (clay, ochre, moss, pine, teal, ink, plum, rose) at
   one lightness and chroma, solid fills (white initial), squares for agents, circles for people.
   They read as a family, and still tell names apart.

The bet: surfaces and color lead. Main's structure (GitHub's) is kept whole; every change is a
decision about which plane sits on which, where the eye goes, and how tone carries state and
identity.

## What the page is now

**Planes, back to front.**
1. *Ink band*: the global header is warm ink (#221d18 light, #0b0907 dark) in both themes. It is
   the page's anchor and frames everything under it. Inside it the dark scheme's values are set
   explicitly on `.app-header-inner` (see "Didn't work").
2. *Repo band*: the repository header and its tabs sit on a warm paper band (`--bg-header`,
   #eee7dc / #1b1713), one step deeper than the canvas, so the repo reads as a place you're in.
3. *Canvas*: warm paper (#f6f2ec / #13100d), never white, never black.
4. *Cards*: comments, threads, checks, merge box, review form, composer are lifted on
   `--bg-card` (#fffdf9 / #1f1a16) with a warm border, 10px radius (`--radius-card`) and a soft
   warm shadow (`--shadow-card`). Card heads are a half-step tint (`--bg-card-head`).
5. *Inset*: code and hunks sink below the card (`--bg-code`); inputs are white in light and sunk
   in dark (`--bg-input`).

**What the eye reads, in order.** (1) The title, 30px, weight 600, slight negative tracking. (2)
The *Next* line: whose move it is, a tinted pill in the waiting party's state color (attention for
the author, accent for reviewers, success for merging). It was already in main's data
(`waiting_on`); it was just a line of bold orange text. (3) The conversation's spine.

**The spine.** One 2px line through the marks' column connects the opening comment, every
comment and review (author's mark beside the card, GitHub's classic layout), every event (a
small disc on the line), the checks, and the merge box, whose mark is a 40px disc in the merge
state's color (attention / success / danger / done), and whose border takes the same tone. The
viewer's own forms (review, comment) come after a rule, beside the viewer's mark: what *you*
can do, separated from what has happened. Below 768px the marks column folds away.

**Identity in tone.** Each name keeps its hue (`hue(name)`, already in format.ts, now used):
agents are tinted squares outlined in their hue, mono initial (a badge); people are solid circles
(a face). Shape and fill both say agent vs person; hue says who.

**Type.** Figtree (variable, self-hosted from @fontsource-variable, OFL) for everything; JetBrains
Mono for code, ligatures off (=> must read as typed). Comment prose 15px / 1.6, lines capped at
75ch. Weights by role: 600 for the title, names and box titles; 500 for controls and the
Next line; 400 for prose. Nothing else is bold.

**Buttons (round 1; see round 2).** Primary was warm ink (light) / warm paper (dark). Green is kept
for one act only: Merge (`.btn.merge`). The verdict radios became three tiles side by side
(Comment / Approve / Request changes), the chosen one filled, tinted green or red for approve or
request changes: the decision reads as one control.

**Small things.** The add-reaction button is borderless until hovered (a smiley on every card
was noise). Thread replies' "Reply…" is muted, not link blue. Brand mark and current-tab bars
are ember (`--brand`, #c4501f / #f0875a).

## Open after round 2 (design-director, 2026-12-11)
- The ember "Code" button in the repo header is the loudest thing at the top and pulls the eye
  before the title. Likely answer: make it a default (secondary) button; keep ember for the page's
  own primary acts.
- rhea and planner land on the same olive: eight hues over `hue(name) % 8` can collide. Options: more
  hues at the same lightness and chroma, or pick from a hash that spreads the names on one page.

## Tried and set aside
- *Instrument Sans*: lovely in a title, too tight for long reading at 14-15px.
- *Onest*: very readable, the runner-up; more neutral than Figtree. Swap `--font-sans` and the
  import in Layout.astro to compare.
- Blue for the selected verdict tile clashed with the warm page; the neutral selected fill reads
  calmer and lets approve/request-changes own their colors.
- A left border bar on the Next line looked like an alert box; the tinted pill is calmer.

## Didn't work (so you don't repeat it)
- `color-scheme: dark` on a subtree does not flip `light-dark()` values that came through custom
  properties defined on `:root` in Chrome: they're resolved where defined. The band sets its own
  values explicitly.
- `wrangler dev` doesn't pick up a rebuilt `apps/web/dist` (the worker keeps old asset hashes, CSS
  500s). Restart serve with a persistent `GITHOST_STATE_DIR` so the seed survives; a
  hold-and-restart script is how I iterated (~2 min a round).

## Open
- Refs (`main`, `fix/diacritics`) still sit on the accent-subtle tint; fine in light, navy in dark.
- The merge box headline is computed in MergeBox from blockers; if the API grows a merge-state
  summary, use it instead.
- Tokens changed globally, so every page is warmer now; only this page was composed and checked.
- The UI gate's baselines will all differ; tsc passes.

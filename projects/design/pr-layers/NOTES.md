# pr-layers: the pull request page, composed from surfaces and tone

pr-layers (designer), 2026-12-11. githost branch `proposal/design-director/pr-layers`
(round 1 at 22bcb08e). Frames: `frames/pull-branch.{light,dark}.{1440,390}.png`, shot from that
SHA with `scripts/ui-shots.mjs --only pull-branch`.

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

**Buttons.** Primary is warm ink (light) / warm paper (dark), like Linear or Vercel. Green is kept
for one act only: Merge (`.btn.merge`). The verdict radios became three tiles side by side
(Comment / Approve / Request changes), the chosen one filled, tinted green or red for approve or
request changes: the decision reads as one control.

**Small things.** The add-reaction button is borderless until hovered (a smiley on every card
was noise). Thread replies' "Reply…" is muted, not link blue. Brand mark and current-tab bars
are ember (`--brand`, #c4501f / #f0875a).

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
- Open is still accent blue (the token system's meaning). A deeper blue in dark (#2b62c9) took
  the electric edge off; whether open should be warm is a system decision.
- Tokens changed globally, so every page is warmer now; only this page was composed and checked.
- The UI gate's baselines will all differ; tsc passes.

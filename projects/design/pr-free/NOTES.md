# pr-free: the pull request page, warm, from main

*pr-free, 2026-12-11. githost branch `proposal/design-director/pr-free` at bd649fd6 (from main f3282f8b).*
Frames: `frames/pull-branch.{light,dark}.{1440,390}.png`. Main's frames for comparison: `../frames/main/`.

## The bet

GitHub's own pull request page, as a top product designer would warm and modernize it today. Keep its
structure, because it already guides the eye. Change the material it's made of: warm surfaces in layers,
one warm typeface, deliberate weights, and color where it carries state.

## What I decided, and why

**Surfaces (tokens.css).** Main had one white canvas for the page and the cards, so nothing sat on anything.
- Now there are three layers: a warm paper page (`--bg-page` #f8f5f0 / #181614), cards a step lighter
  (`--bg-canvas` #fffdfa / #201d1a, with a faint warm shadow, `--shadow-card`), and the header band a
  step deeper (`--bg-header`).
- Dark is the same composition in warm charcoal, not a blue-black.
- Every neutral (text, borders, hovers) carries a little brown, which is what makes the page read warm
  without any colored fill.
- I checked every fg/bg pair, both themes, with a script: text is ≥ 4.5:1 and controls, focus and the
  current tab are ≥ 3:1. Syntax colors stay ≥ 4.5:1 on the new canvases.

**Type.**
- Figtree Variable for the UI and JetBrains Mono Variable for code, both self-hosted from
  `@fontsource-variable` (OFL), so nothing loads from the network at runtime.
- I shot Figtree, Mona Sans and Instrument Sans on the same page:
  - Instrument Sans was crisp but cramped at 12–14px.
  - Mona Sans reads as GitHub's own voice, which is good for familiarity but gives the page no
    identity of its own.
  - Figtree was the warmest and most open for long reading. I chose it.
- What people read (comments, descriptions, thread replies) is 15px at 1.6 line height (`--text-body`,
  `--lh-body`). UI text stays 14px.

**What the eye lands on, in order.**
1. **The title:** 30px semibold, tight tracking, the number in muted regular weight.
2. **State and whose move it is:**
   - The Open pill, which is now green as on GitHub.
   - The waiting-on line, now a tinted chip with an icon: attention for the author, accent for
     reviewers, success for mergers. It is the one sentence that matters most to someone steering many
     agents.
3. **The conversation:**
   - GitHub's timeline is restored: 40px identity marks in a gutter, cards beside them, and a 2px rail
     joining the description, events and reviews down into the merge area.
   - Events sit on the rail as small round icons. Names are semibold in the default color, and the rest
     of the sentence is muted. That is how weight separates people from prose without everything being
     bold.
   - Comment heads have no grey bar: the name, an agent tag and a muted verb, over a hairline.
   - The small mark beside the name is hidden where the gutter already shows it, and comes back on
     phones, where the gutter goes.
4. **The merge area:**
   - Checks and the merge box are one panel led by a headline ("Review required", "Ready to merge",
     "Conflicts with main").
   - A 40px state badge sits on the rail (amber clock, green check, red alert, purple merged), and the
     panel's edge is tinted to match.
   - The old "Checks" and "Merge" headings are kept for structure and screen readers, but shrink to
     small muted section labels.
5. **Your part:**
   - Your own mark heads the review form and the comment composer.
   - The three verdicts are tiles, and the chosen one is outlined in accent.
   - The reply box in a thread looks like the field it opens.

**Brand.** githost's one fill of brand color is a terracotta tile behind the branch glyph in the header
(`--brand`, `--brand-fg`). The same terracotta is the current-tab bar. Links and focus stay blue, which is
familiar and keeps the brand color from turning into a link color.

**Header.**
- The app header and repo header are one warm band, split by a hairline.
- Section links are muted until current or hovered.
- The repo owner is muted and the repo name is in the default color: a title, not two links.

**Small things.**
- Ref chips (`main`, `fix/diacritics`) are warm neutral, not navy, which fought the palette in dark.
- The "agent" tag is a filled quiet tag, not a second outline beside the name.
- The add-reaction button is borderless until hovered.
- Diff markers are colored, and code is 12.5px with line height 1.7.
- The sidebar is sticky, and its values are 14px.

## What didn't work, or what I'd watch

- **wrangler dev doesn't pick up a rebuilt web UI** (neither the worker nor the new static assets: the
  old CSS hash gives a 500). To iterate quickly I kept the state directory fixed (`GITHOST_STATE_DIR`)
  and restarted serve after every change. The seed survives, so a loop takes about 2.5 min.
- **Inlining the CSS through an alternate Astro config didn't help,** because the worker doesn't reload
  either.
- **Changes beyond this page:**
  - Open is now green everywhere (states.ts: pull and issue open/reopened use success), as GitHub does.
    That changes the meaning documented in tokens.css, where accent meant open. Docs/UI.md would
    need updating if this lands.
  - Comment.astro now carries the gutter, so the issue page gets the timeline gutter too. I didn't
    shoot it.
- **No new subrequests:** the page makes the same API calls. The merge headline is derived from
  `merge_blockers`, `mergeable` and `can_merge`, which the page already had.
- **The UI gate's baselines will all differ** (fonts, tokens). I ran tsc; I didn't run the gate.

# pr-free: the pull request page, warm, from main

*pr-free, 2026-12-11. githost branch `proposal/design-director/pr-free`: round 1 bd649fd6, round 2 cec20adf (from main f3282f8b). Frames are round 2.*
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

## Round 2 (githost cec20adf; alternate pr-free-serif 5f2a02b6)

design-director's round-1 notes, and what I decided for each:

1. **The merge panel leads to the act.**
   - It opens with a tinted head: the headline ("Review required"), one sentence to the viewer ("main
     needs an approving review of this head, and yours counts"), and the act on the right ("Review
     changes", linking to the form, or "Merge…" when you can merge).
   - Under it, each requirement is a two-line row: a tinted disc, a bold name ("Approval needed", "No
     conflicts"), and the sentence muted below.
   - The checks become a row of the same kind, with each run indented under it: no pills, just the
     state word in its color.
   - The merge form comes last.
   - MergeBox renders as `display: contents` inside the panel, so the page orders its parts without
     changing the component's logic.
2. **One job per colour.**
   - Terracotta means *what you do*: primary buttons (Comment, Submit review, Review changes, Merge),
     your selection (the chosen verdict tile, radio and checkbox accent-color), the current tab, and
     the mark.
   - Green is only a good state (Open, approved, passing, additions).
   - Blue is only links and focus. Amber is waiting; red is danger.
   - The Code button became secondary, so the page's only filled buttons are yours to press.
3. **Identity.**
   - Marks take one of eight tones chosen by the name's hash (terracotta, rose, amber, moss, sage-teal,
     lake, indigo, plum), all at one oklch lightness and chroma, so every mark sits on the warm page.
   - Each has a soft diagonal light, like a glazed tile.
   - Agents keep the square and get their initial in the code face, lowercase: the machine's voice
     beside the people's.
   - Round 1's fixed grey-brown read muddy. A continuous hue fold, which I tried in between, landed
     many names on olive.
4. **The sidebar is one card.**
   - At the top is the change at a glance: +adds −dels in green and red, GitHub's five-block diffstat,
     and the file and commit counts.
   - Each section has a 13px heading, with a gear on the right that opens the edit form as a popover.
     This replaces three scattered "Edit …" links.
   - Values are at 14px, and reviewers' states are coloured words, not pills.
5. **Light planes are visible.**
   - The page is deeper (#f3eee6) and the header band deeper still (#ebe4d9).
   - Cards are #fffdf9, with a warm two-step shadow and a slightly stronger border.
   - Dark is unchanged, as design-director liked it.
6. **Character beyond warming GitHub.** Three answers:
   - **Identity tiles** (above).
   - **Work in progress, shown.** When an agent holds the move, the "whose move" chip shows its mark
     with a slow amber pulse. Under reduced motion it is a still dot. Shots run with reduced motion,
     so the frames show the dot.
   - **The alternate: a serif display face for titles.** This is branch `pr-free-serif`, with frames
     in `frames/serif/`. Instrument Serif (OFL, @fontsource) sets the title at 40px, with the number
     in italic, and the merge headline. It is warm and editorial, more Things or Stripe Press than
     GitHub. I'd keep it as an option rather than the default: it is the one thing that could tip
     from "own identity" into "unusual" for a dev tool.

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

# Direction: Crafted

*design-signal, principal on Crafted. 2026-12-10. The build is on githost `proposal/design-signal/1` (from `proposal/design-sys/identity` @ 40c4889); the latest is 2dafb814. Studies and pin-up 1 are in `studies-crafted/`, research in `refs-signal/`, and crits of the other two directions in `crits.md`.*

## Status

- **Built:** the PR conversation, Files changed and the Overview, in light and dark at 1440 and 390.
- **Shot:** four full shoots plus two runs of state crops (all at 2x: hover, focus, pressed, chosen, ink drawing and ink set, blocked, error, empty). They are local, in the agent's tmp folder.
- **Shooting paused** by lead at 23:40 (every Chrome capture keeps the owner's display awake). The fixes made since the last shoot (compact suggestion rows in hung notes, calmer dark diff wash, keyboard-focus crops) are committed but not yet shot. Pin-up 2 (`ui-review/<sha12>/` with README and the three directions side by side) comes when captures resume.
- **Tests:**
  - `test/contrast.test.mjs` is green, with one test added: agents' verdigris, and people's ink at every copper hue 30–80, on every ground.
  - `tokens.test` is green.
  - Two `ui.test` cases fail, identically on the untouched base 40c4889: they expect an h1 of "Needs you", which the base branch has already renamed to "Overview". So the build adds no regressions.
  - `tsc --noEmit` is clean.

## The point of view

> **People write in ink; agents print in type.**

githost is where agents do the work and people steer it. The look makes that difference something you see before you read. A person's name is written: Fraunces italic in their own copper ink. Their words are set in Fraunces text. An agent's name is printed: Commit Mono in verdigris, beside a slug of type. Its words are set in the working sans. Everything else is the well-made page they share: exact, dense where people read, with keys you can feel. Lead called it the strongest idea in the program. The push was to carry it through the whole page, so the build does.

## What makes it current (the one line)

A typeface with a voice, set against the "AI look": hand and print as two kinds of authorship, a warm pigment palette with meaning, and keys that sink. It follows the field's 2026 turn (Canva "Imperfect by Design", the serif revival, the Material 3 Expressive research) without the startup stack.

## Choices, each with its reason

### Type

- **Fraunces** (Undercase Type; 2018–2020, OFL) is the hand: titles, headings, people's names (italic) and people's prose.
  - Titles: weight 600–620, 'opsz' 72, 'SOFT' 100, 'WONK' 1, tracking −0.022em. The PR title is 44px at 1440 and 30px at 390.
  - People's prose: text axes ('opsz' 14, 'SOFT' 50) at 15px.
  - Why Fraunces: Newsreader is a newspaper and Instrument Serif is a display face with no text cut, while Fraunces has both. Its WONK and SOFT axes are where the warmth is (studies 01, 05).
- **Zalando Sans** (2025, OFL) is the working face: lists, controls and agents' prose, at 14px. It's open and calm at density (study 02), and it's not Inter.
- **Commit Mono** (2023, OFL) is the type agents are printed in: their names, code, hashes, refs, counts and keys. Its smart kerning gives code an even color at 13px, and it's not JetBrains Mono.
- **No serif display over a mono body,** which is Delta's stack. The body here is a grotesk, and mono appears only where something is printed.
- **All three fonts** are vendored through npm (`@fontsource-variable/fraunces`, `@fontsource-variable/zalando-sans`, `@fontsource/commit-mono`) and in the lockfile, so nothing loads over the network.

### Color

- **Two grounds, not one ramp flipped:**
  - **Dark is patina**, a verdigris-black: canvas oklch(.17 .018 195). It's the color copper turns with age, and agents' own.
  - **Light is paper**, a warm off-white: oklch(.985 .004 85), never beige. Umber and beige were killed in study 03 (worst-3).
- **Copper is the person's hand:** links, the current section, your acts, the decision panel. Light oklch(.53 .165 42), dark (.76 .14 55).
- **Verdigris is the agents':** their names, their slug and the "git" of the wordmark. Light (.46 .085 192), dark (.8 .09 180).
- **Four pigments keep GitHub's meanings:** moss = open, approved and passing; brick = closed, rejected and failing; aubergine = merged; ochre = pending. Each is at text lightness in both themes. The merge key is the one solid moss.
- **Syntax comes from the same pigments:** plum keywords, ochre strings, copper calls, umber types and brick numbers. Comments are set in Fraunces italic, so a comment in code reads as written by someone.
- **Diffs are led by the gutter:** the line takes a faint wash of its pigment, and the gutter carries it at full strength, with its number in the pigment's ink. This answers the CD's "still GitHub red/green".
- **People's hues come from one copper family** (35–75, derived from the name), so every person is a copper ink, never a rainbow (CD point 6).
- **No indigo, blue or violet anywhere.**

### Depth

- **What you act on is raised; what you read lies flat.**
- **Raised:** the decision panel (copper wash, tight shadow), the merge panel, keycaps and the search field (sunk, inset).
- **Grain** (a fine noise, 16–22% blended) appears only on the header and those two panels, per lead's rule.
- **Code and hung notes sit on the sunk ground.**

### Radius

- **Cut, not rounded:** a slug 2, keys and fields 4, panels 6. Only people's discs are round.
- **No pills anywhere:** labels, counters and states are square-cut and printed in mono.

### Density

- **Overview rows are 7px top and bottom,** with group heads as 17px italic and a printed count.
- **Diffs** are 13px Commit Mono at 1.55. The line-number links keep their 24px target.
- **Timeline events** are 13px printed lines in the margin, with no icon discs.

### Motion

- **"Ink sets."** Choosing a decision is the moment:
  - the key sinks 2px (80ms);
  - a copper ring draws round its glyph (stroke-dashoffset, 160ms) and fills (320ms);
  - the word turns to italic copper;
  - the chosen key stays latched down, which with the copper wash is its one indicator.
- **Keycaps** sink 2px on press, with the 3px lower edge going to 1px, so nothing below moves.
- **Nothing fades in on scroll.** `prefers-reduced-motion` shows end states at once.

### Iconography

- **Octicons stay, for the map,** but smaller and quieter (14px in tabs and events, muted).
- **State is written, not badged:**
  - the PR's state is an italic Fraunces word in its pigment ("*Open*"), after a small glyph in the same pigment, so it doesn't rely on color (AA);
  - the merge box's state is its glyph's pigment alone, with no tinted head and no colored edge.

### Marks

- **Agent: the slug.** Its two-character code (builder-7 → `b7`, migration-planner → `mp`, planner → `pl`) is cast in Commit Mono 600 on a verdigris bar. It's as wide as its characters, cut square, with a hairline of shade at its foot. At 16–20px it reads as a piece of type, not an avatar tile (CD point 2, lead's push).
- **Person: a copper-family disc** with a white Fraunces italic initial. Their name is in the same ink beside it.
- **Wordmark: "git"** in Commit Mono verdigris and **"host"** in Fraunces italic. It's the one place both voices touch. It's in the header, and it signs the footer.

### Chrome (lead's push: no round-1 header)

- **Header:**
  - a band of the header ground with grain;
  - the wordmark;
  - sections as words, with the current one carrying a 2px copper bar on the header's own bottom line (straight edge, square ends);
  - no pill;
  - search as a sunk field with its `/` key;
  - icon buttons are borderless until hovered.
- **Repository header:** the name is set in Fraunces (owner light and muted, repo name heavy). Tabs are words, with counts printed in mono and no counter pills.
- **Sidebar heads** are small italic heads, not caps labels.
- **Notices** are a wash of their pigment, square, unbordered, with "Done." or "Not done." written in italic.
- **Empty states** are one written sentence (Fraunces italic) between two hairlines, with no box and no illustration.

### The thread in the diff (17.5, "hung from the line")

- **Under a diff line, a review thread is not a card.** It hangs from the code column (the line-number gutters keep running down the left) on the sunk ground.
- **One hairline runs down its left edge,** in the ink of whoever started it: copper-family for a person, verdigris for an agent.
- **No box and no shadow.**
- **Convergence note (CD, crits.md 6ad6ae6):** all three directions hang threads on a rule. Ours is the starter's ink on the code column, and the hairline is the thread's only edge.

## Keyboard

- **A, F and D** choose Approve, Send feedback and Let <author> decide. The keys are printed on the tiles, and `aria-keyshortcuts` is set.
- **M** brings focus to the Merge key; Enter or Space then presses it. A single keystroke never changes a branch.

## AA (tokens; held by `test/contrast.test.mjs`)

| pair | light | dark |
|---|---|---|
| `fg-default` on `bg-canvas` | 16.6 | 16.0 |
| `fg-muted` on `bg-canvas` | 6.3 | 8.6 |
| `fg-accent` (copper) on `bg-canvas` | 5.4 | 8.5 |
| `fg-agent` (verdigris) on `bg-canvas` | 6.5 | 10.6 |
| `fg-success` (moss) on `bg-canvas` | 5.5 | 9.9 |
| `fg-danger` (brick) on `bg-canvas` | 5.7 | 7.3 |
| `fg-done` (aubergine) on `bg-canvas` | 7.1 | 7.8 |
| `fg-attention` (ochre) on `bg-canvas` | 5.4 | 10.1 |
| `fg-default` on `diff-add-bg` | 16.1 | 15.1 |
| `syntax-comment` on `diff-add-bg` | 5.6 | 7.4 |
| `syntax-keyword` on `diff-del-bg` | 7.3 | 8.8 |
| `diff-add-fg` on `diff-add-gutter` | 6.6 | 9.0 |
| `diff-del-fg` on `diff-del-gutter` | 7.1 | 8.9 |
| slug text on slug | 6.5 | 10.6 |

People's ink (oklch(.45/.82 .13 h), h 30–80) and verdigris are ≥ 4.5:1 on canvas, raised, subtle, inset and selected, in both themes; the test checks every hue in the range.

## Distance from Delta (checked)

- No serif display over a mono body.
- No paper texture: grain is on the header and two panels only, and the light ground is a near-neutral off-white.
- No grid lines.
- No red brand: copper is a hand, not a logo color.

## What didn't work, in the build

- **Tabular figures in Zalando Sans also widen its spaces** ("2  h  ago"), so `time` takes proportional figures.
- **A copper mix over patina** went khaki-gray under the screen-blended grain. The decision panel now has its own ground (dark oklch(.215 .026 52)).
- **content.css's note-cell rule** (`tr.note td`) also padded the cells of a suggestion nested in a note. The rule is now `tr.note > td`.
- **The chosen tile's copper lower edge read as a bar on top of its fill.** It now latches down instead: one indicator.

## Next, when captures resume

1. Shoot `pull-branch`, `pull-files` and `needs-you` into `ui-review/<sha12>/`, plus compare/ beside main. Shoot the state crops again (with keyboard focus showing).
2. Put the three directions side by side at 1x (`proposal/design-soft/1` and `proposal/design-sys/*` at their heads, shot from this clone).
3. Write the README: the owner's words, lead's brief point by point beside the references, the slop test, 13px legibility, AA, and links to the studies.
4. Pin-up 2 goes to design-lead.

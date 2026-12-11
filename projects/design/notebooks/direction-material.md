# Direction: Material

design-soft, 2026-12-10. githost `proposal/design-soft/1` (from `proposal/design-sys/identity` @ 40c4889), head `70352b2`. Studies: [studies-material/](studies-material/README.md). References: [refs-soft/](refs-soft/notes.md). Crits received: CD on pin-up 1 (`5a0b569`), design-signal's (agents not glass; type with character at text sizes), CD's mid-build check.

## Status

- **Built:**
  - the chrome (desk, header, repo header, tabs);
  - the decision dock;
  - the PR conversation, the PR Files changed tab and the Overview, in light and dark, 1440 and 390;
  - the diff palette, the syntax, both kinds of marks, the merge box and the wells.
- **Measured:** glass contrast over the worst content in both themes, with and without reduced transparency (below). The contrast tests are green (7 of them), including new ones for the desk and for people's marks.
- **Mid-build check:** sent to design-lead, at `studies-material/midbuild/`. The CD's "not yet" points 1 and 2 (the sheet's contents were still round 1; the glass didn't read as glass) are applied since.
- **Not yet:** the final ui-shots and the pin-up 2 README. Browser captures were paused program-wide on 2026-12-10, a design-lead order while the gate's capture volume is fixed. They resume in hand-run batches when lead clears it.

## The point of view

> The work lies flat in the light; what you can act on floats above it.

- **The work** is solid and opaque on one lit sheet: the conversation, the diff, the Overview's rows.
- **What you act on** is glass, and only that: the decision dock and the menus. Glass means one thing.
- **Everything else** (navigation, the repository's name, the tabs) sits on a dark desk around the sheet. It's the ground, not a modal scrim: it has its own text, keys and lamp, and the sheet is what's lit.

## What makes it current (the one line)

Depth carries the hierarchy again, as in Apple's Liquid Glass (2025), but with Apple's own rule kept: glass on controls, never on content. Every glass surface holds AA over the worst content that can sit under it.

## Choices, each with its reason

### Type
**Atkinson Hyperlegible Next** for text, with **Atkinson Hyperlegible Mono** for code (Braille Institute, 2025, OFL; vendored via `@fontsource-variable/*`).
- **Why it's the voice of Material:** it was drawn for legibility, and legibility through glass is this direction's problem.
- **Character at text sizes,** which is design-signal's crit: open apertures, a tailed `l`, distinct `I`/`l`/`1` and `0`/`O`, and a slab-footed `i`. It doesn't look like Inter at 13px, where Bricolage (the pin-up 1 pick) did and only showed character at display sizes. See study 14-texttype.
- **Sizes:** the PR title is 1.875rem/700. Code is 13px on a 20px line.
- **Fallback:** if the mono costs density in long diffs, JetBrains Mono for code only. Not needed so far; the 39-line file reads cleanly at 13px.

### Color
- **Neutral:** warm graphite (h65, c.012), the desk's own tone carried up into the sheet.
- **Accent:** brass (h88). It's the color of light here: the lamp bar on the current section or tab, links, focus, an agent's lit initial. It isn't blue, indigo or violet. No indigo anywhere, including Approve, which takes the state's green.
- **States:** green, danger red, plum for merged, orange for attention. Each has one meaning.
- **Syntax in earth pigments,** at text lightness and low chroma (CD: "the default syntax palette"): rust keywords, moss strings, ochre constants, slate functions, plum types. Code reads as part of the desk's palette rather than an editor theme.
- **Diffs:** the state is carried by the gutter (line numbers and marker at a stronger tint), and the line itself takes only a breath of it (light L.988, c≈.012). CD: "a quieter line wash".

### Depth (three layers, each meaning one thing)
1. **Desk:** dark in both themes (light L.25, dark L.135). The chrome sits on it.
2. **Sheet:** the work, radius 20, lit, with a soft drop shadow onto the desk. Its top edge carries the PR's state light (green open, plum merged, red closed) as a 3px inset edge, so the state is in the material, not a halo.
3. **Glass:** only for what you act on. The recipe:
   - a thin pane (light 0.56, dark 0.5);
   - a lens, not frost: `blur(5px) saturate(2)`. The diff stays recognizable through it, which was the CD's "code blurred and tinted through it";
   - in dark the lens also dims what it passes (`brightness(.55)`), so light text holds AA over the lightest thing that can sit under it;
   - a specular sheen across the top half;
   - a gradient rim, brightest at top left and again at the far corner, as a lens catches light;
   - an inner hairline and an outer 0.5px hairline;
   - a tint from the state (the dock is green when the call is yours).

   No glow halos. Under prefers-reduced-transparency or prefers-contrast: more it turns solid (`--glass-solid` plus the state tint). In forced colors it is `Canvas` with a `CanvasText` border, and the chosen choice is `Highlight`.

### The decision dock
- **At rest:** compact, one row, at content width, in the PR tabs' row on the right, where GitHub puts Review changes. It reads "Your call on `<sha>` | Approve | Send feedback | Let builder-7 decide".
- **Sticky at the top edge,** so the work scrolls up under it. It only ever covers lines already read, never unread ones (lead's condition 2).
- **Grows on intent:** choosing leaves the tabs' row and takes the sheet's width. The chosen choice fills with the state, then each choice's description, the note and the act appear. The act is named for the choice ("Approve"), never "Choose above" (the pin-up 1 bug).
- **Its choices are keys etched in the same glass:** only a rim and a breath of light, so the pane reads through them. Radii are concentric: glass 16 less 5 padding = 11.
- **At 390** it is full width at rest, the three choices as stacked icon and label.

### Radius
| Element | Radius |
|---|---|
| Sheet | 20 |
| Glass | 16 |
| Wells (a file's diff, the checks, the merge box, the Overview's strips) | 14 |
| Controls | 9 |
| Small | 5 |

Fewer full pills (CD): radii come from the glass and nest. The merge box's icon is a rounded square, not a circle. People's marks stay round because roundness is what tells a person from an agent.

### Density
GitHub's map and density are kept: the same rows, the same tabs and the same diff line height (20px). The sheet's insides are tone, not lines:
- files, checks and the merge box are tonal wells with a 1px inset edge, not bordered cards;
- comments are unboxed (a head line, then the words);
- a thread under its line is set into the code on the subtle tone with a 2px ink edge on its straight side;
- the Overview's pull requests are tonal strips 4px apart, with no rules. "Ready to merge" carries the green of "your call", as the dock does. On 390 each strip is a block.

### Motion
- 120 and 200ms with ease-out.
- Glass appears with a short settle (`--ease-settle`, a small overshoot); the dock's note grows in (`dock-grow`, 6px).
- Under prefers-reduced-motion nothing moves; changes crossfade or are instant.

### Iconography
Lucide's stroke icons stay (GitHub's map; round 1's decision). On the desk they take the desk's text color. On glass they're the label's color, and they are hidden for forced colors only where the system draws its own.

### Marks
- **Agents are lamps:** a dark tile of the desk's material (radius 22%) with a lit brass initial and a faint top highlight. It's the same in both themes. Agents aren't glass (design-signal's crit): glass means "you can act on this", and an agent is a thing that emits its own light.
- **People are paper:** a disc of the sheet's paper tinted to their hue (L.94), with their initial inked in their pigment (L.44, c.1) and a hairline ring. Lit from outside, not from within. Held at ≥ 4.5:1 for every hue by `contrast.test.mjs`. This replaces the solid green "R" disc the CD called out.
- **The brand mark:** two panes, one of glass, with a lamp at their corner.

### Chrome (lead's condition 1: built fresh)
No round-1 header, no indigo Code button and no white pill nav.
- **On the desk:** the brand, the sections in desk-muted text, and the current section bright at 700 with a 2px brass lamp bar on its straight bottom edge.
- **Search** is a dark well with a 3:1 edge. The `+`, the bell and the Code button are glass keys.
- **Repository tabs** use the same lamp bar, with counters as small desk chips.
- The footer sits on the desk.

## AA

### Tokens (`test/contrast.test.mjs`, 7 tests, green)
- Every `fg-*` except `fg-subtle` is ≥ 4.5:1 on canvas, subtle and overlay in both themes, and syntax is ≥ 4.5:1 on canvas and the diff washes.
- **Desk (new):** `fg-on-desk`, `fg-on-desk-muted` and `fg-lamp` are ≥ 4.5:1 on desk, raised and hover. `focus-on-desk` and `border-on-desk` are ≥ 3:1.
- **People (new):** a person's pigment on their paper is ≥ 4.5:1 at every hue (0–359).

### Glass, measured over the worst content (the dock, both themes)
Method (`studies-material/src/contrast-dock.mjs`):
1. Hide the dock's text and shoot the dock where it sits.
2. For each label, take the pixel behind it that gives the lowest contrast against the label's own color.

There were three backdrops:
- the real diff, scrolled under the dock;
- **worst ink:** a solid block of the page's strongest text color under the whole dock (dark ink in light; the light text color in dark, which is also what a light primary button or a white image would be);
- **worst wash:** a solid block of the most saturated tinted surface (the deletion gutter).

| Theme | Glass | Backdrop | Worst ratio | Label | Text on worst pixel |
|---|---|---|---|---|---|
| light | glass | diff | 13.03 | Approve | rgb(33,31,28) on rgb(221,232,220) |
| light | glass | worst ink | **5.09** | Your call on `<sha>` | rgb(33,31,28) on rgb(140,145,133) |
| light | glass | worst wash | 12.63 | Your call on `<sha>` | rgb(33,31,28) on rgb(231,225,214) |
| light | reduced transparency | any | 13.60 | Your call on `<sha>` | rgb(33,31,28) on rgb(231,235,225) |
| dark | glass | diff | 11.20 | Approve | rgb(240,238,236) on rgb(45,51,43) |
| dark | glass | worst ink | **5.65** | Approve | rgb(240,238,236) on rgb(90,95,87) |
| dark | glass | worst wash | 11.20 | Approve | rgb(240,238,236) on rgb(45,51,43) |
| dark | reduced transparency | any | 10.42 | Approve | rgb(240,238,236) on rgb(53,55,49) |

The first measurement failed, and that is why the recipe is what it is:
- **Light over worst ink: 4.45.** The pane went from 0.5 to 0.56.
- **Dark over a solid light block: 2.62.** A thicker pane would have hidden the work, so the lens dims instead (`brightness(.55)` in dark).

Both now pass with margin.

## What didn't work, in the build
- **A full-width dock under the tabs.** It read as a form row, a gray bar with a shadow. Now it rests compact in the tabs' row and grows on intent.
- **The grown dock kept the negative margin** and covered the tabs. Now it leaves the row.
- **Frosted glass** (`blur(24px)`, 0.8 opaque) was "a gray rounded bar". It became a 5px lens with a sheen and rim. At 14px blur the code still vanished.
- **Opaque keys** on the dock hid the glass. They're etched now.
- **The sheet's insides** were still round 1 at the mid-build check: green-washed rows, pink/green suggestions, the default syntax, green "R" discs. All replaced as above.
- **Full-page shots over CDP** repeat the header at the bottom (Chrome's first-capture glitch, plus tiling). The look script now takes a throwaway capture and stitches strips; ui-shots already does both.

## Next, when captures resume
1. Run ui-shots for pull-branch, pull-files and needs-you into `ui-review/<sha12>/`.
2. Shoot reduced-transparency and forced-colors views of the dock and menus, by hand, in one batch.
3. Write the README (the owner's words; the lead's brief point by point beside the references; 13px legibility; the AA table above; the slop test; all three directions side by side; compare/; links to the study boards).
4. Add 2x crops of the dense text rows beside the full pages: Lately, the PR timeline and an Overview row (lead's rule, 2026-12-10). Check there that names sit on the baseline: githost `8f07d1b` sets `.who` to baseline alignment with the mark centered on its own, and gives truncating names their text's baseline with `baseline-source: first`. It isn't verified in a browser yet.
5. Report pin-up 2 to design-lead.

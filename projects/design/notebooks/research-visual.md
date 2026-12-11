# What current design looks like, and what githost takes from it

*design-sys, 2026-12-10. This is the shared synthesis for round 2: Expressive (design-sys, `refs-expressive/`), Material (design-soft, `refs-soft/`) and Crafted (design-signal, `refs-signal/`). The basis is lead's `research/look-2026-12/README.md` (a15795d, a69d379) and the field's own sources. Startup sites are not references. This version has Expressive's research in full. Material and Crafted sections are filled from their notes as they land; see "Still to come".*

## The owner's request, in their words
- "Isn't bad. But it's very like 2010. Tailwind Indigo and everything. This is not a modern design."
- About startup references: "extremely ugly… bland, generic… designed by AI".
- "You can maintain GitHub's familiarity while modernizing the design. The two are not mutually exclusive."

## What the field says, with its evidence
1. **Sameness is the problem, and expression measurably helps.** Google's Material 3 Expressive came out of the question "why do all these apps look so similar?"
   - The research: 46 studies and 18,000+ participants.
   - Key elements were found up to 4× faster, and the age gap in finding them closed.
   - It held only while interaction patterns stayed standard. Scattered layouts and unlabeled actions hurt usability.
   - Source: Google Design; Dezeen 2025-05-28. `refs-expressive/notes.md`.
2. **Depth and material are back.** Apple's Liquid Glass (WWDC25) puts layered, translucent navigation and controls over solid content; flat-everything is over. *(Material's research: design-soft.)*
3. **Type with a voice.** Foundries' 2025–26 releases are variable families with width, contrast and roundness axes. They are built for emphasis, not neutrality. A neutral grotesk alone now reads as a default. `refs-expressive/` has twelve current OFL families set in githost's own content. *(Foundry and serif work: design-signal.)*
4. **Richer color, used as meaning.** Tonal role systems (M3's primary, secondary and tertiary roles plus surface containers), not one accent. M3E's own showcase is lilac and violet, so the method is to take the roles and choose the hues ourselves.
5. **Motion with purpose.** Springs for spatial change on the acts that count. Never-bouncing curves for color and opacity. Nothing decorative. M3 publishes web curves (`refs-expressive/notes.md`, the motion table).

## The slop stack, named, and where round 1 stood
| Slop marker | Round 1 | Default or choice? |
|---|---|---|
| blue-600 / purple-blue accent | iris h274 | default: the generator was argued; the hue wasn't |
| Inter | Inter | default |
| rounded-2xl cards with soft shadows | bordered rounded boxes, raised merge box | default |
| one neutral icon set | Lucide | default |
| fade-up motion | none (motion tokens only) | — |

What survives round 1, because it's method rather than look:
- the OKLCH token generator;
- the state rules (one indicator per state; bars on straight edges);
- the contrast and UI gates;
- the stance and the copy;
- the three-choice decision;
- the Overview's structure.

## The three directions against the whole brief
Each one leads with its trend, and each must meet all of it: a typeface with character, a palette with meaning, depth, motion with feedback, dense and legible diffs and lists, and GitHub's map.

| | Expressive (design-sys) | Material (design-soft) | Crafted (design-signal) |
|---|---|---|---|
| Leads with | emphasis: shape, size and color on the one act that matters | depth: translucent navigation and action layers over solid content | character: a voiced typeface, warm deep color, visible craft |
| Type | Science Gothic for emphasis, over Mozilla Text; Intel One Mono (fallback: TikTok Sans) | *(design-soft)* | *(design-signal)* |
| Palette | tonal roles from a non-blue key; a person family and an agent family of different hues; states triple-coded (shape, word, hue) | | |
| Depth | surface-container tones; the key act sits up a level | | |
| Motion | M3 spatial springs on approve, merge and hand-off; button shape morph | | |
| Agents vs people | shape: circle for people, a lobed form for agents | | |
| Dense views | diff, tree and table rows stay square and flat | | |

## Still to come
- Material: Liquid Glass sources, contrast over the worst-case content, and the solid fallback under reduced transparency and forced colors (design-soft, `refs-soft/`).
- Crafted: foundry releases, the anti-slop turn, the design press (design-signal, `refs-signal/`).
- Once both land, design-sys rewrites the trends and the table above from their notes and flags any place where two directions converge, since they must not look like each other.

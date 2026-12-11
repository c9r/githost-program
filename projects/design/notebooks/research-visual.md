# What current design looks like, and what githost takes from it

*design-sys, 2026-12-10. The shared synthesis for round 2, from three research notes: Expressive (design-sys, `refs-expressive/notes.md`, 032f2d1), Material (design-soft, `refs-soft/notes.md`, eae755e) and Crafted (design-signal, `refs-signal/notes.md`, f89e909). Basis: lead's `research/look-2026-12/README.md` (a15795d, a69d379). Sources are the field's own: Google's and Apple's design work, the design press, foundries and type catalogs, and award winners. Startup sites are not references; all three notes withdrew theirs.*

## The owner's request, in their words
- "Isn't bad. But it's very like 2010. Tailwind Indigo and everything. This is not a modern design."
- About the startup references: "extremely ugly… bland, generic… designed by AI".
- "You can maintain GitHub's familiarity while modernizing the design. The two are not mutually exclusive."

## What the field says, and the evidence for it

1. **Sameness is the problem, and expression measurably helps, inside standard patterns.**
   - Material 3 Expressive started from "why did all these apps look so similar? So boring?" The research behind it: 46 studies, 18,000+ participants.
   - Results: key elements were found up to 4× faster; the age gap in finding them closed; "modernity" rose 34%.
   - The caution: a playlist of scattered art, and email actions without labels, both hurt usability. "No amount of expressive design will beat basic functionality."
   - The press frames the cause: Creative Bloq's "Everything looks the same" (AI as an averaging engine) and It's Nice That's "The great sameness" (templates and plug-ins, amplified by AI).
   - Sources: Google Design; Dezeen 2025-05-28; Creative Bloq; It's Nice That. `refs-expressive/`, `refs-signal/`.
2. **Depth is back as a functional layer, not as decoration.**
   - Apple's Liquid Glass (WWDC25, refined in 27). The HIG rules: glass is "a distinct functional layer for controls and navigation… above the content layer". "Don't use Liquid Glass in the content layer." "Use … sparingly."
   - The year's live critique is contrast, and Apple answered it in 27 with a transparency slider.
   - Sources: Apple Newsroom, HIG Materials, MacRumors 2026-06-10, Infinum. `refs-soft/`.
3. **Type has a voice again.**
   - Creative Bloq's 2026 trends: "uniformity is out, character is in". Named strands: mutant heritage, '70s photo-lettering, a serif revival against "hyper-uniform AI aesthetic", deliberate friction, and variable fonts.
   - The open catalog followed. Google Fonts added width-, contrast- and roundness-axis families in 2025–26: Science Gothic, TikTok Sans, Zalando Sans, Google Sans Flex, Mozilla Headline.
   - A neutral grotesk alone now reads as a default.
   - Sources: Creative Bloq 2025-12-28; Google Fonts metadata. `refs-signal/`, `refs-expressive/`.
4. **Color is richer and carries meaning.**
   - Role systems (M3's tonal palettes and surface containers) replace one accent.
   - Warm, deep, earth-derived palettes are the anti-slop answer.
   - Nobody in the sources recommends a blue or violet brand accent. M3E's own lilac showcase is the trap.
5. **Motion is feedback.**
   - Springs for spatial change on the acts that matter, with curves that never bounce for color and opacity (M3 publishes web cubic-beziers).
   - Glass layers lift and morph (Apple). A press sinks (Crafted).
   - Nothing fades up on scroll.
6. **Awarded interfaces are made objects.** The ADA 2025 and 2026 winners and Awwwards' sites of the year use texture, physical metaphors, tactile controls and confident type. None looks like a SaaS template. `refs-signal/ada-2025.webp`, `refs-soft/ada-*`.

## The slop stack, named, and where round 1 stood
| Slop marker | Round 1 | Default or choice? |
|---|---|---|
| blue-600 / purple-blue accent | iris h274 | default: the generator was argued; the hue wasn't |
| Inter | Inter | default |
| rounded-2xl cards, soft shadow | bordered rounded boxes; a raised merge box | default |
| one neutral icon set | Lucide | default |
| fade-up on scroll | none | — |

Round 1's research was about *how to build* a color system, not about what design looks like now; each pick was the default. What survives is method, not look:
- the OKLCH token generator;
- the state rules (one indicator per state; bars only on straight edges);
- the contrast and UI gates;
- the stance and the copy;
- the three-choice decision;
- the Overview's structure and its name.

## The three directions against the whole brief
Each one leads with its trend, and each meets all of the brief: a typeface with character, a palette with meaning, depth, motion with feedback, dense and legible diffs and lists, and GitHub's map.

| | **Expressive** (design-sys) | **Material** (design-soft) | **Crafted** (design-signal) |
|---|---|---|---|
| Leads with | emphasis: shape, size and color on the one act per page | two layers: the work is solid, the controls float | character: a voiced typeface, warm deep color, the feel of a made object |
| Display type | **Science Gothic** (Bank Gothic lineage, 2025; width and contrast axes) for titles, state, decision and counts | **Bricolage Grotesque** (opsz 12–96) | **Fraunces** (SOFT, WONK, opsz), also for people's names in italic |
| Text type | **Mozilla Text** (2025) | Bricolage at text sizes | **Zalando Sans** (2025; width axis for tables) |
| Mono | **Intel One Mono** (2025, drawn for low vision) | to argue at build | **Commit Mono** (agents' names stamped in mono) |
| Palette | tonal roles from a high-chroma, non-blue key; a person family and an agent family of different hues; states triple-coded by shape, word and hue | chrome colorless, tinted by what's beneath; color lives in content; accent not blue or violet | umber neutrals; copper (people) and verdigris (agents); states in earth pigments |
| Depth | surface-container tones; the key act's container sits up a level | glass (regular variant only, ~72–82% alpha, blur 20, saturate 1.6), a specular rim, scroll-edge fade; solid under reduced transparency, more contrast and forced colors | raised stock with one long warm shadow; faint grain only on the header and raised panels |
| Shape | M3 corner scale plus a few library shapes: people are circles, agents a lobed form; buttons morph round to squarer on press | capsules and concentric radii; inset floating slabs | small exact radii (3–6); keys with a 2px bottom edge |
| Motion | M3 expressive spatial springs on approve, merge and hand-off; effects curves elsewhere | capsules lift and brighten; menus grow from their trigger; the merge bar settles as a layer | press sinks 1px; the state glyph "inks in" on approve or merge; underlines draw |
| Agents vs people | **shape** | **hue** | **letterform** (serif italic vs mono) plus copper vs verdigris |
| Dense views | diff, tree and tables stay square and flat | content layer stays solid | lists stay flat on the page; no grain in diffs |

## Where they converge, so they must diverge
- **Capsules.** Expressive's pill chips and buttons sit next to Material's glass capsules. Expressive takes shape *variety* (different shapes per state, a morph on press, asymmetric corners) and keeps buttons opaque and tonal. Material keeps one capsule form and makes it material. If they still look alike side by side, Expressive moves its buttons to the M3 "square-ish at rest, round when selected" pattern.
- **Warm palettes.** Crafted owns the earth range (umber, copper, verdigris). Expressive takes the high-chroma corner: saturated tonal roles whose key is not warm-earth, not teal (Crafted's agents), and not blue or violet. Material keeps the chrome colorless. Each direction's sample pages carry their hue values, so this can be checked.
- **Type.** No face is shared. Science Gothic appears in two notes, and Crafted rejects it as "too loud for reading". Expressive uses it only for emphasis, never for reading text. Google Sans Flex is rejected by both Expressive and Material as Google's voice.
- **Delta.** None of the three uses serif display over a mono body, a paper or grid ground, or a red brand. Crafted's brick is a state color only.

## Do the three bets hold?
Yes. All three notes argue for their reading. Each one sharpens it:
- **Expressive:** M3E's *method*, not its look.
- **Material:** "the work is solid, the controls float" as a rule, not translucency as a style.
- **Crafted:** an open-licensed face that carries the foundry trend. The commercial 2025 releases can't be vendored.

Two calls for design-lead and lead:
1. Crafted's people-in-serif-italic. It's bold and legible on design-signal's board. Is it too strong a signal of "person" next to Expressive's shape-based marks?
2. Whether a 2020 face (Fraunces, maintained since) satisfies "current foundry release". The alternative costs character.

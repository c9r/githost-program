# References for the Expressive direction

*design-sys, 2026-12-10. Primary sources only: Google Design's research write-up, the Material 3 Expressive guidelines (m3.material.io), Dezeen's report, and the Google Fonts catalog (the license we need: OFL, vendorable). Pages were shot in this machine's headless Chrome at 1440 wide and exported at 900 wide. Values are quoted from the pages' text, not read off pixels. The type specimens are githost's own content set in each candidate face, rendered from Google Fonts at 2x.*

## The source, and what it actually claims

**Google Design, "Better, Easier, Emotional UX"** (`google-design-research.webp`; https://design.google/library/expressive-material-design-google-research)
- The origin was sameness. In 2022 the team asked "Why did all these apps look so similar? So boring?"
- The research: 46 studies, hundreds of designs, over 18,000 participants. Methods: eye tracking, surveys, focus groups, and usability timing.
- The five levers they name: **color, shape, size, motion, and containment.** They are used "to draw attention to what matters: making key actions stand out and grouping like elements together."
- Measured results:
  - Key UI elements were spotted **up to 4× faster**. In the email case, the Send button was made larger, put in a secondary color and moved next to the work.
  - The age gap in fixation time was "dramatically erased": users over 45 performed on par with younger ones.
  - Preference was up to 87% among 18–24-year-olds and net-positive at every age.
  - "Modernity" rose 34%.
- The cautions, which matter as much as the wins:
  - A playlist laid out as scattered album art "looked modern and exciting", but its usability suffered.
  - Removing text labels from email actions decreased usability.
  - "When basic interaction paradigms are broken, expressive design can lead to poor usability." "No amount of expressive design will beat basic functionality."
  - "It's not one-size-fits-all… might not be suitable for something like a banking interface."
- **For githost:** this is the owner's "familiarity and modern are not a trade-off", with data behind it. Keep the paradigms (lists stay lists, labels stay on actions, GitHub's map) and spend the expressive budget on emphasis: the one thing on each page that matters.

**Dezeen, 2025-05-28** (`dezeen.webp`; https://www.dezeen.com/2025/05/28/google-ushers-in-age-of-expressive-interfaces-with-material-design-update/)
- Vanessa Cho (Google Design VP) quotes "wild and way-too-playful" designs that testers preferred. Her examples: "an unexpected use of shape calls attention to an important button", and "a specific typeface can underscore the adventurous vibe of a photo album".
- "The intent isn't to make every interaction playful and emotive. For example, you might not want a super-playful UI for paying a parking ticket."
- **For githost:** the right amount of expression varies by page. The decision and the merge get it; the diff doesn't.

## The system's parts (m3.material.io)

**Shape** (`m3-shape.webp`; /styles/shape)
- "Original shapes, a corner radius scale, and built-in shape morphing."
- The library has 35 abstract shapes (cookie, clover, burst, pill, soft-burst…). "Use abstract shapes thoughtfully to add emphasis and decorative flair."
- The corner scale is 0 / 4 / 8 / 12 / 16 / 20 / 28 / 32 / 48 dp plus full, and corners can be asymmetric ("large start rounding", "extra large top").
- Shape morph is the signature: a button's shape changes on press or select (round to squarer), and a progress indicator's wave or shape morphs while waiting.

**Motion** (`m3-motion.webp`; /styles/motion/overview/specs)
- "The motion physics system makes a UI expressive and easy to use." Springs on native. On the web, "convert springs to curves" with an official table:

  | Token | cubic-bezier | Duration |
  |---|---|---|
  | Expressive fast spatial | 0.42, 1.67, 0.21, 0.90 | 350 ms |
  | Expressive default spatial | 0.38, 1.21, 0.22, 1.00 | 500 ms |
  | Expressive slow spatial | 0.39, 1.29, 0.35, 0.98 | 650 ms |
  | Expressive / standard fast effects | 0.31, 0.94, 0.34, 1.00 | 150 ms |
  | Expressive / standard default effects | 0.34, 0.80, 0.34, 1.00 | 200 ms |
  | Standard default spatial | 0.27, 1.06, 0.18, 1.00 | 500 ms |

- Two kinds of motion: **spatial** (position, size, shape), which may overshoot; **effects** (color, opacity), which never bounce.
- **For githost:** spatial springs on the acts that count (approve, merge, hand off, a check finishing), and effects curves everywhere else. Under `prefers-reduced-motion`, both become instant or opacity-only.

**Type** (`m3-type.webp`, `google-sans-flex.webp`; /styles/typography)
- M3E adds an **emphasized** style for each role in the type scale: a heavier and sometimes wider cut, kept for "what matters".
- Its face is Google Sans Flex, on Google Fonts since 2025-11-12 (axes ROND, opsz, slnt, wdth, wght). It is the most literal choice for this direction, and the wrong one for us: it *is* Google's voice, so githost would read as an Android settings page. Take the method (emphasis via width and weight on a flexible family), not the face.

**Color** (`m3-color.webp`, `m3-blog.webp`; /styles/color)
- Tonal palettes generated from a key color (HCT), with roles (primary/secondary/tertiary, containers, surface-container levels) rather than one accent.
- **A trap to name:** M3E's own showcase is lilac, periwinkle and violet with chartreuse. That is the purple-blue the slop test rules out. We take the role system (and our OKLCH generator already makes tonal ramps) and choose the hues ourselves.

## Typefaces: what's current, vendorable, and has character

Google Fonts' catalog metadata (fetched 2026-12-10) lists these sans and mono families added since 2025 with real axes. All of them are OFL:
- TikTok Sans (Grilli Type + Contrast, 2025-04; opsz, slnt, wdth, wght)
- Science Gothic (Phinney / Kateliev / Buerkle, 2025-11; CTRS contrast, slnt, wdth, wght)
- Mozilla Headline + Text (Studio DRAMA, 2025-07)
- Zalando Sans (KH Type, 2025-09)
- Stack Sans (Koto, 2025-11)
- Google Sans Flex (2025-11)
- Pliant (Non Foundry, 2026-06)
- Strichpunkt Sans (René Bieder, 2026-05)
- Alan Sans, Vend Sans, Elms Sans, Valley Sans, Firjar (2026-11)
- Monospace: Intel One Mono (Frere-Jones Type, 2025-07, drawn for low-vision legibility), Lilex (2025-12), Datatype (2026-03)

The specimens (`type-specimen-a.webp`, `type-specimen-b.webp`, `type-pairings.webp`) set each candidate in githost's content: a PR title, the state, a sentence with a branch, three list rows, a diff, and numerals.

| Face | At 13–14px in lists | As emphasis (title, state) | Verdict for Expressive |
|---|---|---|---|
| Inter (round 1) | fine | anonymous | the slop default; out |
| Google Sans Flex | fine | wide + round is very M3E | reads as Google; out |
| **TikTok Sans** | calm, open, slightly wide | at wdth 125 / 800 it's loud and confident | **strong**: one family, and its width and weight axes *are* the emphasis system, Grilli-quality drawing. Brand link exists but is weak in a dev tool |
| **Science Gothic** (display) + **Mozilla Text** (text) | Mozilla Text is warm, with a slashed zero | Science Gothic at wdth 80–100 is unmistakable: squared, technical, a 1930s Bank Gothic lineage | **strongest character**. Display only (titles, state, counts): too wide and loud for body |
| Bricolage Grotesque | quirky at small sizes | condensed 800 is fun | the 2024 indie-site face; risks its own sameness |
| Mozilla Headline | — | condensed, good | Mozilla's brand voice; second choice for display |
| Recursive (CASL) | a little wide | the casual axis is friendly | covers sans and mono in one family, but it reads "comic" next to diffs |
| Pliant, Strichpunkt, Vend, Alan | fine | mild | competent, not enough voice for this direction |

**Mono:** Intel One Mono. It's distinct from JetBrains Mono (round 1's choice), drawn for legibility (clear 0/O, 1/l/I) and current. It costs nothing in density.

**Recommendation:** build Expressive in **Science Gothic** (emphasis: page titles, the PR state, the decision, counts) over **Mozilla Text** (everything else) and **Intel One Mono** (code, SHAs, refs, agent handles). Keep **TikTok Sans** as the fallback if Science Gothic's width can't be held at 390. Both pass the slop test on sight.

## What Expressive means on githost's map (the reading, argued)

Use the five levers M3E names, on GitHub's map and interactions, never instead of them:

1. **Shape carries identity and state.** People are circles; agents get their own shape from a small library (a four-lobed "cookie", the M3 shape family's idea, drawn by us), so the distinction is legible without color. State chips each have a shape plus a word plus a hue: open is a pill, draft a dashed pill, merged a soft burst, closed a square. Every state is triple-coded, which is also the accessibility rule (never color alone).
2. **Size and emphasis on the one thing.** Each page has one key act, and it gets M3E's treatment: larger, emphasized type, and a container in a strong tone. On a PR that's the decision (Approve · Send feedback · Let <asker> decide); on the Overview, the "Ready to merge" group. Everything else stays dense. The 4× finding is the reason, not decoration.
3. **Color as roles, from a non-blue key.** Tonal palettes generated by our OKLCH generator: a primary for the key act; a person family and an agent family, two hues that differ; state hues; and surface-container levels. No blue-600, no violet. The hue choice is the next step, shown as options on the sample pages.
4. **Containment with depth instead of hairlines.** Surface-container tones (M3's levels) group things, and the key act's container sits up a level. Radii follow the scale: 12–16 for containers, full for chips and buttons, 0–4 for diff and table rows (dense stays square).
5. **Motion as feedback, springs only where it counts.** Pressing Approve morphs the button's shape (round to squarer, M3E's signature) and the state chip springs to its new form. Merge collapses the merge box with an expressive spatial curve. A check finishing pulses its glyph once. Effects curves are used for everything else, and reduced motion is honored.

What it must not do, from Google's own cautions:
- break list or table paradigms;
- drop labels from actions;
- use expression in the diff or the file tree, where people read.

## Honest note on round 1

Round 1 picked Inter, Lucide, one iris accent and rounded bordered cards. The research behind it was about *how to build* a color system (OKLCH, Radix steps), not about what design looks like now. Each choice was a default, and together they are the stack the field now names as slop. The token generator, the state rules and the stance survive; the picks don't.

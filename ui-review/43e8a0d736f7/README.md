# Expressive, pin-up 2: the pages (githost proposal/design-sys/expressive @ 43e8a0d736f7)

*design-sys, principal on Expressive, 2026-12-10. Built after design-lead's go, on githost main
7725b20 plus the copy change (proposal/design-sys/copy). Not for landing: it's a direction.
Studies 01–14 and pin-up 1 are in `projects/design/notebooks/studies-expressive/`.*

**Point of view: "Quiet until it's your call."** The page is quiet: cool neutrals, ink type,
states as commit-graph glyphs with a word, no filled pills, no colored chrome. One thing on a page
is loud: the act, a hi-vis lime plate with chamfered corners. Lime belongs to the act alone. It
isn't used for links, states, selection or identity marks; their hues skip the lime band.

## The owner's request, in their words
- "Isn't bad. But it's very like 2010. Tailwind Indigo and everything. This is not a modern design."
- "You can maintain GitHub's familiarity while modernizing the design. The two are not mutually exclusive."
- "AI slop is a human+AI laziness thing… You just have to be relentless in the use of your taste and vision."
- "Being not generic while still looking good requires good taste."

## Lead's four pushes on pin-up 1, answered
| Push | What changed | Where to look |
|---|---|---|
| 1. Contrast inside the plate: gray descriptions on lime fail | Every word in the plate is set in the plate's own ink. Text is `--on-key` #141900 on `--key` #cde736 at **12.9:1**. Descriptions are `--on-key-muted` #3a4212 at **7.7:1**. A chosen tile is paper #fbfdf2 with the same ink. Measured with the WCAG formula in `apps/web/test/contrast.test.mjs`'s method, and checked by axe in a real browser (below). | `states/plate-*.webp` |
| 2. The choices' text was tiny against a huge slab | Choices are 15px semibold, 40px tall. The hint and the act are 15px. The title is 17px signage. Everything is set at the size of the page's body, or larger. | `states/plate-chosen.light.1440.webp` |
| 3. The plate outweighed the work | It's a **tab on the work**, not a billboard. It sits at its content's width (about 800px of a 1232px column, about 70px tall at rest) with chamfers on the top corners only, close under the diff. On Files changed it's sticky to the bottom of the window while you read. It grows only when you choose, to open the note. Once you've decided, it collapses to one quiet line, "You approved f66f042b · Change your call", and Merge becomes the ink act. Until you decide, Merge is tonal, so two acts never compete. | `files-ready.*`, `pull-approved.*`, `pull-approved-change.*` |
| 4. The gear at 12px read as a settings icon | Agents are now **framed suns**: the same deep core as a person's sun, set in a square field. The idea is a light someone made. People are suns (a round core in a round field). One family, told apart by construction, and it reads at 12, 16 and 20px. Study 14 tried 9 marks; the verdicts are in the studies README. | `projects/design/notebooks/studies-expressive/14-agent-marks-*.webp`, every page |

Also from lead: none of round 1's header, indigo or pill nav remains. The chrome is new:
- The header sits on the page's own ground with a hairline under it.
- The wordmark is a commit-graph glyph (ring, rule, dot).
- The sections are uppercase condensed signage, the current one marked by a 2px ink bar on the straight bottom edge.
- The repository name is in the title face, with its facts as signage ("PRIVATE · YOU: ADMIN").
- Buttons are tonal pills, and the primary is ink.

## The pages and states (light and dark, 1440 and 390; one file per page)
| File | State |
|---|---|
| `overview.*` | The Overview with every group: Ready to merge (Merge is ink), Ready for review (Approve is the small lime act, Send feedback is tonal), In motion (Has conflicts, Being revised), and Lately |
| `pull-ready.*`, `files-ready.*` | Your call, at rest: three equal choices, "Choose one" |
| `files-ready-approve.*`, `-feedback.*`, `-delegate.*` | Each choice chosen: the tile turns paper with a filled glyph, its fact appears, and the button names the act ("Approve 6eae840b", "Send feedback", "Let cartographer decide") |
| `pull-approved.*`, `pull-approved-change.*` | After your call: one quiet line and an ink Merge; reopened to change it |
| `pull-threads.*`, `files-threads.*` | The author's move: line threads with a suggestion, as graph threads |
| `pull-conflict.*` | Has conflicts |
| `pull-failing.*` | A required check failing (square glyph, the check named and underlined) |
| `pull-merged.*`, `files-merged.*` | Merged (joined-dots glyph, plum) |
| `states/` (2x) | `plate-rest`, `plate-hover`, `plate-focus`, `plate-chosen`, `plate-pressed`; `decided`, `decided-open`; `header`, `tabs`, `thread`. Light 1440 for the plate; all four views for the rest |
| `compare/` | Main's UI baselines of the same pages (`main-*`), and side by side, main on the left (`side-*`) |

Not shot yet: the plate's states in dark and at 390, and the Overview act's hover and focus. Lead paused all browser captures at 23:00, and these follow once they're cleared, by hand, a few at a time.

## The brief, point by point
| The brief | Expressive's answer | Reference |
|---|---|---|
| GitHub's map | GitHub's places, names and flows are unchanged: the header sections, the repository tabs, Conversation / Commits / Files changed, the timeline, the sidebar, the merge box. Only the material changed. | `compare/side-*` |
| A typeface with character (not Inter) | **Mozilla Text** for body and titles (700, −0.02em, 28px titles). **Science Gothic** for signage only, set condensed (wdth 58), uppercase and tracked. It's used for group heads with display numerals, the state word, section names and the plate's title, never for body text or titles. **Intel One Mono** for code. All three are vendored with Fontsource, so there's no network at serve. | `refs-expressive/type-specimen-a.webp`, `type-pairings.webp` |
| A richer palette, with meaning | Cool neutrals (#f8f9f8 / #101211). Hi-vis lime **only** for the act. State hues each mean one thing: green for open and passed, plum for merged, vermilion for changes and failures, amber for waiting, link blue for links. Identity marks take hues from the name and skip the lime band. | `refs-expressive/m3-color.webp` |
| Depth and material | Depth is from type and signage, not shadows. The plate is the one object; it's chamfered, like a stamped plate or a road sign. There are no cards in the conversation: turns hang on a 2px rule, the speaker's mark on the rule, like commits on a branch. | `refs-expressive/m3-shape.webp`, study 13 |
| Shape and motion | Shape tells you what a thing is. The chamfer is the act. Pills are tools: on press a pill squares to r10 on M3's expressive fast spatial spring (0.42, 1.67, 0.21, 0.90; 350ms). The chosen glyph's dot springs in. The plate opens on the default spatial spring. Color and opacity use the non-bouncing effects curve. Under `prefers-reduced-motion`, nothing moves. | `refs-expressive/m3-motion.webp`, study 05 |

## The slop test
| Slop marker | Here |
|---|---|
| Blue or purple accent | None. Chrome is ink; the one color of action is lime, on the act. |
| Inter, or a neutral grotesk alone | Mozilla Text, with Science Gothic signage |
| Rounded-2xl cards with soft shadows | No shadows. Comments aren't cards: they hang on a rule. Boxes keep a 12px radius and a hairline only where GitHub's map has a box (file, checks, merge, tables). |
| Filled pill badges | States are a glyph and a word. Counters are plain numerals. |
| Default initials avatars | Suns and framed suns, with no letters |
| Glows and gradients | None |
| Fade-up on scroll | None |
| One stock icon set everywhere | Lucide remains for GitHub's familiar UI icons (tabs, events). States, marks and the wordmark are drawn for githost. |

## Diffs at 13px
Code is Intel One Mono at **13px** with 1.6 line height (main is 12px). Its large x-height and open shapes keep `{`, `(` and `[`, `0` and `O`, and `l`, `1` and `I` distinct at that size (`files-threads.*.1440`). Syntax colors are tuned to the cool ground and are AA in both themes (token test).

## AA, in both themes
- `apps/web/test/contrast.test.mjs` passes on the new tokens, light and dark. Every text token is at least 4.5:1 on canvas, subtle and overlay; control borders and the focus ring are at least 3:1.
- axe-core 4 (wcag2a/aa, 21a/aa, 22aa) ran in a real browser on 13 states × 2 themes × 2 widths: **0 violations in 52 runs**. Two classes of finding were fixed on the way: name links are 24px tall (2.5.8), and a check's name keeps its underline (link-in-text-block).
- Forced colors: the plate draws a 2px CanvasText border instead of its chamfer clip, and the chosen tile gets a Highlight outline.

## Not finished
- **"Let … decide" is a sketch** (`data-sketch="delegation"`). It posts once the delegation API (main 7725b20) is wired, which is the next step after the directions.
- tests/web still expects round 1's review-form copy. This branch isn't for landing, so the tests follow when a direction is chosen.
- components.css is still one file under an `expressive.css` layer. The system rebuild (split by component, tokens generated) follows the chosen direction.

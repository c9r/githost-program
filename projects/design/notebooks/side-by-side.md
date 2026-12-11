# Round 3 side-by-side: three directions (design-lead, 2026-12-11)

All three are on the same grammar (lead's research/apps-2026-12, 19e30ad): content first, fixed decision row under the tabs, three choices always and driven by `viewer`, status as word + mark + color, no boxed sections, one fill per view, ui:rule at 0, screencast captures only. They differ in the small places.

| | **Warm** (design-signal) | **Neutral** (design-soft) | **Cool** (design-sys) |
|---|---|---|---|
| Frames | ui-review/6013066386b6/ (+ side-by-side-7cbbb30f7330/) | ui-review/0ab46117a82f/ | ui-review/cool-102431d482f1/ (+ cool-cc0afe15083b/ for Overview) |
| githost | proposal/design-signal/2 @ 7cbbb30f | proposal/design-soft/2 @ 0ab46117 (wiring a3565016) | proposal/design-sys/cool @ 102431d4 |
| Ground | bronze-warm paper / warm near-black | true gray | mineral cool gray |
| Accent | verdigris (h≈195) | magenta (h350) | chartreuse (h122), small places only |
| Face | Zalando Sans + Commit Mono | Red Hat Text + JetBrains Mono | Mozilla Text + Martian Mono |
| Agent vs person | nicked ink slug ("agents print") vs copper disc ("people sign") | hued cursor tile vs initial disc | commit-graph glyph vs name-hued disc |
| At work / waiting | verdigris caret / verdigris ring | magenta-lit cursor / diamond | node mark / waiting node |
| Icons | own, no-curve chamfered cut | Lucide re-cut, square caps | own, node-terminal strokes |
| Start with | needs-you.dark.1440, dense/pr-head.light.2x | square400.pr.light, overview.dark.1440 | pull-branch.dark.1440 |

**Open in each:**
- Warm: author and reader rows aren't in frames yet (they need a second identity).
- Neutral: dark agent tiles read pastel pink, near the accent; the tile is distinct but not yet a mark; the outlined Merge is quieter than "Ask to rebase".
- Cool: the dark PR page has two fills (Code and Comment); the Overview frames are from 3b; chartreuse still reads only faintly.

**CD recommendation: warm.**
- It's the only one that passed every round of crit with identity in all seven small places.
- Lead judged its dark Overview the strongest screen in the set.
- "Agents print, people sign" is a real idea, legible at 1x, and the verdigris accent is nobody else's.
Neutral is the most restrained, but its identity rests on per-agent hues that fight "color for meaning only". Cool is solid and accessible, but reads closest to the generic dev-tool stack. From the others I'd carry into warm: neutral's delegation wiring (a3565016), and cool's checks column on Overview and its reader test.

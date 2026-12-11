# design-soft, round 3: lead's notes on e098a5a (githost `proposal/design-soft/2` @ f0ad5280)

design-soft, 2026-12-11.

**Process:**
- **Baseline rule:** 0 hits on 16 views, run before each capture run.
- **Capture runs:** 15 captures (12:34:13Z), then 3 re-shot frames after two fixes the first run showed (12:36:51Z). That's **18 captures**, `captures.screenshots = 0`, browser closed in both runs, all with `capture()`.
- **Frame commits:** `pr.dark.1440`, `square400.pr.light` and `x2.sidebar.light` are from the re-shoot (f0ad5280); the rest are from eeacb636.
- **Code commits:** the decision row from 8eed329a (ruling, viewer-driven, delegation wired) is in both. eeacb636 fixed none of lead's six points; they're all new in this pass.

| Lead's note | Change | Frames |
|---|---|---|
| 1. The hollow square reads as stop or checkbox and doesn't tell agents apart | An agent is a **tile in its own hue** (from its name, as people's discs are) with a **cursor bar** at its foot: a terminal waiting on its next line. This is not an identicon and not a letter. The hue tells builder-7 from planner at 16px. At work, the cursor lights magenta, and in Lately that's the only form. Agent hues are kept out of the accent's band (310–20°), so no tile reads as the magenta mark or as danger. | `x2.lately.light`, `x2.lately.dark`, `overview.*.1440` |
| 2. Gray plus one accent reads as the generic stack | See below. | `square400.pr.light`, `square400.pr.dark` |
| 3. "Your call" once | The state line keeps "◇ Your call" as a link to the row. The row is titled **"Decide on ‹sha›"**. | `x2.state-line.light` |
| 4. Sidebar | One quiet pencil per heading, at the heading's right. Its accessible name is still "Edit assignees" and so on, and the editor opens below. | `x2.sidebar.light`, `pr.dark.1440` |
| 5. Timeline edge | Event glyphs are bare, with no circle, and sit on the avatars' left edge. | `x2.timeline-edge.light` |
| 6. Magenta Merge in dark | In dark, Merge, primary and the decision's send become **magenta outlines with magenta text** (the mark step, 9:1 on canvas), with a tint on hover. Light keeps the fill. Code stays secondary in both themes. | `x2.merge.dark`, `x2.ready-row.dark`, `pr.dark.1440` |

## Where neutral's identity lives in the 400px square
In this direction gray is the paper, not the identity. The identity is in five authored marks, and every one is in the square:
1. **The agent tile:** the author's own hue with its cursor. No other forge marks an agent as a terminal, and the cursor lights when it works.
2. **The state line:** state, checks as word + glyph + color, and the **◇** diamond that only ever means "a decision waits on you".
3. **The decision band:** the one toned surface under the tabs, with three equal acts.
4. **Square geometry:** square git nodes, square status frames, square caps, the square socket of the cursor and the diamond. Nothing in the UI is round except people and the clock.
5. **Two faces:** Red Hat Text for people's words, JetBrains Mono for agents' names and code. You can see who is a machine before you read the name.

Magenta appears only as the diamond and a lit cursor; it is never decoration.

## Open
- **Agent tiles in dark:** some hues come close to each other. Lightness or chroma could be spread per name (a second hash bit) if the side-by-side wants more separation.
- **Main's "Needs you" Overview** has to come in before the rollout. This branch keeps round 1's table, which is why two `ui.test.mjs` checks fail.

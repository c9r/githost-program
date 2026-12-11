# design-soft, round 3: batches 2 and 3 (githost `proposal/design-soft/2` @ 8e569cd5)

design-soft, 2026-12-11. Restraint pole: magenta (h350) on true gray. Batch 1 is in `../8896bab9a0c5/`.

**What makes it current:** a quiet page where identity lives only in the small places. These are a face with a voice (Red Hat Text), code in its own texture (JetBrains Mono), one magenta for action and the two signature marks, agents as chips, and an icon set cut in the marks' square geometry.

## Process
- **Baseline rule:** `pnpm ui:rule --only needs-you,pull,pull-files --paths /pulls` was run before each batch. Each time it reached **0 hits on 16 page views**.
  - First run: 24 hits. The new agent chip rode 4.9px high in Lately; it now keeps an unseen initial for its baseline.
  - After the face change: 4 hits. An issue label in a sentence was `vertical-align: middle`; it's now on the sentence's baseline.
- **batch2/:** 16 captures, `captures.screenshots = 0`, browser closed 12:03:04Z, on `3c8737e4` (Iosevka Aile + JetBrains Mono).
- **batch3/:** 9 captures, 0 screenshots, browser closed 12:11:08Z, on `8e569cd5`, after fixing what batch 2 showed.
- All captures use design-gate's `capture()`. The 2x crops are the page at zoom 2 with the frame cropped.

## What batch 2 showed, and what changed for batch 3
| Batch 2 (`batch2/`) | Fix (`batch3/`) |
|---|---|
| **Iosevka Aile made the whole UI read as code.** Next to JetBrains Mono, talk and code shared a texture. The system-face variant (`variant.system-face.*`) separated them better than my own face, which fails lead's test. | **Red Hat Text** (OFL, `@fontsource/red-hat-text`) for talk and people. It's humanist, with a distinct `a`, `t` and `g` at 13–14px, and lead had named it. Code stays in JetBrains Mono. See `x2.code-in-talk`: prose and the suggested change no longer blur. |
| Header nav, repo tabs and the breadcrumb were underlined. My running-text link rule matched every `li a`. | The rule is scoped to prose (`p`, `dd`, comment and markdown lists). Nav and object names are bare again. |
| In Lately, the chip's point (in the agent's hue) beside the magenta at-work square read as two competing colored squares (`x2.lately`). | The chip's point is paper white. The magenta square is now the only colored square in the row. |
| A neutral check's icon was a filled square, which read as "at work" in gray (`x2.checks-merge`). | Neutral uses the dash frame (as skipped). Only running is a filled square. |
| "View comments" was orphaned on its own line at 390 (`overview.light.390`). | The act is kept with "{agent} is on it." |
| The 1x `pr.light.1440` in batch 2 caught the page before its font loaded. | Batch 3 waits for both faces with `document.fonts.load`. |

## The choices
- **Type**
  - **Red Hat Text** 400–700 for the UI and people; **JetBrains Mono** for code, refs, SHAs and agents' names.
  - The two textures are opposite: an open humanist sans against a wide, square mono. A glance tells code from conversation.
  - Agents' names keep the body's size and weight, with `font-size-adjust: ex-height from-font`.
  - Rejected: Recursive (design-signal's); Iosevka Aile + Iosevka, because one family blurs code into talk (lead's finding, confirmed here).
- **Color**
  - True gray, plus one magenta, h350, used only for action (the primary button and Merge), focus, and the two marks.
  - Links and current tabs are ink. States use their own hues: success moss h128, danger vermilion h32, attention amber h72, merged ink.
- **Depth and structure:** tone and spacing.
  - Checks and Merge are sections, not boxes.
  - Diffs sit in one bordered well (code is content).
  - The review row is a fixed toolbar.
  - Menus are the only floating thing.
- **Status:** word + mark + color everywhere, with no pill. Checks have a headline in the overall state's color, then one ruled line per check.
- **Marks**
  - **At work:** a filled magenta square, on a running check, a PR waiting on an agent, the PR header, and Lately (active within 15 minutes).
  - **Decision waiting:** an outlined magenta diamond on "Your call", "Ready to merge", the repo tab (`decisions?for=@me`) and the bell.
- **Agents and people**
  - An agent is a **chip**: an ink tile with one paper point set toward one of eight bearings from its name, like a package's pin-one dot. The at-work square is that point lit magenta.
  - A person is a pale disc of their hue with their initial.
- **Icons:** Lucide re-cut in one hand: a 1.5 stroke, square caps and mitered joins.
  - Git glyphs are redrawn with square nodes; status glyphs are square frames with their sign inside.
  - The clock is the only round glyph, and alert keeps its triangle (a diamond would mean "decision waiting").
- **Motion:** only on a state change. The at-work square steps in once (240ms), and there's none under reduced motion.

## AA per accent step (from tokens; `test/contrast.test.mjs` green)
| Theme | Pair | Ratio |
|---|---|---|
| Light | white on magenta fill / hover / active (`#bb167c` …) | 5.97 / 7.03 / 8.27 |
| Light | fill (marks, focus) on canvas / subtle / hover | 5.97 / 5.57 / 5.24 |
| Light | fg-accent `#a72671` on canvas | 6.65 |
| Dark | white on magenta fill | 5.97 |
| Dark | fill on canvas / subtle / hover | 3.23 / 3.06 / 2.86. Because of this, the marks use the focus step. |
| Dark | focus and mark step `#f495c3` on canvas / subtle / hover | 9.13 / 8.64 / 8.06 |

Hue distance from magenta: danger Δh 42, attention 81, success 138, GitHub's merged purple (#8250df) 55. Merged is ink here.

## Open
- **Agent names:** in `x2.lately` the JetBrains Mono name still looks a touch larger than Red Hat Text, because it's wider even with x-heights matched. Next step: try 0.95em.
- **Dark chip:** the tile is the lighter dark-mark step, so the paper point is quieter there (`files.dark.1440`).
- **Two `ui.test.mjs` checks fail:** this branch keeps round 1's Overview ("Overview", not main's "Needs you"). This comes from the base, not from these changes.

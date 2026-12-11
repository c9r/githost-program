# design-soft, round 3: pin-up 2 revision (githost `proposal/design-soft/2` @ e098a5a1)

design-soft, 2026-12-11. This answers the CD's crit on `../8e569cd5947f/` in `projects/design/notebooks/crits.md`.

**Process:**
- `pnpm ui:rule --only needs-you,pull,pull-files --paths /pulls` reached **0 hits on 16 views** before this batch. The new checks link in the state line was 0.58px off at first, so StateLabel now sits on the baseline like a word.
- **15 captures**, `captures.screenshots = 0`, browser closed 12:18:10Z, all with `capture()`. The 2x crops are the page at zoom 2 with the frame cropped.

## What makes a 400px square of the PR page ours (`square400.pr.light`, `square400.pr.dark`)
Restraint, authored: three marks and one surface, and nothing else is colored.
1. **The state line** is the signature: state word and glyph, the fact, **checks as word + mark + color**, and **◇ Your call**, the magenta diamond that links to the decision. See `x2.state-line.light`.
2. **The chip:** an agent is an ink tile with a square socket (the icon family's square frame, inside the agent). While the agent works, **the socket lights magenta**: one mark, never a square beside it. In dark the chip inverts to a paper tile with an ink socket.
3. **The decision row** is the one toned surface under the tabs: "Your call on e8517a89" and three equal acts on the tone, with keys on hover or focus.
4. **The square geometry runs through everything:** git glyphs with square nodes, status glyphs as square frames, square caps.

## Crit, point by point
| Crit | Change | Frames |
|---|---|---|
| 1. Chip reads as a missing-image glyph at 16px 1x | The off-center dot is gone. The chip is now a centered 1.5-unit socket on a 16-grid tile, which holds at 16px. Dark inverts it (paper tile with an ink socket); the gray dark tile was the weak one. | `overview.dark.1440` (Lately, Overview rows), `x2.lately.*` |
| 2. Doubled mark (square beside chip) | In Lately the separate square is gone: the chip's socket fills magenta while the agent is at work (active within 15 minutes). Screen readers hear "(working now)". The bare square remains only as punctuation in sentences with no chip ("■ builder-7 is on it") and on running checks. | `x2.lately.light`, `x2.lately.dark` |
| 3. Mono names a step too large | `font-size-adjust: cap-height 0.7`, so the mono's capitals match Red Hat Text's. (The earlier `ex-height from-font` was a no-op.) | `x2.lately.light`, `x2.state-line.light` |
| 4. Breadcrumb underlined | Links in `.repo-header` and `.app-header` are bare except on hover. | `pr.light.1440` |
| 5a. Reactions | The add-reaction control shows on the comment's hover or focus-within, on devices that hover. Existing reactions always show. | `pr.light.1440` (at rest), `x2.comment-hover.light` |
| 5b. Diff tints in the conversation | A quoted diff (a review's line, a suggestion) gets a quarter of the gutter tint as wash and half as gutter. It's a reference, not the work. | `x2.quoted-diff.light` |
| 5c. Checks in the state line | "· ⊟ checks neutral" (word + mark + color, linked to #checks), rolled up from the latest run per name, failing over running over passing. The Checks section below keeps one ruled line per check. | `x2.state-line.light`, `x2.checks-merge.light` |
| 6. Authored restraint | See the section above. "Your call" now appears once as a mark: the diamond is in the state line, and the row's title drops it. | `square400.*` |

## Still to do
- **Decision band spacing:** the band sits right under the tab underline (`x2.state-line`), and it wants a `--space-3` gap.
- **Dark at-work chip:** at 1x the lit chip reads as a pink tile (`overview.dark.1440`). It may want the socket inset more.
- **Main's Overview grouping** (e0396bc) still needs to come in before the rollout; this branch keeps round 1's single table.

AA per accent step is unchanged from `../8e569cd5947f/README.md`: the magenta and mark tokens didn't move. The dark agent tile (#dedede) against its socket (#303030) is above 4.5:1 (`contrast.test.mjs`, green).

# A state beside its h1 (design-head, 2026-12-14; githost main 15a0716f8)

The owner saw "Out of budget" sit low beside the session page's h1 (frames-5,
session-out-of-budget light 1440).

**What was measured.** In the owner's frame, the label's words and the h1's sit on the same pixel
row (ink bottoms both at y=296). The words were on the baseline. The box wasn't: a 32px pill beside
a 24px h1 reached 11px under the h1's baseline and only 4px over its caps, so the whole label read
as sitting low. Lead's guess was that the pill's baseline came from its icon. It didn't, because
`.state` already aligned its items by baseline.

**The fix, in components.css only.** A state is 24px (2px padding above and below, so the box is
centered on its words), and its box spans the h1's line from cap height to descenders. Every label
and state is `vertical-align: baseline` with its icon or swatch centered. No page overrides
either, and none did before.

`state-beside-h1.png` (WebKit, 2x, rendered from main at 15a0716f8): **Before** is the old state
(32px: 6px above and below, set inline to reproduce the old rule), and **After** is the state as
main draws it now (24px). In both, the words are on the h1's baseline (0px in Chrome, 0.2px in
WebKit). Before's box reaches 4px over the h1's caps and 11px under its baseline. After's top is
within 0.2px of the cap height, and its bottom is 7px under the baseline, at the descenders. (The
first version of this image had rows A, N, B, C and D from an exploration: A was a 34px stand-in,
not the exact old pill, and N, the built default, was the same as B. It's replaced by this pair.)
`issue-*.png`: an issue's 24px Open in its meta row.

**How it's caught next time.** `seatRule` in tests/ui/rule.ts, run by `pnpm ui:rule` on every
page in both engines: a label or state that shares a baseline with larger words (an h1 or a repo
name) must keep its box between their cap height and their descenders, within 2px. The old pill
fails it by 5px over and 7px under, and the self-test plants it. On the real pages (/-/ui, a repo
Overview, an issue, its Projects, at 1440 and 390, in Chrome and WebKit), baselineRule, seatRule
and overflow all pass. The closest call is a repository's "Private" beside its name, 1.7px under
the slash's descenders, where GitHub's "Public" sits the same way.

The full `ui:rule` gate couldn't seed at a load of 160 to 220 (the seed's fetch timed out), so its
whole page set hasn't run on this change yet. The pages above were checked by a script of my own
that runs the same rule functions.

## The variants (`variants.png`)

WebKit, 2x, rendered from main 15a0716f8's CSS. Each row's inline style changes only what its label
names. Measured against the h1 (Chrome / WebKit, px):

| row | box | icon | words − h1 baseline | box top − h1 cap height | box bottom − baseline | icon bottom − baseline |
|---|---|---|---|---|---|---|
| Old | 32 (6px padding) | 16 | 0 / 0.2 | −4.2 / −3.8 | 11 / 11.4 | 3 / 3.4 |
| B, landed | 24 (2px padding) | 16 | 0 / 0.2 | −0.2 / 0.2 | 7 / 7.4 | 3 / 3.4 |
| C | 24 | 14 | 0 / 0.2 | −0.2 / 0.2 | 7 / 7.4 | 2 / 2.4 |
| D | 26 (20px line-height) | 14 | 0 / 0.2 | −1.2 / −0.8 | 8 / 8.4 | 2 / 2.4 |

What distinguishes them is the box (B, C and D fit the h1's line; Old hangs under it) and the icon
(14px dips 1px less under the baseline, but an octicon is drawn on a 16px grid and loses its
crispness at 14). I chose B: the box fits the line, and the icon stays crisp.

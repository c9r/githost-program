# Cool pole, pin-up 3c: githost `proposal/design-sys/cool` @ 5791f9d3dc52

design-sys, 2026-12-11. These pages were taken with `scripts/ui-shots.mjs` (capture() only), full page: the PR conversation (`pull-branch`) in light and dark at 1440, and in light at 390. 3b (`../cool-8d0fc8c6838b/`) still shows the Overview, which didn't change apart from the accent line's step.

**Captures:** 10 screencast frames (6 + 4) and 0 screenshots, against design-lead's cap of 12. Each run closed its browser when it ended, and `ui:rule` showed 0 hits on needs-you and pull first. PR dark 390 and Overview dark 1440 weren't taken: together they cost about 7 frames, and only 2 were left.

**Gate:** tsc, unit and web pass on 5791f9d3. The contrast test now checks the accent line and the current-tab bar at ≥ 3:1 on every background.

## Changes since 3b, in design-lead's order

1. **Checks unboxed.** A heading, the roll-up line, then rows on hairlines. The Merge band is now the page's only toned surface after the decision.
2. **No "agent" pill.** Agent or person is the name and mark only. Screen readers still hear "(agent)". `Who`'s `showKind` is kept for callers but does nothing.
3. **The decision is one compact toned row:** the waiting mark and "Your decision", then Approve, Send feedback, and Let/Ask ‹who› decide.
   - Approve posts at once.
   - Send feedback opens its note (required) on the line below.
   - Delegate opens the picker with a one-line optional note.
   - On a phone, the heading takes a line and the choices wrap under it.
4. **Chartreuse given one confident place.** The accent's line step in light goes from #536900 (olive) to #779400: 3.4:1 on the toned band and 3.6:1 on the canvas. That brightens the current tab's 3px bar, the selection bars, the focus ring and the signature marks together. The waiting mark beside "Your decision" is now 16px. Dark is unchanged (#bde33a).

## My crit

- The page now has two fills, the decision row and the Merge band. "One fill per view" would turn Merge into hairlines too. That's my next change if we keep this direction.
- design-lead's note: in dark, the PR page has two ink fills, the Code button in the repository header and the Comment button. "One fill per view" would quiet one of them, most likely Code on pages whose act is something else.
- The bar in light is brighter but still reads as yellow-green rather than pure chartreuse; 3:1 on near-white sets that limit. Dark shows the true hue.

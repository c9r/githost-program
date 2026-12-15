# Issue outline: Contents rebuilt on the shared Outline

An issue with three or more h2 sections gets the shared Outline: `place="aside"` first in the
sidebar on a wide screen (the sidebar sticky while it holds one), the usual OutlineButton plus
popover below 64rem. "On this page" everywhere. Shot in Chromium (screencast frames) and WebKit,
from the GA issue in the demo seed, which now has Scope / Done when / Risks / Rollout.

- `issue-top-light-1440`: the sidebar outline first, links unstyled as in docs and files.
- `issue-risks-light-1440`: scrolled to Risks; the sidebar stays in view with Risks marked.
- `issue-top-dark-390`, `issue-popover-dark-390`: the button in the head, the popover open.
- `issue-followed-dark-390`: after following Rollout, the popover closed and Rollout marked.

Measured: both engines, both widths, the right one of the two shows; a followed link marks its
section, including the last one, which can't scroll up to the top (fixed in the shared script:
at the end of the page the last heading on screen is current). Chromium 1440 marks nothing
between frames only because the remote browser doesn't render without a capture running.

These frames are from before design-head's two fixes, which landed in 78e0b5693: the current mark's fill now stays inside the sidebar column, and at 390 "On this page" sits at the end of the state's line. Both were checked in WebKit before landing.

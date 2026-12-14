# MCP views: a ready signal, and one tap (design-system, 2026-12-14)

Asked by platform, through design-head: the MCP views dropped taps while they redrew, and
tests/api/oauth.ts hid it by pressing up to three times. Architect's workarounds.md lists it.

Landed on githost main in d976c8a04.

## What was measured

The cause was the remote browser, not the views:
- In a page that a remote Chromium opened (connectOverCDP, then `newContext` and `newPage`), `requestAnimationFrame` ran 3–4 times in the top page during load and then stopped. It never ran in a sandboxed `srcdoc` iframe (a probe page counted frames in each for 1.5 s). The page isn't the browser's front tab, so it isn't rendered.
- The probe tried four ways to start rendering, counting frames over 1.5 s:

  | What the probe did | Top page | View frame |
  |---|---|---|
  | Nothing | 3 | 0 |
  | `Page.bringToFront` | 63 | 67 |
  | Focus emulation | 24 | 92 |
  | A screencast | 93 | 89 |

- WebKit rendered normally: 94 frames in the top page and 42 in the view frame.
- A view drawn after rendering stopped was never presented. A tap was routed by what was last on screen, so under a loaded gate it sometimes missed. That fits "once in three runs, the Chromium tap didn't decide", in platform's mcp.md. The same notebook says `click()` waits forever, which is the same cause.

## What changed

- **bridge.ts:** after each new tool result is drawn, the view sets `<html data-ready>` once `document.fonts.ready` has resolved and two frames have been presented. An identical tool result draws nothing, so nothing is redrawn under a finger. Only a new result, or the person's own tap, redraws.
- **oauth.ts:** the page is brought to the front, as the owner's chat would be. `press` waits for `html[data-ready]`, measures the button once, taps once with touch in both engines, and asserts that the view took the tap. The settle loop, the CDP mouse path and the retry are gone.

## Checked

- The oauth part passed three runs in a row, in Chromium and WebKit, at a load average of 220–250. No tap needed a second press, since there is no second press now.
- Not checked in a real chat host or on a device. A host's own `host-context-changed` with fonts could still reflow a view after it is ready. The bridge doesn't hold that back.

## Left for platform

The consent page check (Connect, around oauth.ts:2004) still presses with raw CDP mouse events in Chromium, because `click()` hung. With `page.bringToFront()`, `click()` or a tap should work there too. That check is platform's to change.

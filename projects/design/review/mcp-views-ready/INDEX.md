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

## A first tap dropped once in a gate (design-system, 2026-12-14, later)

The api/2 shard of one gate run (on 8b3091a9b) failed "Chromium: one tap on a ready view, and the view took it" once. Run alone, it passed.

A probe in a fresh remote Chromium for each trial (a button in a sandboxed `srcdoc` iframe):

| When the first press came | Result |
|---|---|
| 300 ms after the button existed, before the frame was presented | 9 of 10 missed (touch and mouse) |
| After two frames inside the iframe (what `data-ready` waits for) | 10 of 10 landed |

The probe also moved the pointer over the button until it matched `:hover`. With the ready signal, `:hover` came on the first move; without it, sometimes on the second. Every tap after the hover landed.

What this shows: Chromium routes input into a frame by what it last composited, and that can trail the frame's own rendering. `data-ready` is correct for a view, but a gate under load can open the gap again. The check (78a398f46) now waits until the button matches `:hover` in Chromium, then taps once. A tap that isn't taken logs the boxes, the frame, `data-ready`, the hover, what's at the point, and the calls.

## The seat rule and row labels (2f295032f)

The ui gate failed 44 labels after design-head's seat rule landed. They are 20px labels beside 16px row names, overhanging the name's cap height by 2.5–3.5px and its descenders by 1.7–2.7px, and centered on their own words. The rule now applies only beside a heading, the h1-and-state case it was written for.

A "centered between cap height and descenders" rule was tried and dropped: a well-seated state beside an h1 read as 2.5px low under it.

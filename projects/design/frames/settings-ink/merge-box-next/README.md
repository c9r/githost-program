# The merge box with a code-set base name (ink, 2026-12-16, #383)

The merge box only (`.merge-box`), signed in as ines on the demo (`pnpm demo:system`, port 8947),
served from the change on githost's `proposal/ink/1`. Both engines: `webkit/` (WebKit 27.2) and
`chromium/` (Chrome 160), at 390 and 1440, light and dark. Names are `<state>.<theme>.<width>.png`.

| state | pull request | base |
|---|---|---|
| `ready` | #22 "Clamp zoom to the index's levels", ci passed, not in line | `next` (merge queue) |
| `queued-1st`, `queued-2nd` | #18 and #19, in line, their merge groups' checks running | `next` |
| `behind` | #24 "Cache tiles for an hour" | `rollout` (strict checks, no queue) |
| `conflicts` | #23 "Serve 512px tiles", against a `next` that kept 256 | `next` |

"Behind" can't be shown on `next`: on a queue base the queue builds each pull request on the base
as it is, so the box leaves "behind" out by design. `rollout` is a second protected branch made for
this. The states were made by `$CLAUDE_JOB_DIR/tmp/states.ts` (not kept). Opening a pull request,
taking `next`'s protection off to move it and putting it back emptied the queue; #18–20 were put
back in line by hand.

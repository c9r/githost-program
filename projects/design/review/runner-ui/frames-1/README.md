# runner-ui frames 1 (2026-12-14)

githost proposal/runner-ui/1 at about e0e92e4, seeded with seed-demo + seed-ci + scripts/seed-runners.ts.

- `chrome/`: every new page, night 2000, night 390, day 1440 (`ui-shots --only …`).
  Start with `session-live.*`, `agent-sessions.*`, `settings-runner.*`, `agents.*`.
- `webkit/`: the same views of the main pages in WebKit.
- `live/`: the session page tailing its transcript as a runner appends (tests/ui/watch-transcript.ts):
  Chrome day 1440 frames 0–4 (follows the bottom; scrolled up it stays put with "Jump to latest"),
  WebKit night 390 frames 0–6 (then Stop: "Stopping…", then ended).

Fixed after these frames, not yet reshot: on a phone, "What it did" rows keep the icon beside the
words; a runner's session, folder and job rows stay on one line instead of stacking; session rows
put the start time in the meta line ("started by ines 2 h ago") instead of a lone time; the
header's state label follows the session live (it said "running" after the stop).

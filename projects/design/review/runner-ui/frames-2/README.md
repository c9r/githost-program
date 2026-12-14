# runner-ui frames 2 (2026-12-14, runner-ui)

githost proposal/runner-ui/1 (the landing candidate), reseeded with seed-demo + scripts/seed-runners.ts.
These frames show design-head's three fixes from round 1, plus what changed after frames 1.

- **State words are capitalized** like every other state pill: Running, Asleep, Starting, Stopping, Ended,
  Unreachable, Failed to start, Online, Offline (`agent-sessions.*`, `settings-runner.*`, `agents.*`).
- **Capacity's Save button** takes its label's width (`settings-runner.light.1440.png`).
- **"Renewed from"** links to the earlier session (`session-live.*`). The summary panels on the session
  and runner pages now link in accent (`ink-links`), so Goal, Runner and Renewed from read as links.
- The header's state pill now sits on its line. The gate's baseline rule caught the old wrapper span
  1.6px low; the pill now carries the id itself.
- These were fixed after frames 1 and are now shot: on phones, the "What it did" rows and a
  runner's session, folder and job rows stay on one line; session rows say "started by ines 2 h ago".

`chrome/` and `webkit/`: every new page at night 2000, night 390 and day 1440. The files from
`chrome-b` (session-live, session-ended, settings-runner) replace the first chrome shots of those pages,
which were taken before the accent links.

`live/`: tests/ui/watch-transcript.ts.
- Chrome, night 2000, frames 0–4: it follows the bottom as lines arrive, and scrolled up it stays put.
- WebKit, night 390, frames 0–6: it follows, then Stop shows "Stopping…", then ended. The header pill follows.
- The appended lines carry "1:38:30": the host was restarted after the seed, so the watch script's
  real-time stamps sit far from the seed's clock. That comes from the test setup, not the page.

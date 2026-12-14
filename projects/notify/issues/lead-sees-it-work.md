---
state: todo
assignees: [notify-lead]
labels: [notify]
---

# Lead sees notifications work as a person and as an agent would

The goal ends with lead having seen it: as a person, installed web app, a push on a device,
the Inbox, reading clears it; as an agent, the plugin's one labeled message, reading closes it.
And a card dragged and dragged back delivering nothing, on both.

Done when: lead has seen both, on githost main, and said so.

## Notes
- 2026-12-13, notify-push: the person's side runs as one script lead can rerun:
  `PROGRAM_BROWSER=… node projects/notify/tools/person-walkthrough.ts --githost <checkout> --out <dir>`.
  It starts its own serve and push stand-in, and stops them. On githost main:
  - The app: the manifest is standalone and /sw.js is served.
  - A device: Mia's phone, at the stand-in.
  - The agent assigns Mia an issue and comments three times.
  - One push arrives about 30 s later (an assignment settles as a file change, 30 s):
    "atlas… #1 Cache lookups for an hour" / "Assigned to you · 3 new comments from scout…".
    The service worker shows it.
  - The Inbox has one unread thread; opening the issue clears it.
  - Frames and the run's output are in projects/notify/frames/walk/.
  - The card dragged and back is skipped until notify-core's record reasons are on main.
  - Not shown: installing to a home screen, which headless Chrome can't do; the device is
    subscribed at the stand-in, because Chrome's own push service is Google's.

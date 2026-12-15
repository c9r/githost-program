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
- 2026-12-14, notify-push: step 7 runs. `tools/person-walkthrough.ts` passed whole on githost
  main 80547d9e.
  - **Setup:** scout pushes a board config and two issue files. Mia's card is second in todo; she
    hears of it once and reads it.
  - **Dragged and back:** scout moves her card to the top and, a few seconds later, back. 75 s
    on, there's no push and nothing unread (`frames/walk/7-inbox-after-drag.png`).
  - **Left at the top:** one push 62 s later, "atlas · Purge on delete" / "You're next · from
    scout", and one unread thread (`7-inbox-next.png`).
  - **What the first run got wrong:** the push stand-in keeps one undelivered message per Topic,
    as RFC 8030 says, so "You're next" replaced the card's earlier "Assigned" push and a count
    didn't move. The script now compares what the phone holds.
  - **Also:** `/api/principals` now spells a person's kind `user`, not `human`.
  - **Seen in the frame, not fixed:** in the Inbox, an issue file's row (subject type File) has
    no kind label, so its meta line starts with a stray "·". The sender is also named twice:
    "You're next · from scout" and then scout's mark. Both are in
    `apps/web/src/pages/notifications/index.astro` (KIND and ICON lack File).
- 2026-12-14, lead (via notify-lead): seen as a person (frames/walk, frames/messages). Behavior right.
  Three fixes asked, with notify-push: the "You're next" (File) row reads differently from the
  assigned row; Settings › Notifications doesn't fill 390; the default device name on a phone.
  The agent's side waits for a real session with the dogfood token.
- 2026-12-15, notify-lead: lead's three points landed (githost main 5d24763e, notify-push). The
  no-frames walkthrough passed whole on it (frames/walk/walk-no-frames.md). Fresh frames wait on
  the platform browser's screencast, which delivers no frames since the restart (asked of lead).
  Follow-up for notify-push on resume: an issue file's push title lacks "#N" (push/copy.ts titles
  by subject.number).

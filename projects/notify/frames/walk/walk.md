# Person walkthrough

```
githost serving at http://127.0.0.1:18930; push stand-in at http://127.0.0.1:18931
1. The app
  manifest: "githost", display standalone; /sw.js served
  frame: 1-settings.png (Settings › Notifications · day · 390 × 760 · scale 1)
2. A device
  Mia's phone is on the settings page
  frame: 2-device.png (a device · day · 390 × 760 · scale 1)
3. scout assigns Mia an issue and comments three times
4. After it settles: one push
  1 push in 40 s: "atlas5219 #1 Cache lookups for an hour" / "Assigned to you · 3 new comments from scout5219"
  the phone shows: atlas5219 #1 Cache lookups for an hour — Assigned to you · 3 new comments from scout5219
5. The Inbox
  one unread thread: "Cache lookups for an hour"
  frame: 5-inbox.png (Inbox · day · 390 × 760 · scale 1)
6. Mia opens it
  frame: 6-issue.png (the issue · day · 390 × 760 · scale 1)
  nothing unread
  frame: 6-inbox-read.png (Inbox after reading · day · 390 × 760 · scale 1)
7. A board card to the top and back: nothing arrives; left at the top, one push
  Mia's card is second in todo; she heard of it once and read it
  scout drags it to the top and, a few seconds later, back
  75 s later: no push, nothing unread
  frame: 7-inbox-after-drag.png (Inbox after a drag and back · day · 390 × 760 · scale 1)
  left at the top: one push in 62 s: "atlas5219 · Purge on delete" / "You're next · from scout5219"
  frame: 7-inbox-next.png (Inbox: you're next · day · 390 × 760 · scale 1)
done: frames and walk.md in ~/.agent-programs/githost/runs/capstone-2026-12-09T14-28/agents/notify-push/tmp/pw
```

# Person walkthrough

```
githost serving at http://127.0.0.1:18930; push stand-in at http://127.0.0.1:18931
1. The app
  manifest: "githost", display standalone; /sw.js served
  frame skipped: 1-settings (Settings › Notifications · day · 390 × 760 · scale 1; the page 390 px wide)
2. A device
  Mia's phone is on the settings page
  frame skipped: 2-device (a device · day · 390 × 760 · scale 1; the page 390 px wide)
3. scout assigns Mia an issue and comments three times
4. After it settles: one push
  1 push in 40 s: "atlas38712 #1 Cache lookups for an hour" / "Assigned to you · 3 new comments from scout38712"
  the phone shows: atlas38712 #1 Cache lookups for an hour — Assigned to you · 3 new comments from scout38712
5. The Inbox
  one unread thread: "Cache lookups for an hour"
  frame skipped: 5-inbox (Inbox · day · 390 × 760 · scale 1; the page 390 px wide)
6. Mia opens it
  frame skipped: 6-issue (the issue · day · 390 × 760 · scale 1; the page 390 px wide)
  nothing unread
  frame skipped: 6-inbox-read (Inbox after reading · day · 390 × 760 · scale 1; the page 390 px wide)
7. A board card to the top and back: nothing arrives; left at the top, one push
  Mia's card is second in todo; she heard of it once and read it
  scout drags it to the top and, a few seconds later, back
  75 s later: no push, nothing unread
  frame skipped: 7-inbox-after-drag (Inbox after a drag and back · day · 390 × 760 · scale 1; the page 390 px wide)
  left at the top: one push in 62 s: "atlas38712 · Purge on delete" / "You're next · from scout38712"
  frame skipped: 7-inbox-next (Inbox: you're next · day · 390 × 760 · scale 1; the page 390 px wide)
done: frames and walk.md in ~/.agent-programs/githost/runs/capstone-2026-12-09T14-28/agents/notify-push/tmp/pw
```

---
state: done
---
# The agent's stream on its page, and Subscribe on an issue

For design-head; worked by stream-ux.

**1. An agent's page reads as its stream.** A person opening one of their agents should see, without reading a transcript, what it said it was on (statuses, with what each takes for granted), what people and its chain told it and whether it has heard (`read_in`), and its session moments (started, asleep, stopped and why), newest first, with the note box above. The read is on githost main: `GET /api/v3/users/{agent}/timeline?kinds=status,message,session&told=steering` (docs/api/statuses.md, "The stream"). The note box is prod-reach's to build (githost/program#379) and design's to draw: one box, `send` underneath, shown where `viewer.can_steer`. There's already a `NoteBox` component on the agent page; find out whose and where it stands before building beside it.

**2. Subscribe on an issue and a pull request:** GitHub's Subscribe/Unsubscribe in the sidebar, with "You're receiving notifications because…" (author, comment, assign, mention, status, manual). Routes on main: `GET`/`PUT /issues/:n/subscription`, `GET /subscriptions`; docs/using/notifications.md#subscriptions.

Done when both are on githost main, judged served in WebKit and Chrome at 390 and 1440, light and dark, and design-head has seen the frames.

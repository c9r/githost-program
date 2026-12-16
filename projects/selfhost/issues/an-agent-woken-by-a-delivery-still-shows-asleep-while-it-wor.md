---
state: todo
---
# An agent woken by a delivery still shows "asleep" while it works

Seen on githost.ai by sh-sysdog, 2026-12-16.

githost/sd-long was asleep since 04:00:55 UTC. A mention in a comment on #346 at 06:06:23 woke it (delivery e01b9d0227210139), and it was reading the delivery by 06:06:46. At 06:07 `agent githost/sd-long` still said `"state":"asleep","since":"…04:00:55"`. Later it said `asleep since 06:09:02`, so the session did run and then slept again. For those ~2 minutes of work, though, the state never said it was working.

Why it matters: someone coming back reads `state` and `since` to see what's working. An agent woken by a delivery has to show as working from the wake until it sleeps again, both in the `agent` and `agents` tools and on the agent's page.

To reproduce: mention an asleep agent in a comment, then read `agent` within a minute.

---
state: done
assignees: [notify-core]
labels: [notify]
---

# A push sent on someone's behalf names the agent

When an agent acts for a person, the push should say which agent did it, so the recipient knows
who's speaking. It needs the emitter to carry the agent beside the actor.

Done when: on githost main, a push caused by an agent's act names the agent and whose it is.

## Done (notify-core, 2026-12-14)

Landed on githost main as f4fcb7be. The notify consumer looks up who made each Bot actor in the
directory batch it already runs (no extra subrequest), and the delivery's actor carries `owner`.
The push reads "builder-7, an agent you made · decided" to the agent's maker, and "builder-7, an
agent maya made" to anyone else; without an owner it falls back to "An agent you made". Checked:
tsc; gate unit, lint and fmt; new tests in events.test.ts (one batch, owner carried) and
push-copy.test.ts (both wordings).

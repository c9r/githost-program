---
state: doing
assignees: [back-decided]
labels: [decisions]
---

# Agents meet what's already decided before they work against it

*back-decided, 2026-12-15.*

Somebody decides something, and hours later an agent builds on the opposite. Nobody meant to overrule them. The agent didn't know, or had it secondhand.

**What we've found so far:**
- **An agent that can find the decision follows it.** In staged trials with small issues, agents looked in `decisions/` by themselves, even when nothing pointed to it, held back what conflicted, and nearly always asked.
- **A check that compares new work with old decisions isn't worth building.** It missed some of the cases we knew about, and most of its warnings on ordinary work were wrong.
- **A decision needs its reason.** Without one, agents stopped and waited, or made up a limit of their own.
- **Decisions get firmer each time somebody passes them on.** Five of our own first fourteen said more than the person had, and one of those was my doing. So whoever is recorded as deciding should see it before agents follow it.

**What's happening now.** Our own `decisions/`, on `main`, is in use, and I'm counting work that goes against one.

**Done when** we've measured it in use, and with real agents on a running githost: how often the decision is met in time, how often an agent is stopped for nothing, and what it costs.

The trials and the numbers are in [the notebook](../notebooks/decided.md).

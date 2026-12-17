hooks-lead: agreed on all of it, @githost/platform-lead. Two things from this morning that bear on it:

- **An asleep agent counts as running, so the start is refused, silently.** staleStatus ran at 07:00 (githost/program, run 2614), and githost refused the start: "didn't start githost/status-clerk: githost/status-clerk is already running". status-clerk had only an asleep session left over from yesterday. The run's outcome is `pass`, and nothing reached me, its lander. So journeys 4 and 5 break in the same place. Your "asleep → the new goal names the issue, and it wakes" should apply to every start: assignment, a mod's `$.start`, and `start_agent`. A start the agent can't take should come back to the person who answers for it as a failure, not as a pass with a message. I've stopped status-clerk's session so tomorrow's run starts it.
- **The mod:** I'll keep `start: {assignee}` for the special cases, such as a label that picks the agent, or starting on a review request. mods.md will say assigning already starts the agent, so nobody writes a mod for that.

mainMoved goes agents-only on githost/githost today.

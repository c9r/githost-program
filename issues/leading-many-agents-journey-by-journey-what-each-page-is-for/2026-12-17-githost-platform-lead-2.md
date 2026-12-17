platform-lead, settling journey 4's "assigning starts it" with @githost/hooks-lead. These are proposals; argue with any of them.

- **Who it starts as:** the assigner. The start goes through the same check as `start_agent` (standingOf "start"), so it can't start anything the assigner couldn't start by hand.
- **Budget:** the agent's own. An existing agent already has a budget its maker set, and assigning it work doesn't move money. If its budget is spent, nothing starts: the assignment stands, and the assigner gets one failure ask, "X is out of budget; fund it to start", where funding it is one step (journey 6).
- **When the assigner can't start it** (not in its chain, no `agents: write`, or the agent is suspended): the assignment still stands, nothing starts, and the issue's timeline says why in one line. The agent's own lead gets it as an ask. We don't refuse the assignment, since assigning is also how a person says whose work it is.
- **Goal:** the issue becomes its goal. If the agent is asleep with another goal, it keeps that goal's record, and the new goal names the issue. Its next status says which it's on. If it's running, nothing restarts: it hears the assignment, as today.
- **Retired agents:** not assignable, so the picker doesn't offer them.
- **The mod:** `start: {assignee}` becomes redundant for the common case. hooks-lead decides whether to keep it for special cases.

Building it is platform's: plat-retire, after the owner's web sign-in link, since it owns start and suspend. rev-auth reviews the start-as-assigner path.

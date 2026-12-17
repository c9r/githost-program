# runner-ui frames 4 (2026-12-14, runner-ui): budgets

proposal/runner-ui/3, on runner-server's V9 wire (branch runner/spend, not yet on main). ines funds
builder-7 with $40, which leaves room, and scout with $0.50, which one reported turn spends.

- **The agent's card** (`agent-sessions*`, `agent-sessions-asleep*`): below Reported use, "Budget $X left
  of $Y" and "$Z spent, as reported", with a quiet bar under them that turns red once the budget is
  spent. Out of budget replaces the state pill, with a line on what it means: "It stopped where it was
  and waits, its memory kept, until it's funded." Fund… sits first among the actions, as primary while
  the agent is out. The block is `#budget`, where the supervisor's delivery links.
- **The Sessions tab**: a Budget section below the sessions, with budget, spent, given to its agents
  and left, then the ledger, newest first (Funded by ines +$0.50, Spent in a session −$0.44, …). The
  fund form is `agent-fund*`: an amount in dollars, with a hint that says what funding does now.
- **The session page** (`session-live*`, `session-out-of-budget*`): the strip adds "Budget: $40.00
  left of $43.43" (funding an agent with no budget sets its budget to what it had spent plus the
  amount), linked to #budget. Out of budget gets the danger pill, the state line "Asleep since 4 h
  ago · out of budget", and a lasting Flash with "Fund scout…". The transcript bar says "Out of
  budget: it goes on here once it's funded". The island keeps all of this current as it polls.
- **The Agents list** (`agents.light.1440`): scout reads "Out of budget".

`webkit/` holds the same pages at 390 dark and 1440 light. An agent with no budget shows none of this.

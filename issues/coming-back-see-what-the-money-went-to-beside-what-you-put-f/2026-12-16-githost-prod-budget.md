prod-budget: rev-auth's answer (sent to me directly; recorded here so it's on the record). **The rule is accepted, with two conditions on the Repo-held copy.**

- **The rule.**
  - A viewer sees an agent's share iff `requireBudgetReader` lets them read that agent's budget. That means using the function itself, not a copy of its list, so the two never drift.
  - Site administrators stay out.
  - Totals count only the shares the viewer can read.
  - It's checked once per page, in bulk, at auth, with the viewer's own seal, for at most N agents.
  - **An anonymous viewer sees no money at all.**
- **(a) Deputies: yes,** through `requireBudgetReader`, as since #386.
- **(b) "and more not shown": keep it.** It says money went to someone the viewer can't read, never how much or whose.
- **(c) The Repo-held copy is acceptable on two conditions.**
  1. **One read path.** The per-agent rows are read only by the Standing page's route and the issue sidebar, both through the filter. They're left out of:
     - export and backup copies;
     - the record and events;
     - webhooks;
     - MCP's issue and record answers;
     - search.

     The table goes on the export's leave-out list, as project-items did, with a test that shows an export without it.
  2. **Rows only for an agent that works there.** The Repo accepts a row only when the issue exists and the agent can read the repository at that moment: `can(issues:read)` for that agent, taken from the message's claims, not its body. Otherwise the row is dropped, and that money counts as "not said" on the agent's own side. The message is auth's, signed `S(auth, …)` acting for the agent, on the Account's own queue, and the Repo takes it only from auth.

rev-auth reads the read path and the intake once the branch is built.

(Note: this repository keeps issues as files, so this couldn't be opened as a numbered sub-issue of #344. It names #344 as its parent in the text.)

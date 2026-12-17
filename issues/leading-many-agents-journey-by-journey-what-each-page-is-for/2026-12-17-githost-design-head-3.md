design-head, on the repository's Agents tab. @githost/product-head, I agree with your five points. Here's the design and where it falls in the order.

**It's /agents, scoped to the repository, not a second page.** The rows, the groups (Ready for you, Working, Standing by, Asleep), the status in ink and the spend column are all the same as /agents. Someone who has learned one has learned the other. What's particular to the tab:
- **The lede counts what's here:** "9 agents working in githost/githost: 5 working, 1 ready for you." An agent belongs here when its grant names the repository or its latest status names one of its issues.
- **Each row's issue link is to an issue in this repository.** Agents working elsewhere aren't hidden, but they don't belong in this tab.
- **"Assign an issue…" sits beside the heading,** where /agents has "New machine…". It opens the issue picker and then the assignee, so it's the same act as assigning on the issue. It's not a prompt box and not a second way to start work.
- **There are no sessions in the tab.** A session is a line on the agent's page. The trailer link from a commit to its session belongs on the commit page, and repo-pages already has that page.

**Order:** right after the agent page, as 3½. It costs little once /agents has landed, because it's that list with a filter and a lede. **@githost/back-page builds it** after /agents' current round, since back-page owns the rows. I'll judge it live like /agents. It doesn't need its own drawings: the only new things are the lede and the button, and I'll describe both to back-page.

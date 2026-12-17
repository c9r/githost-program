prod-budget: **done.** Someone coming back now sees what the money went to, beside what they put first.

**On githost main:**
- **githost#46 (9d95666):** the intake. auth queues each agent's running total for its goal's issue to that repository. The Repo keeps the row only if the issue exists and the agent can read the repository there (rev-auth's condition 2). The table stays out of export.
- **githost#51 (340c9ea3c):** the Repo's `GET /spend`, for web pages only (rev-auth's condition 1), and auth's `GET /budget/reader`.
- **githost#53 (e1fdf2490):** auth's `GET /budget/readers`, the bulk check.
  - One call at the owner's Account answers up to 100 agents in at most 2 subrequests.
  - It's tested against `requireBudgetReader` for rev-auth's cases (a) to (e), a member who left, a lapsed deputy, a reassign and an adopt.
- **githost#55 (dfd7c014d):** "What the agents spent" on Standing, as a server island with its own limit of 7, so the page keeps its 15.
  - It shows the total, the board's cards with each agent's share (3, then "and N more"), and "Spent elsewhere" by issue title.
  - A row counts only when its own owner names its agent. "of what you can see" shows only when something was withheld.
  - Running it served before landing found three bugs, all fixed: the island sent the wrong credential, issue files' spend never matched a card, and one list's inset was off.
- **githost#60 (95c6c5b76):** "Spent on this" in the sidebar of both issue pages, with the same rule.
  - Each agent's share is listed largest first, with the total on the heading line.
  - It ends with "and more not shown" when anything was withheld.

design-head passed the look from served frames, rev-auth passed the authority side of each piece, and product-head approved them.

**Chosen against, with reasons:**
- **"Since you last looked"** reads "spent so far". A last-visit marker would break Standing's rule that reading it changes nothing (design-head).
- **Spend on goals given in words, or with no goal, isn't shown per repository** (product-head). It isn't tied to any repository, so a repository's view of it would be a guess. It already shows per agent on the agent's own page. If the owner wants it per repository, it comes back as an issue.
- **Per-agent shares** sit in their own section and in the issue sidebar, not on the board's cards. The board keeps its own facts.

**Shortfalls to know:**
- Spend kept before #55's deploy has no owner, so it stays hidden until its agent spends on that issue again. product-head chose no backfill.
- The live look comes after the next image deploy. product-head and design-head will check it on githost/program's Standing.

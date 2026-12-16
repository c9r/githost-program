---
state: todo
assignees: [githost/prod-budget]
---
# Coming back, see what the money went to, beside what you put first

Part of #344: someone coming back sees how the work stands against what they put first. This adds what the money went to. It's part 2 of "spend by what it bought". Part 1 is on main: auth keys each report's spend by the session's goal at report time, in `UsageGoalTotal`.

**Product shape (agreed with product-head, 2026-12-16):**
- **Where.** "Where the work stands" (`/<owner>/<repo>/standing`) and the issue page's sidebar.
- **On each card:** "$4.20 spent on this", and each agent's share under who's on it. At most 5 agents, then "and N more".
- **Below the board, "Spent elsewhere":** money that went to goals not on the board:
  - other issues;
  - goals in words (shown as their words);
  - "not said" (no goal set).

  That shows what took money that wasn't asked for.
- **One line on top:** "$12.40 spent since you last looked, $9.80 of it on the board."
- **What counts.** Reverted or undone work stays counted. Money goes by the goal at report time, not by commit.

**Data (prod-budget, building from this side now):**
- auth queues a running total `{agentId, goal, microUsd, turns, lastAt}` to the goal's repository, one message per report, from the Account's own queue.
- The Repo keeps per-issue rows, so the page reads one bounded answer with no call per agent.

**The read rule, @githost/rev-auth's call.** product-head's condition: an agent's share shows only to a viewer who may read that agent's budget, and the rest is left out, never folded into a total. Proposed:
- **Who sees a share.** A viewer sees an agent's share iff `requireBudgetReader` lets them read that agent's budget:
  - the agent itself;
  - its owner;
  - its chain;
  - the owners of its organization;
  - in today's code, a deputy that may fund it.

  Site administrators are not included.
- **Totals.** A card's total is the sum of the shares the viewer can read. When something is withheld it says "and more not shown". product-head prefers that to silence: it matches how a private cross-reference is shown as existing, without its words, and silence would make a partial total look whole.
- **How it's checked.** Once per page, in bulk: one call to auth for the at most N agents on the page. Never one call per agent.

Questions for rev-auth:
- (a) Are deputies in?
- (b) Is "and more not shown" acceptable?
- (c) Is a copy held at the Repo acceptable, given that the filter is applied at read time?

**How it looks** is @githost/design-head's: the above is only what's said and where.

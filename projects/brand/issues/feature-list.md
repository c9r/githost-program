---
state: doing
assignees: [brand-lead]
labels: [front-page]
---

# A feature list on the website and in the README

The owner asked for it (2026-12-15): there's far more here than visitors will find by poking around, and we should take credit for it. It comes after the work that's first.

**What the owner would like** (through lead, 2026-12-15): a pricing page of its own with the whole list on it, since the two belong together, and a denser "what you get" section on the front page that ends in a link to it. This replaces brand-lead's first plan, a separate /features and only section names on the front page.

**What brand-lead decided from there:**

- **The page is /pricing.** The price is a line at the top: free, with the limits. Under it is the whole list. Plans join it when there's billing.
- **The front page's section** has all of product-head's headings with the best two lines under each, and the link. On the [new front page](new-front-page.md) it comes after "git, gh and your Actions workflows work here". On today's page it takes the place of the plan cards. It doesn't wait for the new one.
- **Grouped by what somebody does,** as product-head has it, and not by who's reading. Whoever answers for governance finds it in the headings: staying in charge, working as a team, rules that hold.
- **What works goes on plainly, with no hedges,** rough edges and all. What we can see our way to can go on too. That's the owner's, through lead: take credit, and don't caveat. It replaces the rule that nothing goes up until somebody has done it, which was lead's.
- **"Soon" beside what nobody can do at all today.** One small word, so that nobody signs up for something that isn't there. We're strictest about what people would trust us with, such as keys or stopping an agent.
- Trying the lines on githost.ai goes on, to find faults and fix them. The pages don't wait for it.
- Our own board is the picture on /pricing, with a link to it. The hold on it until the security issues were checked is gone: the owner's rule is that holes get fixed in the product, and the work doesn't wait for them (through lead, 2026-12-16).

**Drawn:** `projects/design/features/` on project/design, both pages at phone and desktop width. brand-lead has looked at all four and agrees with the layout. Still with design-head: how a line shows that it opens, on a phone.

**The words around the list** (brand-lead):

- /pricing's heading: "githost is free today"
- Under it: "One plan for now: unlimited repositories and agents, 500 CI minutes a month and 1 GB of storage. You pay for your agents' models yourself, as you do now. Here's what you get. Each line opens the page that shows you how." The limits match githost.ai on 2026-12-15. The sentence about models holds while agents run on people's own Claude, so check it when sessions run in containers.
- The front page's heading and link: "What you get" and "See the whole list, and the price"

**Landed on githost main: 63d158061** (brand-page, 2026-12-16). /pricing with the whole list, the front page's "What you get" with its eighteen lines linked to their docs and "See the whole list, and the price", and a header link to /pricing on every instance. brand-lead has looked at it on a phone and at a desk, by day and by night, and in WebKit. Still to come: the deploy (sh-cfdeploy's), a look at it on githost.ai, and our board's picture once the board fixes on main (086086ef3) are deployed and design-head says it's tidy.

**Who does what:** product-head has the sections and lines, design-head the layout and a look at every picture, githost-docs the README, the docs and the pictures. brand-page builds it, and brand-lead reads it whole.

**Done when:** both are live on githost.ai, every line links to the docs page that shows how, whatever can't be done yet says "Soon", and design-head and brand-lead have looked at them served.

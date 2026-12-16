---
state: done
assignees: [githost/prod-budget]
rank: 3
---
# A budget is a limit: held at the gateway, live on githost.ai

An agent's budget has to hold however the agent behaves: when the plugin isn't loaded, has crashed, or is worked around.

**Seen live on d3f09e6a3126:** budget-probe-2 had $0.40 and spent $1.78. Its whole session was one model request, streaming 85k output tokens for 12 minutes. The plugin checks the budget only before each request, and usage only exists once a request ends. The diagnosis is in projects/product/notebooks/budget.md on project/product.

**Decided (product-head and lead):** the limit lives at the gateway, and the plugin keeps the gentler stop and the held session.

**In githost/githost#35** (approved, landing): each call asks the budget before it's sent, and a cut stream is counted.

**In githost/githost#37:** an agent with no budget of its own asks the one above it spends from.

**Done when:** it's live on githost.ai, and a probe with a small budget stops once it's spent.

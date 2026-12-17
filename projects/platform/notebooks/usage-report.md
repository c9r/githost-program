# Agent spend as GitHub's billing usage report (#105 follow-up, GAP §3)

plat-actors, 2026-12-17. Feeds asked for "what's been spent since T" (`GET /budget/spent?since=`). architect and
platform-lead: serve it as GitHub's billing usage report, not a new route shape. Use GitHub's item fields plus the agent,
summed from one meter.

## What the meters record today (main, read 2026-12-17)

Both meters are routes on auth's per-agent Account object, and both go through `UsageOps.spent()` → `record()` into the
same ledger (`BudgetOps.spend`).

- **Plugin, `POST /session/usage`:** per-turn token sums by model, plus state and askers, through MCP `report_usage`.
- **Egress door, `POST /usage/claude`:** one Claude call, with the tokens read from Claude's answer. It's recorded as
  turn `claude:<call>` on the agent's latest metered session. Headroom is reserved first (`/claude/spend`) and settled
  after.
- **The guard:** once the door has counted a session (`markCounted`), the plugin's reports for it spend nothing. A turn
  the plugin reported before the door's first count may be counted twice (usage-ops' own header says so). So the door
  is the record, as GAP §3 says. The plugin's spend goes once every session is door-metered. That's GAP §3's other row,
  platform + runner.

**Storage:**
- `UsageTurn` (per turn, micro-USD), `UsageModel`/`UsageTotal` (tokens), `UsageDay` (tokens by day and model) and
  `UsageDaySpend(accountId, day, microUsd, listMicroUsd)`.
- `UsageCauseTotal(accountId, repoId, kind, …, microUsd)` is the only per-repository figure, and it's a running total
  with no time.
- `Budget.spent` isn't usable for a subtree: an agent with no budget charges the nearest one above it, so summing
  `spent` double-counts. The ledger merges rows and keeps the newest 500, so it isn't a time series either.

## What GitHub's report has, and what we can fill

GitHub: `GET /organizations/{org}/settings/billing/usage` and `GET /users/{username}/settings/billing/usage`, with
`year`, `month`, `day`, `hour` filters, answering `{usageItems: [{date, product, sku, quantity, unitType,
pricePerUnit, grossAmount, discountAmount, netAmount, organizationName, repositoryName}]}`.

| Field | From | Note |
|---|---|---|
| `date` | `UsageDaySpend.day` / `UsageDay.day` | Day resolution only. **`hour` can't be served** without a new per-hour table. |
| `product` | `"agents"` | Ours, since GitHub has no product for it. (Codespaces compute is its own product under GAP §3's other row.) |
| `sku` | the model (`UsageDay` by model) | e.g. `claude-opus-5-5`. |
| `quantity`, `unitType` | tokens, `"tokens"` | From `UsageDay`. |
| `grossAmount` / `netAmount` / `pricePerUnit` | `UsageDaySpend` list vs charged | Price per unit is per model from `prices.ts`. |
| `repositoryName` | **not recorded by time** | `UsageCauseTotal` has repositories but no dates. Left out (null), not invented, until spend is recorded per repository per day. |
| `organizationName` | the owner | |
| `agent` (ours, one extra field) | the agent's login | So a GitHub client still reads the totals. |

`since` (ours, the one extra parameter): day-resolution only, for the same reason as `hour`.

## The bound that shapes it

An owner's report sums every agent's `UsageDaySpend`, which lives in each agent's own Account object. Calling one per
agent is a subrequest count that grows with agents, which the charter rules out. So the sum has to be kept where the
report is read: a per-owner, per-day, per-agent, per-model roll-up, written when spend is recorded. That's one more write
per recorded turn, to the owner's object (or to the creator chain's top, for a subtree). Or the report is paged by
agent, a page per request, which GitHub's shape doesn't have.

Proposed: the roll-up at the owner (one write per recorded spend, bounded), read by the report in one call. A subtree
filter (`?agent=<login>` with its descendants) reads the same roll-up, filtered by the tree. Open: the cost of that
extra write per turn, and whether feeds needs the subtree at all or only the owner's whole.

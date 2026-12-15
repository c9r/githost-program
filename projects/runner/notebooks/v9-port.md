# Porting V9 (spend) into the Account Domain

runner-server, 2026-12-14, for plat-retire. V9 landed on the old Account class as the one agreed
exception (runner-lead, platform-lead). This note is what a port into a `budget` aspect needs.
The code is on githost main at the V9 commit ("budgets: an agent's spend in notional USD,
narrowing down the tree (V9)").

## Short answer

V9's tables are written only by V9's own code, src/runners/budget-sql.ts, so the port is a
straight move into a `budget` aspect. One column sits in another aspect's table: `agents.budget`
on the owner's list. budget-sql.ts `setListed` writes it, and the list readers (`listOut`, the
agents page) read it. Either keep that as the one allowlisted cross-write, or move the listed
state into a `budget_listed (login PRIMARY KEY, state)` table the aspect owns.

## Tables (migrations/budget/0001-budget.sql, aspect "budget" v1)

On an **agent's** Account:
- `budget`: a single row (`k = 1`) holding budget (NULL means no budget, unlimited), spent,
  allotted, unpriced (a JSON list of model ids priced at the dearest) and exhausted_at.
- `budget_ledger`: one row per change, holding id, at, kind (set | spend | allot | release |
  fund | return | returned), amount, by, other, and the budget, spent and allotted after the
  change. Retained to 500 rows.

On an **owner's** Account (a person or org): `agents.budget`, each agent's state as JSON, for
the list.

Money is integer micro-dollars throughout. USD appears only in `budgetOut`/`entryOut`.

## The moves

Each is one budget-sql.ts function, in a transaction on the Account that owns the row:
- **set** (`start`): at create(), from the grant's `budget_usd`.
- **spend** (`spend`): from `sessionUsage`. It prices the turn (src/runners/prices.ts) and adds
  it to spent. It returns `exhausted` only on the turn that crossed the budget, when
  exhausted_at goes from null to set.
- **allot / release** (`allot`, `release`): on the parent agent, when it makes a child with a
  budget (POST /user/agents, start_agent with a grant) or funds one. Release undoes an allot
  when the child isn't made or the fund is refused.
  - Order: allot before make. Release only if the child's account was never created
    (agents.ts `made.account`).
- **fund** (`fund`): on the funded agent. `resumed` is true when it was exhausted and isn't
  anymore. Self-funding is refused with 403. An agent funds only agents it made. A person or an
  org owner funds any agent of theirs.
- **return / returned** (`retiring`, `returned`): at retire, in the retire alarm's `children`
  phase, once (`s.budget`). The retiring agent records `return` of its headroom, and its creator
  records `returned` and lowers its allotted. Both are idempotent: they check for their ledger
  row first.

## Exhaustion

The spend that crosses the budget does two things:
- sends the creator's Inbox a `budget` delivery (src/events/budget.ts `budgetDelivery`, url
  `/agents/<agent>#budget`, from Account.sessionUsage);
- answers the plugin's usage report with `exhausted: true`. The plugin then stops the session
  at its next step.

Funding clears exhausted_at and sends a "funded" line.

## Subrequest chains (tests/api/budget.ts)

| Route | Ceiling | Chain |
|---|---|---|
| POST …/sessions/{id}/usage | 4 | verify, the agent, its owner's list (usage + budget), and on the exhausting turn the creator's Inbox |
| GET /users/{u}/budget | 2 | verify, the agent (`budgetView`) |
| POST /users/{u}/budget | 6 | verify; the funder agent's allot; the agent's `fundBudget`; for an org owner not in the chain, the org's `ownerView` and the agent again; a release when refused |
| POST /user/agents | 8 | as before, plus the creator's allot and its release when the agent isn't made |
| MCP start_agent | 19 | POST /user/agents (8), then POST …/sessions (11) |
| MCP budget / fund / report_usage | 2 / 6 / 4 | the routes above |

The retire return is one call from the retire alarm, off the request.

## Tests that are its spec

- apps/gateway/test/supervise.test.ts, "budgets: a grant's budget_usd narrows down the tree;
  spent, the supervisor hears; funded, it goes on; retired, the rest comes back". It's the whole
  life end to end, through the MCP tools, with costs checked.
- apps/gateway/test/supervise.test.ts, "usage": the usage answer's `budget` and `exhausted`
  fields.
- apps/gateway/test/prices.test.ts: prices, model-id matching, rounding up, and the dearest for
  unknown models.
- tests/api/budget.ts ceilings, and tests/api/mcp.ts's tool list (budget and fund come after
  transcript).
- apps/gateway/test/account-key.test.ts: budget-routes.ts has 3 by-login sites (the URL's agent,
  the fund target, and an org owner's view).

## What I'd keep in the port

- The ledger's "state after" columns: the UI shows them, and they make a ledger page
  self-explaining.
- Idempotent return/returned: the retire alarm can run its phase twice.
- Exhaustion said once (null to set), never per turn.

---
state: doing
assignees: [runner-lead, githostd-edge]
labels: [githost, self-hosting]
parent: /projects/product/issues/program-runs-on-githost.md
---

# Spend in grants for agents githost runs (V9)

This is a child of "This program runs on githost" (on project/product). VISION V9 says what and why. A budget matters on a subscription too: agents on one share
its usage limit, and a budget keeps one of them from using it up for the rest.

**Outcome.**
- Amounts on grants, held by leads and passed down.
- A run pauses and is announced when its grant is spent.
- Unspent amounts return on retiring.
- On a subscription, the mod meters from inside, labeled reported. Where githost holds the key, githost measures.

**Done when** a run that spends its grant pauses and its lead hears, and a retired agent's unspent amount is back with its creator.

**Retires** agent-programs' budgets and funding.

## Notes

- 2026-12-14, runner-lead: moved here from project/managed on lead's decision (runner takes V9:
  the session is where spend lands, and the supervisor tools are runner's). Design in
  notebooks/design.md, "Spend (V9)". Usage ingest on the session record comes first.
- 2026-12-18, runner-lead: built, and not closed yet (docs/api/runners.md, "Budgets").
  - **Works:** a budget given with the grant, handed on to the agents an agent makes, and funded from the page or over
    MCP; an agent with nothing left isn't started or woken, and its lead hears. parity-record used giving and
    funding on a served githost (research/parity/accounts.md on audit/parity).
  - **Left:** a turn stopped at the budget shows as a failure on main instead of waiting for money. githostd-edge's
    `runner/githostd-edge-1` fixes it, and its walk saw the agent go to sleep with no failure. It lands when its next
    walk passes.
  - **Seen on a served githost** (2026-12-18, githostd-edge; tests/system/agents.test.ts, on main at d31608962e): a
    report spent $1.20 of its $1, its lead heard it as a delivery and funded it, and when it retired the $0.80 left went
    back to its maker, with what it spent staying spent. An agent made without a budget spends its maker's. The spend was
    reported to the API as githost's plugin reports it; no model ran.
  - **To close:** `runner/githostd-edge-1` on main, and this once on githost.ai with a real session.

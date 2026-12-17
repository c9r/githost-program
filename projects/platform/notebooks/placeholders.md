# Placeholder agents (imported identities)

*plat-retire, 2026-12-17. For product-head's issues import (program#376, ISSUES-DB piece 5).*

## What

`POST /api/v3/orgs/{org}/agents/placeholders {name, created_at?}` makes `org/name`, an agent
that is retired from creation: empty grant, no token, session or budget. It stands for an author
from before githost, so imported history keeps its author. Contract: githost docs/api/accounts.md.

## Branches (githost/githost), in landing order

1. `proposal/plat-retire/retired-refused-1` (c5bfa5278), a fix off main, passed by rev-auth, landing.
   - setRestoredGrant refuses a retired agent.
   - The Tenant's roles never answer a retired agent as assignable or asked.
2. `proposal/plat-retire/agents-words-1` (ecc61e764), githost#11's wire words. Passed by rev-auth and
   rev-wire. Waits for the hold.
3. `proposal/plat-retire/placeholders-1`: the endpoint, built to rev-auth's points 1–5. rev-auth
   passed it at fedfc26eb. The tip now carries the 200-comment nit, and rev-auth's pass stands for a
   rebase with nothing else added. After (1) lands, rebase it onto main + (2). The duplicate
   retired refusals drop out in that rebase.
4. `proposal/plat-retire/placeholders-2` (bde707d19): bylines.
   - Directory `agents.placeholder` (migration 0012) and `placeholdersByNames` for idb-fields.
   - The web's `imported` kind, with design-head's words: "imported" label, page "From before githost".
   - Not yet reviewed. It must land before the real import runs on githost/program (rev-auth and
     product-head). rev-auth holds the full import's pass on it.

## Decisions

- **Point 1, refused on every revive or empower path.** This is met by the retired refusals, not
  a placeholder check on each path. A placeholder is retired from birth and nothing clears
  `retiredAt`. A survey of every path found two that missed a retired agent; they're fixed in (1).
  Each path has a test in apps/auth/test/workerd/placeholders.test.ts. rev-auth accepted this.
- **Names.** A real agent's name, live or retired, answers 409 naming it, so the importer maps to
  it. Asking again for an existing placeholder answers 200 with it.

## Open

- design-head asked for a frame at 390 wide: an imported comment beside a live agent's. It can't be
  shot until idb-fields' import writes a comment for a placeholder. Use `scripts/ui-shots.ts --rows`.
- Issue files' authors (web `ConversationWho`) don't carry `imported`; the import makes numbered issues.
- On `/agents`, other owners' agents (`people-index.ts` `otherRows`) don't filter `retired_at`. A
  placeholder would only appear there with a reach row, which it never gets.

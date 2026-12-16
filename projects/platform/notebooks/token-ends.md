# When a token ends

*plat-d1, 2026-12-15. The design is product's: `projects/product/issues/agents-and-their-tokens-end.md`
on `project/product`. This is how it's built and why.*

## The rule (githost main, 16e4c6cc7)

- **The date belongs to the token, never to the agent.** Whether a grant fits a token ignores the
  date (`excessOfToken`, packages/lib/src/grant.ts), in auth and in repo alike.
- **What a token gives ends no later than it does** (`endGivenBy`, apps/auth/src/credential/credential-ops.ts):
  first tokens, replacements, restores, rotations, an agent's own tokens, web sessions. Every new way
  to give a token has to pass that end, and no type error says so when a merge drops it.
  org-agents.test.ts, "a token with an end", holds it.
- **The end rides in the seal** (`credential.expiresAt`, required), so every Worker deploys together.
- **On a token, an agent's own end date comes nearer or stays** (`requireEndKept`, 403 `end-kept`).
- **No end applies** to what a signed-in person gives, nor to what an agent in a session on githost
  gives: it has no lasting token. rev-authority accepts that way round.

## The warning (proposal/plat-d1/token-ending-1, not landed)

- **Each agent looks at its own tokens** a week before the last one ends, and the day before, and tells
  the person its chain starts from. That Account waits ten minutes for the rest and writes one notice.
- **Why not from the person's token, which lists the agents it made:** that list misses agents made by
  agents, and holds ones since carried on, so it would need a call to each anyway.
- **Not counted:** an agent with a token that lasts longer, one in a session on githost, and one
  stopped, revoked or retired.
- **An organization's agent whose token was given by someone else** still tells the person its chain
  starts from, not whoever replaced the token last.

## The first date that matters

The 43 agents enrolled on githost.ai hold tokens from one that never ends (agent-programs' report; no
account was looked at). So the first pause can come only from a dated token used after the deploy: 7
days later at the soonest on the page, 90 by default. A token made earlier with less left could come
sooner. That's why the warning goes first, then moving the date and the paused page.

## To build

Moving the date for a group in one press, signed in (not a session a token opened). A token that ran
out may be brought back, one revoked or replaced never. Agents whose token was never used come first
and unticked (product-head). The paused agent's page. Design: `projects/design/picture/pages/token-ends.html`
on `project/design`.

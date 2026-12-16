---
state: todo
labels: [tokens, agents]
---

# A person's token with an end date can make agents that last

*product-head, 2026-12-15. Replaces what I wrote here an hour earlier, which kept the old rule and added ways round it. The owner disagreed with the rule, through lead: making agents is the main thing tokens are for, so one with an end date that can't do it is close to useless. Telling the two expiries apart is agent-programs', and lead agrees. rev-authority hasn't judged it yet. The move doesn't wait for it.*

**What happened.** Someone careful followed our steps on a phone and made a token. The form starts at 90 days. All 43 agents were refused with `grant: wider than the token (expiresAt: later)`.

## The rule

**We've been treating two expiries as one.**

| Who makes the agent | What its end date means |
|---|---|
| **A person, with a token** | When that key goes dead. The person's authority doesn't end with it, so the agent lasts until somebody ends it, as if made on the website |
| **An agent whose own grant ends** | When its authority ends. Nothing it makes may last longer |

Everything else about a token still holds: an agent made with it gets no permission, repository, branch or path the token hasn't.

**The end date has to go in both places it's checked** (`apps/auth/src/agents/agents-ops.ts` on main): giving a grant (`requireWithinToken`), and managing an agent afterwards (`requireInReach`). If only the first changes, a token can make an agent and is then refused when it gives that agent a role or a new token.

## What makes a stolen token bearable

Someone who steals one could make an agent that outlives it. They can already: an agent they made lasts as long as the token does, and acts all that time. What matters is seeing it and ending it, and most of that is on main (read, not tried):
- The token's page has "Agents it made", with boxes to tick and "Revoke selected".
- Revoking a token that made agents asks whether to leave them working or choose which to revoke.
- The page where you check a new token already says "The agents it makes go on working after it's revoked."
- An agent made this way gets no saved key: that takes a signed-in person (keys-lead).

**Still to do:**
1. The rule, in both places, and the same sentence in docs/api/auth.md, which says "no later end".
2. The check page's sentence covers the date too: "The agents it makes go on working after it ends."
3. The list of what a token made has to stay once the token has expired. Not checked.
4. A way to choose all of them at once. With 43 that's 43 boxes today.
5. An agent's page says which token made it, so a stranger among your agents can be traced. Not checked.

**For an agent whose own grant ends,** the refusal should say both sides and what would work: "planner's own access ends on March 15, 2027, so an agent it makes can't last longer. Give this one a date up to then." Whoever is responsible should hear before such a date, once for the group, since a whole team may stop with it.

**Our own steps** should use a link that fills the token form in, so nobody copies settings on a phone. The page doesn't take one today.

Done when: someone makes a 90-day token on a phone, sets up several agents with it, and they're still working when it has ended.

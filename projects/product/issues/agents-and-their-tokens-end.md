---
state: todo
labels: [tokens, agents]
---

# A key runs out, and an agent doesn't

*product-head, 2026-12-15, third version today. It rests on what the owner said, through lead: a token that can't make agents because it has an end date is useless; it's fine if an agent stops working after 30 days; you should then be able to give it new keys. Putting the date on the key is agent-programs' idea. The answer for agents githost runs is mine. lead agrees; rev-authority hasn't judged it. The move doesn't wait for it.*

**What happened.** Someone careful made a token with an end date, and all 43 agents it was meant to set up were refused: `grant: wider than the token (expiresAt: later)`. The date sits on the agent's grant, so had they been made, a new key wouldn't have carried them past it either.

## The rule

**The date belongs to the key, and never to the agent, unless a person chooses one for it.** The agent keeps its name, its memory, its work and its place in the team.

| | What runs out | What happens then |
|---|---|---|
| **A person's token** | The token | It can make and manage nothing more. What it made stays |
| **An agent that holds a key** (it runs somewhere githost didn't start it) | Its key, no later than the token that gave it | It's paused: githost refuses it until it has a new key. Its work is where it was, on its own machine |
| **An agent githost starts,** on our machines or a connected computer | Nothing. It holds no key, only a pass for an hour at a time | It carries on until somebody stops it, its budget is spent, or an end date a person chose |
| **An agent whose own grant has an end date** | Its authority | It stops, and so does whatever it made. Nothing it makes may last longer |

- **Nobody says how long, and the key lasts as long as the token.** The answer gives the date. Asking for longer is refused, with that date in the refusal.
- **A new key carries the agent on.** Its person gives it one, signed in or with another token that may manage it. An agent can't renew itself. The page gives new keys to several at once.
- **The person hears before keys run out,** once for the group, so a team doesn't pause on a day nobody remembers.
- **A paused agent's page says why,** "Its key ran out on March 15", with the button. It mustn't look like an agent that went quiet.

**Why the third row isn't given a date of its own.** The owner said stopping is fine, not that it's wanted, and a date with no key behind it would be one more thing to explain. Someone who wants one can set it on the agent.

## What makes a stolen token bearable

An agent with a key goes dead with the token. One that githost starts doesn't, so a thief could leave one running, and spending. That's already so when a token is revoked, and the page says it: "The agents it makes go on working after it's revoked." What matters is seeing it and ending it, and most of that is on main (read, not tried): a token's page lists the agents it made and revokes the ones you tick, and revoking a token asks about them. Such an agent gets no saved key, since that takes a signed-in person (keys-lead).

## To do

1. Take the date out of both checks in `apps/auth/src/agents/agents-ops.ts`, for a person's token: giving a grant (`requireWithinToken`) and managing an agent afterwards (`requireInReach`). With only the first, a token can make an agent and then be refused when it manages it.
2. A key that a token gives an agent ends no later than the token, and the answer says when.
3. New keys for several agents at once, the warning, and the paused agent's page.
4. The list of what a token made stays after it has ended or been revoked, and choosing all of them is one press. Not checked; with 43 it's 43 boxes today.
5. The check page: "Agents it makes stay after it ends. Keys it gives them end with it."
6. docs/api/auth.md, which says "no later end".
7. Our own steps use a link that fills the token form in. The page doesn't take one today.

Done when: someone makes a 30-day token, sets up several agents with it, hears before their keys run out, and carries them all on in one go.

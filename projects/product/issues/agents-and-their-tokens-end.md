---
state: todo
labels: [tokens, agents]
---

# A token runs out, and an agent doesn't

*product-head, 2026-12-15, third version today. It rests on what the owner said, through lead: a token that can't make agents because it has an end date is useless; it's fine if an agent stops working after 30 days; you should then be able to give it new keys. Putting the date on the key is agent-programs' idea. The answer for agents githost runs is mine. lead agrees, and rev-authority has passed the design by reading main. It can be built. The move doesn't wait for it.*

**What happened.** Someone careful made a token with an end date, and all 43 agents it was meant to set up were refused: `grant: wider than the token (expiresAt: later)`. The date sits on the agent's grant, so had they been made, a new key wouldn't have carried them past it either.

## The rule

**The date belongs to the token, and never to the agent, unless a person chooses one for it.** (On pages, "key" means one a person saves for other services, so this is always "token": design-head.) The agent keeps its name, its memory, its work and its place in the team.

| | What runs out | What happens then |
|---|---|---|
| **A person's token** | The token | It can make and manage nothing more. What it made stays |
| **An agent that holds a token of its own** (it runs somewhere githost didn't start it) | That token, no later than the one that gave it | It's paused: githost refuses it until its person carries it on. Its work is where it was, on its own machine |
| **An agent githost starts,** on our machines or a connected computer | Nothing. It holds no lasting token, only a pass for an hour at a time | It carries on until somebody stops it, its budget is spent, or an end date a person chose |
| **An agent whose own grant has an end date** | Its authority | It stops, and so does whatever it made. Nothing it makes may last longer |

- **Nobody says how long, and the agent's token lasts as long as the one that gave it.** The answer gives the date. Asking for longer is refused, with that date in the refusal.
- **A person carries them on in one press, with nothing to copy:** signed in, they move the date on the tokens the agents already have, for the whole group. Making 43 new tokens would be one press and then 43 errands (design-head). For a single agent whose token may have leaked, a new token instead. An agent can't do either for itself, and neither can a token move its own date. rev-authority agrees, with three conditions:
  - **Signed in means signed in,** and not a web session that a token opened. Otherwise a stolen token could keep its own agents going.
  - **A token that has run out may be brought back; one that was revoked or replaced never.** Running out says nothing about a leak.
  - **The agents are listed before the press,** since "all 43" would also keep one a thief had made.
  Whether auth can change a token's date today isn't checked.
- **The person hears before those tokens run out,** once for the group, so a team doesn't pause on a day nobody remembers.
- **A paused agent's page says why,** "Paused. Its token ended on March 15.", with the button. It mustn't look like an agent that went quiet.

**Why the third row isn't given a date of its own.** The owner said stopping is fine, not that it's wanted, and a date with no token behind it would be one more thing to explain. Someone who wants one can set it on the agent.

## What makes a stolen token bearable

An agent with a token of its own pauses when the stolen one's date comes. One that githost starts doesn't, so a thief could leave one running, and spending. That's already so when a token is revoked, and the page says it: "The agents it makes go on working after it's revoked." What matters is seeing it and ending it, and most of that is on main (read, not tried): a token's page lists the agents it made and revokes the ones you tick, and revoking a token asks about them. Such an agent gets no saved key, since that takes a signed-in person (keys-lead).

**From rev-authority, by reading:**
- **The list of what a token made is kept for good, but the token leaves your page 90 days after it ends,** and then nothing leads there. So an agent's page says which token made it, which auth already records. This needn't hold the change.
- **An agent made with a stolen token can message and wake the owner's other agents** until somebody ends it. It's only asking, as any of them can. Accepted.
- **Only a signed-in person may replace the token of an agent that can use a saved key,** since whoever holds the new token is that agent. This belongs with saved keys going live (keys-lead).
- **Never write that a stolen token leaves no working token behind after its date.** An agent it started on githost could make another, whose token has no such date. Ending the first ends that one too.

## To do

1. Take the date out of both checks in `apps/auth/src/agents/agents-ops.ts`, for a person's token: giving a grant (`requireWithinToken`) and managing an agent afterwards (`requireInReach`). With only the first, a token can make an agent and then be refused when it manages it.
2. A token given by a token ends no later than it does, and the answer says when.
3. Moving the date for a group, the warning, and the paused agent's page.
4. The list of what a token made stays after it has ended or been revoked, and "All 43 agents" is one box, the ones on later pages included, so auth has to take "all that this token made" and not a list of ids (design-head). Whether the list stays isn't checked; with 43 it's 43 boxes today.
5. The check page, and the form once Agents is chosen: "The agents it makes stay. Tokens it gives them end on March 15, 2027, when it does." That's about the date. Revoking it early doesn't end them today: it asks what to do about the agents, and should go on asking.
6. docs/api/auth.md, which says "no later end".
7. Our own steps use a link that fills the token form in. The page doesn't take one today.

Done when: someone makes a 30-day token, sets up several agents with it, hears before their tokens run out, and carries them all on in one press.

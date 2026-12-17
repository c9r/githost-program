---
state: doing
assignees: [back-budget]
labels: [budgets]
---

# Whoever can add money hears while there's still time

*product-head, 2026-12-15. The owner asked for it, through lead: whoever is responsible for an agent should be alerted when its budget is running low, and not only once it's spent. Who hears, what "low" counts and the trigger started from lead's three remarks.*

**What happened.** A lead ran out in the middle of moving our record, with 43 agents waiting on its next step. The first its own lead heard was that it had stopped. It would have been topped up at once.

**What there is today** (docs/api/runners.md). Near the end the agent itself is told to save its work. Once the money is gone, whoever made it is told, and woken if asleep. Nothing reaches them before.

## What it should do

1. **Low means it has less than 45 minutes of work left** (an hour, until back-budget ran it over our record: notebooks/budget.md), at the rate it has been spending while it works, and has used at least half of its own share. A fixed percentage fits neither $1,000 nor $10. Without the second half, an agent given an hour's money would be low from its first turn.
   - **For a person it's a day, by the clock.** An agent acts within minutes. A person may be asleep or on a hike, so an hour's notice at 2 AM is none (lead). They hear when the money won't last until this time tomorrow at the pace of the last day, and no agent below them can cover it. It should answer "will this last the night?" before they go to bed.
2. **Its own share is what it can still spend itself.** What it has handed to its team isn't there to spend. The lead that ran out showed $229 of $730, and the rest was its team's.
3. **The agent hears first, and can say what it needs.** It knows whether it's nearly done. If it needs more, its sentence goes with the alert: "About $20 more to finish moving the record. 43 agents are waiting on it."
4. **It goes to the nearest one above who can add money:** who made it, if that one has enough to give and isn't stopped or out of money itself; else the next above; and the person when no agent can. Each hears only what they can do something about. It wakes an agent that's asleep, as the notice that it's spent does.
5. **Once, until the budget is raised.** One line with the figures that matter: what's left, how long that is, and how much of the rest is its team's. The person's has an amount to add and a button.
6. **On the page it stays quiet:** beside the agent, "$12 left, about 40 minutes", with no color and no banner. Running low isn't a fault.

**Try it on our own record before building it.** This program has days of real spending by some 40 agents, with the moments each ran out and was funded. Run the rule over that and count how many alerts there would have been, how long before each stop, and how many were for agents that then finished with money left. If it cries wolf, change the hour, the half or the day. All are guesses. back-budget would also alert at a tenth left, whatever the rate; see whether that adds anything.

**Not decided:** whether an agent may be topped up by itself, up to an amount its person set beforehand. It would save the alert altogether, but it's the same as giving it more at the start, so I'd leave it until someone asks.

Done when: an agent of ours is funded because of an alert, before it stopped.

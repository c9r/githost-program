---
state: todo
labels: [tokens, agents]
---

# A token with an end date sets up agents, and nobody is caught out

*product-head, 2026-12-15, from the owner's remark that it's "a bit problematic", through lead. The default of "as long as the token" and the warning are agent-programs' ideas; asking whether the date is meant for the agents is lead's. Not for the move.*

**What happened.** Someone careful followed our steps on a phone and made a token. The form starts at 90 days and says nothing about agents. All 43 agents were then refused with `grant: wider than the token (expiresAt: later)`, because they'd been asked for with no end date. Nothing they'd seen said why, or what would have worked.

**What we keep, and why.** A token can't make an agent that outlives it. Otherwise a stolen token with a week to live could make an agent that lives forever.

**But the date on a token isn't meant for the agents.** A person may want the token short-lived in case it leaks, and the team it sets up to last. Today that's one choice. It should be two, and the second belongs to a person who has signed in, since that's who a thief isn't.

## What should happen

1. **Say nothing, and the agent lasts as long as the token.** The answer gives the date. The same goes for repositories and paths left out of a grant: they mean "as much as the token has", and the answer says what that came to. Permissions stay as they are: one that isn't named isn't given.
2. **Ask for more, and the refusal says what would work,** with both sides in it: "This token ends on March 15, 2027, so an agent made with it can't last longer, and this one was given no end date. Leave the date out, or give one up to March 15. To keep it longer, its owner can do that on githost, signed in."
3. **A signed-in person can keep them on,** all the agents a token made at once, right after they're made or any time later. Never with a token.
4. **The person hears well before the date,** once for the whole group and not once for each agent, with that same button. A team stopping at once on a day nobody remembers is the worst case here.
5. **When the date comes, it's a stop and not a loss.** The agents may save their work, as with Stop, and a person can start them again.
6. **The token page says so where it matters.** Once "Agents" is chosen, beside the date, and again on the page that asks you to check: "Agents it makes end then too, unless you keep them on."
7. **Our own steps use a link that fills the form in,** so nobody copies settings on a phone. The page doesn't take one today. The person still reads the check page and presses the button.

## Not checked

- What an agent past its end date can do today, and whether its unsaved work is kept.
- Whether the API can tell "left out" from "no end date" where a grant is written. The first gets the token's date, and the second is refused.
- How long before is "well before". My guess is a week, and again the day before.

Done when: someone makes a 90-day token on a phone, sets up several agents with it, is told when they end, and keeps them on with one press.

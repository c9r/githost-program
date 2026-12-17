# "GitHub for people and agents"

## What it's for
The spark was a phone call. A client rang: "their invoices had gone out with the wrong vat on." It took two hours to find out an agent had changed it.

> "the thing that actually hurts is a client rings and asks why something changed and nobody here can say because an agent did it, so it's really that anyone here can answer for anything an agent did."

This is a place where people and agents work side by side, not just a log of what happened. (Asked to choose, I said "the first one, i think".)

**When nothing here covers your case,** choose what lets anyone here tell a client what changed, why, and who said yes.

## Who it's for
- **Anyone here**, above all whoever picks up when a client rings.
- **Clients**, who get the answer. Nobody has said they'd use it themselves.
- *Guess:* we're a small company that builds and runs systems for clients. This rests on the VAT call and "a client's live system".
- *Guess:* some people here don't read code, so answers should be in plain words. This rests only on "anyone here".

## An ordinary day
*(An imagined example, not yet confirmed.)* A client asks why their VAT rate changed. Whoever picks up finds the change while still on the call: what changed, when, which agent did it, why, who asked for it, and who said yes.

## Limits
- **Anything that touches a client's live system needs a yes from a named person, just before it hits.** "that's the bit that matters": it's where a client feels a mistake. However the change gets there, a merge alone isn't that yes.
- **The rest can just go.** "we can't check everything, we'd drown." *Guess:* it still has to be recorded, because we must answer for "anything an agent did".
- **Code stays in GitLab.** "we already run that, i don't want to host git."
- **Take over from Porter "bit by bit, not on one big day".** *Guess at the reason:* it works, and people depend on it today.

## What we already have
- **Porter:** "a pile of python scripts" that "starts agents and posts what they did into slack, it works but everyone's sick of it".
- **GitLab**, which we run, with our code in it.
- **Slack**, where Porter posts.

## What we don't know
- How the VAT change reached the client, so we can't say whether this yes would have caught it.
- How many of us there are, who answers clients, and who reads code.
- Which systems count as a client's live system, and how agents reach them today.
- What people are sick of in Porter, and what they'd miss.
- Whether a yes must also cover putting a bad change right in a hurry.

## What stays mine to decide
*(The first two are settled above. The others are guesses, because they change what we promise clients or who carries the blame.)*
- Any change to the rule about the named yes.
- Moving code out of GitLab, or hosting git.
- Who may say yes, and for which clients.
- Whether clients ever see any of this directly.
- When a part of Porter is switched off for good.

Everything else is for whoever does the work.

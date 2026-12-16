# "GitHub for people and agents"

*Quoted words are the owner's. Guesses are marked, with what they rest on. The conversation ended before every question was answered.*

## What it's for

**"Anyone here can answer for anything an agent did."**

A client rang: their invoices had gone out with the wrong VAT. The person who picked up promised to ring back, then took two hours to find out an agent had changed it. "The thing that actually hurts is a client rings and asks why something changed and nobody here can say because an agent did it."

It should be the place where people and agents do the work, not only a record of it afterwards (the owner's choice: "the first one, i think").

When something comes up that this page doesn't cover, choose what would let whoever picks up the phone explain it to the client.

## Who it's for

- **The people here**, including those who had no part in the change.
- **The agents** working beside them.
- **Clients**, who feel the result. *Guess: they don't use it themselves; in the story, they ring.*

*Guess: this is a small company running systems for its clients. Rests on "a client's live system" and the VAT call.*

*Guess: to answer, a person needs what changed, when, which agent, why, who asked, who said yes and what else it affected, fast enough for the same call. Rests on the two hours.*

## Limits

- **Anything that touches a client's live system waits until "a named person says yes".** *Guess at the reason: clients bear the mistakes, and someone must be able to answer for them.*
- **"The rest can just go."** "We can't check everything, we'd drown." It must still be answerable.
- **Don't host git.** The code stays in GitLab: "we already run that".
- **Take over from Porter "bit by bit, not on one big day".** *Guess at the reason: it works, and people rely on it.*

## What exists

- **Porter**: "a pile of python scripts" that starts agents and posts what they did into Slack. "It works but everyone's sick of it."
- **GitLab**, run in-house, holding the code.

## Not known

- Whether the VAT change was made directly in a live system or arrived through a code change.
- If a merge later deploys to a client, whether the yes belongs at the merge or just before it goes live. Until the owner answers, treat such a merge as touching the live system.
- Who may say yes, and what happens when they're away.
- What in Porter people are sick of, and what they'd miss.
- Which systems agents can change today, and what record each keeps.

## The owner decides

- What counts as touching a client's live system, and any exception to the yes.
- Who the named people are.
- When each part of Porter is switched off. *Guess: rests on the wish to go bit by bit.*
- Any change to this page.

Everything else is left to whoever does the work.

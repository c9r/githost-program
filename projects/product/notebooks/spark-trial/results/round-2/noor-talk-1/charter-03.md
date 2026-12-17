# Anyone here can answer for anything an agent did

## How it started

The person's first message, whole:

> GitHub for people and agents

Asked what hurts, they said:

> the thing that hurts is a client rings and asks why something changed and nobody here can say, because an agent did it. so it's really: anyone here can answer for anything an agent did

## What it's for

It's for the people at a company whose agents do work that reaches its clients.

A couple of weeks before this was written, a client rang because their invoices had gone out with the wrong VAT. The person picked up, said they'd ring back, and spent two hours in Slack and git history finding out that an agent had changed it. They're "not sure we ever found the why, just that an agent had done it."

The test is that call. Whoever picks up can say what changed, when and why while the client is still on the line. "While still on the line" was our wording; they didn't object to it.

Finding the change faster is only half of it. As far as they know, the why was never found, so it may never have been recorded.

## What they've settled

- **A named person says yes to anything that touches a client's live system.** "The rest can just go." The reason: "we can't check everything, we'd drown." Adding approvals elsewhere works against this.
- **It takes over from porter "bit by bit, not on one big day."** Porter works, and people rely on it until each piece has moved.

## What they already have

Porter: "a pile of python scripts" that starts agents and posts what they did into Slack. "It works, everyone's sick of it." There is also git history. We haven't seen any of it.

## Guesses

- Work that goes ahead without a yes still has to leave its why behind. This rests on "anything an agent did". We put it to them and had no answer yet.
- The why includes who or what asked for the change, and what the agent was going on. This rests on the VAT story.
- Whoever says yes should understand the change well enough to answer for it. This rests on the yes belonging to a named person.

## What we don't know

- Who "anyone here" is: how many people, and whether they can read a commit or need plain words to say to a client. We asked; the conversation ended first.
- What the company does for its clients, and what counts as a client's live system. It's also unclear whether the VAT change would have needed a yes.
- What people are sick of in porter, and which piece should move first.
- Whether answers should reach people in Slack or somewhere else.
- How much of "GitHub" they meant: a place to host the work, or only the record of who did what and why.

## What stays theirs

- Who the named people are, and where the line around a client's live system falls.
- When each piece of porter is switched off.
- Anything that would go to a client.

The rest is for whoever does the work to decide.

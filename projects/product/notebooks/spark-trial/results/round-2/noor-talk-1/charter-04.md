# Anyone here can answer for anything an agent did

## How it started, in their words

> GitHub for people and agents

Asked what was behind that:

> huh. yeah, actually the thing that hurts is a client rings and asks why something changed and nobody here can say, because an agent did it. so it's really: anyone here can answer for anything an agent did

> last time was a couple weeks ago. a client rang, their invoices had gone out with the wrong vat on. i picked up, said i'd ring back, and it took me two hours to find out an agent had changed it

The second message is the aim. The first is where it began.

## Who it's for

Nine people looking after systems for about twenty clients. Clients feel the result, but nothing said so far suggests they'd use it themselves.

## What good looks like

A client rings about their VAT. Whoever picks up has never touched that client's invoices. Before the call ends they can say what changed, when, and why. Nobody has to say "I'll ring you back".

The person searched Slack and git history and learned that an agent had made the change. On the why: "not sure we ever found the why". So the reason may never have been recorded, and better search alone may not fix this.

## What they've settled

- **A named person says yes to anything that touches a client's live system.** It's one person, by name.
- **The rest can just go.** Their reason: "we can't check everything, we'd drown." Adding approvals elsewhere works against this.
- **Work nobody checked still records its why.** A client can ring about that too.
- **It takes over from porter "bit by bit, not on one big day".** Porter works today, so whatever hasn't moved yet has to keep working.

## What they already have

Porter: "a pile of python scripts" that starts agents and posts what they did into Slack. "it works, everyone's sick of it." There's also git history. No agent on this program has seen porter's code yet, unless it has since been added here.

## Guesses

- **Answers are in plain words someone could read out to a client, with the commit linked underneath.** Asked about this, they said "not sure on commits vs plain words, whatever you think". This was my choice, and they can overturn it.
- **The why includes who or what asked for the change, and what the agent was going on.** This rests on the VAT call, where knowing an agent did it didn't answer the client.
- **The person who says yes should see enough to answer for it later.** This rests on the aim: a yes given blind leaves nobody able to explain the change.
- **This is for the nine of them, not a product to sell.** Everything they've described is their own work, but I didn't ask.

## What we don't know

- What people are sick of about porter. I asked and have no answer yet. It matters because a replacement could repeat the same fault, for example by posting more into Slack.
- Which of porter's jobs should move first.
- Where porter's code lives, and how agents reach clients' live systems today.
- Who can say yes for which client, and what happens when that person is away.
- What counts as touching a live system in the unclear cases. Would the VAT change have needed a yes?
- Whether changes agents made before this starts need explaining too.

## What stays theirs to decide

- Who can say yes, and for which clients.
- Any change to where the line sits between needing a yes and just going.
- When each of porter's jobs moves over, and when porter is switched off, because client work depends on it.
- Anything sent to a client.

How it's built, and in what order, is for whoever does the work, within the limits above.

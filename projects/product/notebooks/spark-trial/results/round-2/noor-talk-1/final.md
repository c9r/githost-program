# Anyone here can answer for anything an agent did

## The first message, whole
> GitHub for people and agents

Asked what was behind it, they said:
> the thing that hurts is a client rings and asks why something changed and nobody here can say, because an agent did it. so it's really: anyone here can answer for anything an agent did

The second quote is the aim. The first is where it started.

## Who it's for
Nine people looking after systems for about twenty clients, with agents doing some of the work. Behind them, the clients who ring.

## The call it has to pass
A couple of weeks ago a client rang: their invoices had gone out with the wrong VAT on. The person who picked up said they'd ring back, then spent two hours, mostly in Slack and git history, finding out an agent had changed it. They're not sure anyone ever found out why.

Next time, whoever picks up, even if they've never touched that client's work, can say what changed, when and why while the client is still on the line.

The why seems never to have been recorded, or not where anyone could find it. Better search alone may not have helped. The reason has to be captured when the work is done.

## What they've settled
- **A named person says yes before anything touches a client's live system.** A person, by name, so there is someone who can answer for it.
- **"The rest can just go."** In their words: "we can't check everything, we'd drown." Don't add approvals elsewhere.
- **Work nobody checked still leaves its why.** A client can ring about that too.
- **It takes over from porter "bit by bit, not on one big day".** Porter works and they rely on it, so it keeps running until each piece has been taken over.

## What they already have
- **Porter:** a pile of Python scripts that starts agents and posts what they did into Slack. "It works, everyone's sick of it."
- **The Slack posts:** "kind of useful". Don't drop them without asking.
- **Git history** of the changes.

## Guesses, open to correction
- **Answers are in plain words someone could read out to a client, with the commit linked underneath.** They weren't sure and left this to us. It rests on "anyone here": we don't know that all nine read code.
- **A why says who or what asked for the change and what the agent was going on.** This rests on the VAT call, where knowing an agent did it wasn't enough.
- **If the why isn't known, the record says so.** A made-up reason read out to a client is worse than none.
- **This is for the nine of them, not a product to sell.** Everything they described is their own work. They haven't said so outright.

## What we don't know
- Why everyone is sick of porter. They aren't sure, but don't think it's the Slack posts specifically. Ask the people who use it before copying how it works.
- Everything porter does today, and which piece is the safest to take over first.
- Where a client's live system begins. Would the VAT change have needed a yes? Until they've said, treat anything that could reach a client's live system as needing one.
- Who can say yes for which client, and what happens when that person is away.
- What client information may be kept in the record, and who may see it.

## What stays theirs
- Who the named people are, and what counts as a client's live system.
- When each piece of porter is switched over, and when porter is turned off.
- Anything said or sent to a client.
- Any change to what's settled above.

The rest is for whoever does the work to decide, with the why left behind, the same as is asked of every other agent here.

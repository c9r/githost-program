# Anyone here can answer for anything an agent did

## In their words

First message, whole:

> GitHub for people and agents

Then, when asked what hurts:

> huh. yeah, actually the thing that hurts is a client rings and asks why something changed and nobody here can say, because an agent did it. so it's really: anyone here can answer for anything an agent did

> last time was a couple weeks ago. a client rang, their invoices had gone out with the wrong vat on. i picked up, said i'd ring back, and it took me two hours to find out an agent had changed it

> i don't remember exactly where i looked, just that it took two hours to even find out it was an agent. we've got a pile of python scripts called porter that starts agents and posts what they did into slack. it works but everyone's sick of it, so this should take over from it bit by bit, not on one big day.

## What it's for

A business whose agents change things its clients notice. When a client rings to ask why something changed, whoever picks up should be able to say, whether or not they had anything to do with it.

The picture we talked through, which they said was "about right": a client rings about the VAT on their invoices. Whoever answers, even someone who has never touched that client's system, asks why it changed. While the client is still on the line they learn that an agent did it, when, what it was asked to do, who asked, and which invoices were affected, in words they can say out loud.

When a choice isn't covered here, pick what helps the person on that call.

## What follows from that

- "Was it an agent?" has to be quick to answer by itself. That alone took the two hours.
- Why matters as much as what. The client asks why, and a list of changes doesn't tell them.
- Say plainly when the record is missing or the reason isn't known. Someone will repeat the answer to a client, so a confident guess does harm.

## What they have, and what's settled

- porter: a pile of Python scripts that starts agents and posts what they did into Slack. It works, and everyone's sick of it.
- This takes over from porter bit by bit, not on one big day. Whatever hasn't moved yet has to keep working, because porter is what runs their agents today.

## Guesses

- The people who pick up the phone aren't all technical. This rests only on "anyone here".
- The answer starts from a client and a symptom, not from a repository or a file. This rests on the VAT call.
- "GitHub for people and agents" was the spark, and the phone call is the need. They moved from one to the other themselves with "so it's really". How much of GitHub they still want, such as reviewing or hosting code, wasn't discussed.

## What we don't know that would change the work

- What the agent changed in the VAT case: code that went live, or a setting or record in a live system. We asked and have no answer yet. If agents change live systems directly, code history won't be enough and those changes must be recorded too.
- What else agents can touch, and for how many clients.
- Whether the reason for the VAT change was written down anywhere.
- What porter keeps beyond its Slack posts.
- What about porter people are sick of.
- Who works there, and who answers the phone.

## Theirs to decide

- Which part of porter moves first, when each part moves, and when porter is switched off.
- What clients are told, and whether clients ever see any of this themselves.
- Access to client systems and client data, because it's their clients' trust at stake.

The rest is for whoever does the work.

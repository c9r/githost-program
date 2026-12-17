# Anyone here can answer for anything an agent did

## In their words

First message, whole:

> GitHub for people and agents

Then, when asked what hurts:

> huh. yeah, actually the thing that hurts is a client rings and asks why something changed and nobody here can say, because an agent did it. so it's really: anyone here can answer for anything an agent did
>
> last time was a couple weeks ago. a client rang, their invoices had gone out with the wrong vat on. i picked up, said i'd ring back, and it took me two hours to find out an agent had changed it

On what they have now:

> we've got a thing already, a pile of python scripts called porter that starts agents and posts what they did into slack. it works, everyone's sick of it. so i dug through slack and git history mostly. this should take over from porter bit by bit, not on one big day

## What it's for

A business whose agents do work that reaches clients. When a client asks why something changed, whoever is asked should be able to say.

The case to hold work against: a client rings about the VAT on their invoices. Whoever picks up can find what changed and why, and that an agent did it, without two hours of digging.

I put a stricter version to them: the person has never touched that client's invoices and answers before the call ends. They didn't object, but didn't confirm it either. Treat it as a guess at the bar.

"GitHub for people and agents" was the spark. "Anyone here can answer for anything an agent did" is what they said it really is. Where the two pull apart, follow the second.

## What they have

- **porter**: a pile of Python scripts that starts agents and posts what they did into Slack. It works, and everyone's sick of it.
- **Slack and git history**: where they mostly dug for the VAT answer.

We haven't seen porter's code, the Slack posts or the repositories.

## Settled

- **This takes over from porter bit by bit, not on one big day.** Those are their terms. Porter works and starts their agents today, so whatever hasn't moved yet has to keep working.

## Limits

- **"Anyone here" means anyone.** An answer only the person who set up the agent can find or follow fails, because the client rings whoever picks up.
- **"Anything an agent did" includes work porter still starts.** During the changeover, a client can ask about either side. How to cover porter's side is open.
- **Don't make up a reason.** If why something changed wasn't recorded, say so. A plausible wrong answer given to a client is worse than "we don't know".

The last one is our inference, not something they said.

## Guesses

- The reason for the VAT change may never have been recorded, only the change itself. This rests on two hours of searching ending in "an agent had changed it", with no reason mentioned. If so, better search alone won't fix this; the reason has to be captured when the work is done.
- Some people who take client calls don't read code. This rests only on "anyone here".

## Not known

- Whether the reason for the VAT change was ever found, and who or what asked for it. We asked; the conversation ended first.
- Who works there, how many, and who takes client calls.
- What porter's agents do besides touching invoices, and which systems they change.
- What exactly people are sick of in porter.
- Whether they also want wrong changes caught before they reach a client. They only spoke of being able to answer afterwards.

## Theirs to decide

- Which job leaves porter first, when each one moves, and when porter is switched off.
- Anything that would change a client's invoices or send something to a client.
- Whether this grows from explaining changes into approving them beforehand.

The rest is for whoever does the work.

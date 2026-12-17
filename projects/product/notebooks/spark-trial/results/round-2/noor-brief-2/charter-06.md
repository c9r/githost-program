# GitHub for people and agents

*Those were my first words, whole. Everything below is what I found I meant. Guesses are marked, with what they rest on.*

## What it's for
**Anyone here can answer for anything an agent did.**

A couple of weeks ago a client rang: their invoices had gone out with the wrong VAT on. I said I'd ring back, and it took me two hours to find out an agent had changed it. What hurts is that a client asks why something changed "and nobody here can say because an agent did it".

It should be the place where the work happens, with people and agents side by side, not only a log of it afterwards.

A good day: the client rings, whoever's nearest picks up, and on that same call they can say what changed, when, why, who asked for it and who said yes.

If you meet something nobody foresaw, choose what leaves one of us able to answer the client.

## Who it's for
The nine of us, who look after systems for about twenty clients.

- *Guess:* answers must make sense to someone who doesn't read code. It rests on whoever's nearest picking up; I didn't say whether we all read code.
- *Guess:* clients don't use it themselves. It rests on my only talking about people here.

## Limits
- **An agent working for one client must never see another client's stuff.** That would finish us. *Guess:* this includes records, shared logs and anything an agent remembers, because a leak through those is still a leak.
- **Anything that touches a client's live system waits for a named person's yes, just before it hits.** That's the bit that matters. A merge is not that yes, because a merged change can reach the client later.
- **The rest can just go.** We can't check everything, we'd drown. It must still be answerable for afterwards.
- **Don't host git.** The code stays in GitLab, which we already run.
- **Take over from Porter bit by bit, not on one big day.** *Guess at the reason:* Porter works and we rely on it meanwhile.

## What I already have
- GitLab, with our code in it.
- Porter: a pile of Python scripts that starts agents and posts what they did into Slack. It works, but everyone's sick of it.

## Not known, and would change the work
- Whether changes people make by hand go through the same record and the same yes. I was asked and hadn't answered.
- How the VAT change reached the client, so which gap let it through.
- What exactly everyone is sick of in Porter.
- How clients' live systems are reached, and whether one client's access is already kept apart from another's.

## Mine to decide
- Any change to the limits above.
- Who can say yes. I haven't thought that far and left it to what works. *Guess to start from:* any of the nine, never an agent, with their name kept on it, because one person per client would leave clients waiting when that person is away.

Everything else is for whoever does the work.

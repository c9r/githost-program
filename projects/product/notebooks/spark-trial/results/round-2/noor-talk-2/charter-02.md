# Anyone here can answer for anything an agent did

> GitHub for people and agents

That was the first message, whole. Talking turned it into this:

> "the thing that hurts is a client rings and asking why something changed and nobody here can say, because an agent did it. so it's really: anyone here can answer for anything an agent did"

## Who it's for

The people at a business that has clients and uses agents to do some of its work. Above all, whoever picks up the phone, who may know nothing about that client's work or the agent's.

## What happened

> "a client rang, their invoices had gone out with the wrong vat on. i picked up, said i'd ring back, and it took me two hours to find out an agent had changed it"

The two hours went on finding out "it was an agent at all". They're not sure the reason was written down.

## What good looks like

A client rings about their VAT. Whoever answers can say, before the call ends, what changed, when, that an agent did it, why, and who asked for it.

This picture is ours. We put it to them and they didn't correct it, but they didn't confirm it either. Two things follow from it, also our reading:
- People will start from a client and a problem, not from a commit or an agent's name.
- If no reason was recorded, say so. A made-up reason would be passed on to a client.

## What they already have

- **Porter**: "a pile of python scripts that starts agents and posts what they did into slack. it works but everyone's sick of it".
- **GitLab**, where their code lives.

## What's settled, and why

- **Take over from Porter "bit by bit, not on one big day."** It works and people depend on it, so whatever hasn't been replaced yet has to keep running.
- **Code stays in GitLab.** "i don't want to host git". So despite the first message, this isn't a new home for code. The githost repository is for building this; nobody has asked them whether this project's own code can stay there.

## Wondered about, not decided

- "a person checks it i guess". It could mean approval before a change goes live, or somebody looking afterwards. Don't build either as though it were agreed.

## What we don't know

- Whether anyone checked the VAT change. If nobody did, a check beforehand may matter; if somebody did, the failure was a record nobody could find.
- Whether that change was code in GitLab, or a setting or client record somewhere else. If it was somewhere else, GitLab's history won't hold the answer.
- What Porter and its Slack posts record now, and whether a change can be traced from them to a client.
- What else agents can change that a client would notice.
- What people are sick of about Porter, which bears on which bit to replace first.
- How many people work there, and how technical whoever answers the phone is.

## Theirs to decide

- Whether a person checks agents' work, which work, and when.
- When each bit of Porter is switched off.
- Moving any code out of GitLab.
- Anything that would be sent to a client or change a client's records.

The rest is for whoever does the work to decide, judged against that phone call.

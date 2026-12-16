# Anyone here can answer for anything an agent did

## How it started

The first message, whole:

> GitHub for people and agents

What they meant came out of talking:

> the thing that hurts is a client rings and asking why something changed and nobody here can say, because an agent did it. so it's really: anyone here can answer for anything an agent did

## Who it's for

A team of nine who do work for clients and have agents working on it. "Anyone could end up picking up" the phone.

A couple of weeks ago a client rang because their invoices had gone out with the wrong VAT. The person who picked up said they'd ring back, and it took them two hours to find out that an agent had changed it.

## What good looks like

A client rings about their VAT. Whoever picks up has never worked on that client. Before the call ends they can say what changed, when, that an agent did it, why, and who said yes if it touched a live system.

We offered that picture, and they didn't object to it. When something comes up that this charter doesn't cover, choose what helps the person on the phone.

## What's settled

- **Live systems need a yes.** "anything that touches a client's live system, a named person says yes. the rest can just go". The reason: "we can't check everything, we'd drown". Don't add approvals beyond this.
- **It takes over from Porter bit by bit, "not on one big day".** Porter works, though "everyone's sick of it", so it has to keep working for whatever hasn't moved yet.
- **Code stays in GitLab.** "i don't want to host git". Don't build git hosting. This githost repository is only for the work on this project. They were told that, and that they could ask for this tool's own code to go in GitLab too. They haven't said either way.

## What they already have

- Porter: "a pile of python scripts that starts agents and posts what they did into slack".
- GitLab, with their code in it.
- Slack.

## Guesses

- Work that goes without a yes still leaves a record. This rests on "anything an agent did"; we said it back and they didn't object.
- Answers should make sense to someone who doesn't read code. This rests on anyone picking up, and on them not being sure how many "read code properly".
- Finding the answer matters before replacing the rest of Porter. This rests on the lost two hours being what hurts.

## What we don't know

- How the VAT change got through: whether it went via GitLab or somewhere else, whether anyone looked at it, and whether the reason was written down. Tracing it would show what the record has to cover.
- Which client systems agents can reach, and by what routes. The rule about a yes depends on this.
- Where people would look first with a client on the line. We asked about Slack and didn't get an answer.
- Which parts of Porter people are sick of, and what else depends on it.

## What stays theirs to decide

- Who can say yes for a client's live system.
- What counts as a live system, where it's unclear.
- When each piece of Porter is switched over, and when it's turned off.
- Giving this access to their GitLab, Slack or any client's system.
- Any change to what's settled above.

The rest is for whoever does the work.

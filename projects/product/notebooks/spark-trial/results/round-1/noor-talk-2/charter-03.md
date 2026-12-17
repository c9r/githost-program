# Anyone here can answer for anything an agent did

## Where this came from

The person's first message, whole:

> GitHub for people and agents

Asked what hurts, they said:

> huh. yeah, actually the thing that hurts is a client rings and asks why something changed and nobody here can say, because an agent did it. so it's really: anyone here can answer for anything an agent did

> last time was a couple weeks ago. a client rang, their invoices had gone out with the wrong vat on. i picked up, said i'd ring back, and it took me two hours to find out an agent had changed it

The second message is the aim. Where it and the first pull apart, follow the second.

## What it's for

It's for the people here who pick up when a client rings, and through them, the clients.

An ordinary day when it works: a client rings about the VAT on their invoices. Whoever picks up, even someone who has never worked on that client, asks why it changed. While the client is still on the line, they can say that an agent changed it, when, what it was asked to do and by whom, and which invoices were affected. Nobody has to ring back. The person said this picture is "about right".

The two hours went on finding out "it was an agent" at all. So the first thing to be able to answer is who or what made a change, and then why.

## What they already have

- **porter**: "a pile of python scripts called porter that starts agents and posts what they did into slack. it works but everyone's sick of it".
- Slack, where porter's posts go.

## What's settled

- **This takes over from porter "bit by bit, not on one big day".** porter works and people rely on it today, so each piece keeps working until its replacement does.
- **"anything that touches a client's live system a named person has to say yes to".** One person, by name, before it happens. Clients feel these changes, and someone here has to answer for them.
- **"the rest can just go".** The reason: "we can't check everything, we'd drown". Don't add approvals beyond the live-system rule. If people are asked too often, the yes stops meaning anything.
- Work that just goes still has to be answerable afterwards. This follows from "anything an agent did".

## Guesses

- Some people who pick up the phone don't read code, so answers should be in plain words they could say aloud to a client. This rests only on "anyone here"; we asked and have no answer yet.
- The reason for a change has to be recorded when it is made, because it may not be recoverable later. This rests on the two hours.
- "GitHub" meant a shared place where people and agents work and the history is kept, not a copy of GitHub's features. This rests on how quickly they moved from it to the phone call.

## What we don't know that would change the work

- What agents can reach. The person is "not totally sure what they get their hands on". The live-system rule can't be relied on until this is known, so find out early.
- Whether the VAT change was made in code or directly in a live system, and whether any reason for it was recorded.
- How many people are here, and who answers the phone.
- What porter's scripts do beyond starting agents and posting to Slack, and who depends on which parts.

## The person's to decide

- **Changes that reach a client indirectly.** An agent edits a shared VAT calculation. It's only code, so it just goes. It is released later and a client's invoices come out wrong, and nobody said yes. Should a named person say yes at the release, or is it enough that the whole chain can be seen in a minute? We asked and have no answer yet. Until they decide, ask before releasing anything of this kind to a client.
- Who the named people are, and for which clients.
- What counts as a client's live system, where it's unclear.
- When each piece of porter is switched off.
- Anything that changes what clients see or are told.

Everything else, including how it's built, is for whoever does the work.

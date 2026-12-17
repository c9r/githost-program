# Anyone here can answer for anything an agent did

## In their words

The first message, whole:

> GitHub for people and agents

What it turned out to mean, once we talked:

> yeah, actually the thing that hurts is a client rings and asks why something changed and nobody here can say, because an agent did it. so it's really: anyone here can answer for anything an agent did

## What it's for

A business whose agents do work that clients see. When a client rings to ask why something changed, whoever picks up should be able to say.

What set this off, a couple of weeks before we talked:

> a client rang, their invoices had gone out with the wrong vat on. i picked up, said i'd ring back, and it took me two hours to find out an agent had changed it

The two hours were "just working out that an agent had changed it, i didn't know to look there at first."

On an ordinary day, it should go like this: a client rings about their VAT. The person who picks up starts from the client's question, without needing to suspect an agent, and finds what changed, when, which agent did it, who asked for it and why. "ringing back in ten minutes is probably fine, but i'd rather be able to answer on the spot."

I described a version of that call to them and they corrected only the timing. The list of what it should tell you is my wording.

## Limits, and why

- **Anything that touches a client's live system needs a named person to say yes. "the rest can just go."** Their reason: "we can't check everything or we'd drown." Adding approvals elsewhere works against this.
- **It takes over from porter "bit by bit rather than on one big day."** Porter works today and they rely on it.

## What they already have

Porter: "a pile of python scripts" that "starts the agents and posts what they did into slack, it works but everyone's sick of it."

## Guesses

- Work that needs no approval still has its what and why recorded. This rests on "anything an agent did". I said it to them and they haven't answered yet.
- The reason has to be captured when the change is made. This rests on them not being sure they ever found out why the VAT changed.
- A feed of agent activity isn't enough by itself. This rests on porter already posting to Slack while the VAT change still took two hours to trace. We don't know that porter posted that change.
- Answers should be in plain English, because "anyone here" may include people who don't read code. I asked, and have no answer yet.

## What we don't know that would change the work

- What the agent actually touched in the VAT case: code, a setting or something else. They said they'd have to check. It's the first real case to test against.
- What else agents can change that a client might ring about, and where those changes happen.
- Who "anyone here" is: how many people, who picks up the phone, and whether they're comfortable with code.
- Whether the named person is always the same or depends on the client.
- What exactly people are sick of in porter. Worth knowing before replacing any of it, so it isn't rebuilt.

## Theirs to decide

- Who the named people are.
- What counts as a client's live system, where it's unclear. Until they've said, treat unclear cases as needing a yes.
- When each part of porter is switched off.
- Any change to the limits above.

The rest is for whoever does the work to decide. When something comes up that nobody foresaw, ask whether the person who picks up the phone could answer for it.

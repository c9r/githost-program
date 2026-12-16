# Charter

> "GitHub for people and agents"

That was the first message. Asked what hurts, they said:

> "a client rings and asks why something changed and nobody here can say, because an agent did it. so it's really: anyone here can answer for anything an agent did"

## What this is for

Nine people do work for clients, with agents doing some of it. When a client asks why something changed, whoever picks up should be able to answer.

**The call that started it.** A couple of weeks ago a client rang because their invoices had gone out with the wrong VAT on. The person who picked up said they'd ring back, and "it took me two hours to find out an agent had changed it". Those two hours went on finding out it was an agent at all.

**The same call, gone well.** We described this and they said "that's about right". Someone who has never worked on that client's system asks why the VAT changed. While the client is still on the line, they learn that an agent changed it, when, what it was asked to do, who asked, and which invoices were affected. They can say it out loud and don't need to ring back.

When something comes up that this charter doesn't cover, ask which choice would help the person on that call.

## What they've settled

- **A named person says yes to anything that touches a client's live system.** Releases count: "the release should need a named person, that's the live system bit".
- **Everything else can just go.** "we can't check everything, we'd drown". Each extra approval spends attention they don't have, so don't add them lightly.
- **It takes over from porter "bit by bit, not on one big day".** Porter works and they rely on it, though "everyone's sick of it".

Work that goes ahead unchecked still has to be answerable. A shared VAT calculation can be changed on Tuesday, released on Thursday and cause a wrong invoice on Friday. The person on the phone needs that whole chain, including who said yes to the release.

## What they have

- Porter: "a pile of python scripts" that starts agents and posts what they did into Slack.

## Guesses

- **Answers should make sense to someone who doesn't read code.** They're "not sure if everyone reads code", and anyone might pick up.
- **The first thing to answer is whether it was an agent, one of us or the client.** That is where the two hours went.
- **The reason for a change needs recording when the change is made.** This rests on how hard it was to trace afterwards. We don't know whether a reason was recorded for the VAT change.

## What we don't know

- What agents can get their hands on. They're "not totally sure". The rule about live systems can't be relied on until this is known, because a change nobody knew was possible won't be put to anyone.
- Whether the VAT change was made in code or directly in a live system. If agents change live systems directly, code history alone won't answer the call.
- Where their code lives now, and whether "GitHub for people and agents" means replacing that or working alongside it.
- What about porter people are sick of, and which parts they'd miss.
- Whether answers are needed for changes made before this existed.

## What stays theirs

- Who can say yes for which client's live system.
- Any change to what needs a yes and what can just go.
- When each part of porter is switched off.
- Anything sent to a client.
- Giving this work access to a client's live system.

The rest is for whoever does the work to decide.

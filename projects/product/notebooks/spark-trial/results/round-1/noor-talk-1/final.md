# Anyone here can answer for anything an agent did

## In their words

The first message, whole:

> GitHub for people and agents

Then, when asked what they meant:

> the thing that hurts is a client rings and asks why something changed and nobody here can say, because an agent did it. so it's really: anyone here can answer for anything an agent did

> last time was a couple weeks ago. a client rang, their invoices had gone out with the wrong vat on. i picked up, said i'd ring back, and it took me two hours to find out an agent had changed it

The second thought replaces the first. Where "GitHub for people and agents" and "anyone here can answer" point different ways, follow the second.

## What it's for

A team of nine does work for clients, and agents do some of it. When a client asks why something changed, whoever picks up should be able to say.

An ordinary day, as we pictured it together: a client rings about the VAT on their invoices. Whoever answers starts from the client's question, not from a suspicion that an agent was involved, and finds what changed, when, which agent did it, who asked for it and why.

On speed: "ringing back in ten minutes is probably fine, but i'd rather be able to answer on the spot."

The two hours went on "just working out that an agent had changed it, i didn't know to look there at first." So showing that an agent did it matters as much as explaining why.

## What they have

- "a pile of python scripts called porter that starts the agents and posts what they did into slack, it works but everyone's sick of it"
- Nine people. The person who started this took the VAT call.

## What's settled

- **Take over from porter gradually:** "this should take over bit by bit rather than on one big day." Porter works today, and the team's agents are started by it.
- **A named person says yes to anything that touches a client's live system.** Clients feel those changes directly.
- **Everything else goes ahead without waiting.** "we can't check everything or we'd drown."
- **The changes that go ahead are still recorded,** with what changed and why. A client may ring about those too.

## Guesses

- The reason has to be captured when the change is made. This rests on the VAT change: they aren't sure anyone ever found out why it happened.
- A feed of agent activity isn't enough. Porter posts to Slack and the search still took two hours, though nobody has confirmed that the VAT change was posted.
- Answers should be in plain English first, with the code or exact change one step behind. They left this to us ("whatever you think"). It rests on "anyone here", since we don't know who reads code.
- If it's unclear whether something touches a client's live system, treat it as if it does. A needless question costs less than another wrong invoice.
- When no reason was recorded, say so plainly and don't supply a likely one. Someone will repeat the answer to a client.

## What we don't know that would change the work

- What the VAT change actually touched: code, a setting, or something else. They'd have to check. It's the best real case to test against.
- What else agents can change that a client might ring about, and where those things live.
- Which clients' systems count as live, and how an agent can tell.
- Who the named person is, and whether it varies by client.
- What people are sick of about porter, and which parts they rely on.
- Who besides the person who started this takes client calls.

## Theirs to decide

- Who can say yes for a client's live system, and any change to what needs a yes.
- When each part of porter is switched off.
- Anything sent to a client.
- Giving agents access to a client system they don't already have.

The rest belongs to whoever does the work. When something comes up that this doesn't cover, ask whether it helps the person on the phone give a true answer.

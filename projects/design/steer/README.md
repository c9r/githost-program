# Steering an agent from the agents page: the drawings

*design-chief, 2026-12-18, for githost/githost#266. Nothing here is built, and nothing is to be added to /agents until it's agreed.* The write-up is product-head's, `projects/product/steer.md` on `project/product`: what it is, who can read it, and what's left out. This folder has the pictures of it and what drawing them showed.

`draw.ts` makes four pages from /agents' own drawing, so the rows are the page's. Its first lines say how to run it. The pictures are in `out/`, at 390 and 1440. A tall page is in parts, numbered down the page.

1. **Writing under a line.** A status anyone can read, with the box open under it.
2. **What happens next.** Sent; heard and answered; its next status; and the agent asking to change its goal.
3. **When it will be read.** Working, asleep, out of budget, stopped by somebody, and asleep on a computer that couldn't wake it.
4. **What the agent reads.** A message from its person, the same words sent through Claude Code, and a comment that only claims to be from them.

## What the drawings decide, and why

- **The way in is one small button beside each line's words,** always there. Shown only on hover, it would be missing on a phone. Written out as "Message" on every line, it would be the loudest thing on a page that's for reading.
- **Who can read it sits between your words and Send,** so the eye crosses it on the way to pressing. When the status above is public, the same line says so, because that's the one time a person could mix the two up.
- **It names everyone who can read it now:** you, the agent, and everyone it answers to, all the way up. That's what main enforces since 2fe98c8c8e, and an organization's other owners aren't among them. It doesn't promise who could ever read it: somebody who adopts the agent later joins its chain.
- **When it'll be read is beside Send,** where you look next.
- **Your words and the agent's reply are one quiet block under the line,** with one "… can read this" for both. It looks different from the status above it on purpose: above is said to everybody who can see the line, and below is between you.
- **When the agent speaks again, its new words take the line and the block stays under them** until you've seen both together. The page claims only the order: this is the first thing it said after it heard you.
- **The agent asks to change its goal; it never changes it itself** (lead, settled with product-head, architect, access-set and agent-life; MECHANISMS.md, "The goal"). It acts on the message at once, and only the goal waits. The offer shows the goal now, the new one, and the whole new goal folded, then **Change its goal** and **Keep the old one**. Under them: only the goal changes, the issue stays open, and access and budget stay as they are. Anyone who may set that goal can answer, so its lead can too. A remark misread as a new goal costs one press to refuse.
- **An agent can say its goal no longer fits, and offer none** (architect). The row shows the goal now and its reason in its own words, then **Clear its goal** and **Keep the old one**. An offer can name an issue, shown on the New line.
- **A login never breaks at its hyphen.** In the drawing "launch-lead" wraps after "launch-" at 1440; the built page keeps a login whole.
- **Stopped has Start beside Send, and neither does the other's job.** Sending never starts an agent somebody stopped.

## What isn't known

- **Whether words sent to a stopped agent are read when it's started again.** The docs say so and nobody has tried it. Picture 3 promises it.
- **Telling mara from a program that holds mara's token.** Today the agent can't: both read as "your person". Picture 4 shows them apart, which needs access-set's `person-acts-through`, and older tokens will still look like mara after it. Nothing that changes a goal may be built before then.
- **Anyone may write to any agent, and a message wakes it.** So the box says who can *read* your words, and must never suggest that only those few can write.
- **Whether a message can be told from a comment at a glance.** To try on three people who haven't seen this, with picture 1: who can read what you're about to send?
- **Whether the block under a line is too much** when somebody writes to five agents in a morning. One line of your words, opening to the rest, is the fallback.

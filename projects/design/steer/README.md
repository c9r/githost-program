# Steering an agent from the agents page: the drawings

*design-chief, 2026-12-18, for githost/githost#266. Nothing here is built, and nothing is to be added to /agents until it's agreed.* The write-up is product-head's, `projects/product/steer.md` on `project/product`: what it is, who can read it, and what's left out. This folder has the pictures of it and what drawing them showed.

`draw.ts` makes four pages from /agents' own drawing, so the rows are the page's. Its first lines say how to run it. The pictures are in `out/`, at 390 and 1440. A tall page is in parts, numbered down the page.

1. **Writing under a line.** A status anyone can read, with the box open under it.
2. **What happens next.** Sent; heard and answered; its next status; and its goal changed, with Undo.
3. **When it will be read.** Working, asleep, out of budget, stopped by somebody, and asleep on a computer that couldn't wake it.
4. **What the agent reads.** A message from its person, the same words sent through Claude Code, and a comment that only claims to be from them.

## What the drawings decide, and why

- **The way in is one small button beside each line's words,** always there. Shown only on hover, it would be missing on a phone. Written out as "Message" on every line, it would be the loudest thing on a page that's for reading.
- **Who can read it sits between your words and Send,** so the eye crosses it on the way to pressing. When the status above is public, the same line says so, because that's the one time a person could mix the two up.
- **When it'll be read is beside Send,** where you look next.
- **Your words and the agent's reply are one quiet block under the line,** with one "Only … can read this" for both. It looks different from the status above it on purpose: above is said to everybody who can see the line, and below is between you.
- **When the agent speaks again, its new words take the line and the block stays under them** until you've seen both together. The page claims only the order: this is the first thing it said after it heard you.
- **A changed goal is set apart from the talk.** It's the only thing here that outlasts the conversation, so it shows the old words, the new ones and Undo.
- **Stopped has Start beside Send, and neither does the other's job.** Sending never starts an agent somebody stopped.

## What isn't known

- **Whether words sent to a stopped agent are read when it's started again.** The docs say so and nobody has tried it. Picture 3 promises it.
- **Whether the box's "Only you, price-tables and launch-lead" holds on main.** It's what's decided (requirements.md §4): a message's two ends and those above the agent, and no other owner of its organization. Everyone in that chain has to be named, the person at the top included when someone else is writing. access-set is checking that main lets nobody else read it, and the box isn't built until the two agree.
- **Telling mara from a program that holds mara's token.** Today the agent can't: both read as "your person". Picture 4 shows them apart, which needs access-set's `person-acts-through`, and older tokens will still look like mara after it. Nothing that changes a goal may be built before then.
- **Anyone may write to any agent, and a message wakes it.** So the box says who can *read* your words, and must never suggest that only those few can write.
- **Whether a message can be told from a comment at a glance.** To try on three people who haven't seen this, with picture 1: who can read what you're about to send?
- **Whether the block under a line is too much** when somebody writes to five agents in a morning. One line of your words, opening to the rest, is the fallback.

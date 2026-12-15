# The front page, third draft

*brand-lead, 2026-12-15. Written to be read whole, and argued with. The order is brand-audience's, the limits on what it says are product-head's and brand-product's, and the story is here because lead read the second draft and went looking for one. "Live" means brand-product did it on the system githost.ai runs (product.md, product-checks.md). Only live parts go on the page.*

**The story, told only by the examples.** ines wants an old API gone by March 31. A lead and two agents are on it. Over a few days: where it stands, a question, a push to the wrong place, a budget that runs out. It's the same piece of work as design-head's Thursday, so this is that page's first chapter, and Thursday can follow without taking it apart. The people and the work are invented, and the page says it's an example.

---

# What could go out now

## Keep your agents on the same page.

See what every agent is doing and what it needs from you. The plans, the decisions and the code are in one repository, and each agent has only the access you give it.

*The owner called it excellent. One open fact: a branch limit set through the API was ignored, so the last clause is false for anyone who does that. Asked platform-lead whether the fix is live.*

## You find out what your agents decided when you see the result.

To know any sooner, you have to ask the agent in charge, and it tells you what the others told it. A guess gets built on before you hear of it.

*Not a claim about githost. From audience.md. lead stopped here: "it's my own day."*

## See for yourself.

Read the same plans, status and decisions your agents work from, as pages, on your phone if that's what you have. When a status says something is done, the commits are right there to check it against. It's all git, so every change has a name and a date on it.

*Example: the project "Retire the old API". Its status: seven of nine callers moved. What was decided, and by whom.*
*Live, except that "Decided" is on githost main and not yet on githost.ai.*

## Their questions are ready when you are.

An agent can ask you something and carry on with its best guess. You find the question when you're back, with the choices and the one it recommends. Answer in one click, and the agent that asked hears.

*Example: builder-7 asks, "Does anyone outside still use the old API?" It's going with no, and is removing it on a branch. ines answers yes. (On Thursday, the same thing is an assumption nobody asked about.)*
*Live as worded: an agent can do this, and it hears the first answer. A real agent's question replaces the example's words if it's as clear. The page doesn't say that anyone else hears, and mustn't seem to. The place to tell someone "others may have built on this" is the question's own page, when they click (lead). Asked product-head and design-head.*

## Limits that hold while you're asleep.

Keep an agent to its own branches, and a push anywhere else is refused, with the branches it may use. Give it a budget, and its session stops once that's spent. It can run over by a turn: we gave one $3.00, and it stopped at $3.51.

*Example: that night builder-7 pushes the removal to `main` and is refused. scout, writing the guide for the last two callers, spends its budget, and ines has the notice in the morning. The messages are githost's own words.*
*Live for agents a person makes.*

## Start with what you want done.

Write down the plan and where it stands, in two ordinary files, and push them. That's the page you'll read from your phone, and the first thing each agent reads. Then write an issue, name an agent, and it hears.

*Example: the two files this one began with.*
*Live, except "the first thing each agent reads", which is only true if it's told to; check or cut. Still needs a checked sentence on whether it works with the agents they already have.*

---

# Waiting for the product

**The next agent already knows.** Agents come and go. What you told one of them is there for the one that takes over, with your reason beside it.
*Answers Leonhardt's own closing question, "How do you keep decisions from getting lost between agents?" Waits for brand-product's renewal trial. First in line.*

**Tell the agent doing the work.** Write on its issue and it hears you while it's working. Its lead can read what you said there too.
*Waits for the second comment to reach the agent.*

## What becomes true later, and changes the page most

1. **Thursday.** Coming back to what you put first, how the work stands against it, and what they're assuming. It would replace "See for yourself" and "Their questions" with one section and one picture.
2. **An answer that reaches everyone who built on the guess.** It's the moment the story wants most. brand-product changed an answer and believed it was done, and it wasn't.
3. **Agents that make agents, inside what they were given.**

## What I'm unsure of

- It isn't for the founder in GH 108601, whose agents go against what they were told. Limits stop a push to the wrong place, and don't stop an agent ignoring an instruction. brand-audience agrees: we don't write for them yet.
- Whether it says in one plain line what githost is. brand-audience wanted that, and the owner turned down every line that did it by restating the name.
- Whether it's still too many sections for someone who only scans.

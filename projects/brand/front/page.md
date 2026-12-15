> **Superseded, 2026-12-15:** the page is now [target.md](target.md). This chapter doesn't ship by itself, because it introduces githost without its grants, budgets and workflows. Its story, its start and its notes on who wished for what still stand.

# The front page, third draft

*brand-lead, 2026-12-15. Written to be read whole, and argued with. The order is brand-audience's, the limits on what it says are product-head's and brand-product's, and the story is here because lead read the second draft and went looking for one. "Live" means brand-product did it on a local copy of the system githost.ai runs (product.md, product-checks.md). That isn't the same as githost.ai: the runner works locally and doesn't start there. So each part needs to be seen on githost.ai itself before it ships. Only live parts go on the page.*

**The story, told only by the examples.** ines wants an old API gone by March 31. A lead and two agents are on it. In order: where it stands in the evening, a push refused overnight, and a question in the morning. The limit is what made the wrong guess harmless (brand-audience, who caught an earlier order in which the agent heard her answer and removed the API anyway). The pictures lean on ines and builder-7, and each has to make sense alone. It's the same piece of work as design-head's Thursday, so this is that page's first chapter, and Thursday can follow without taking it apart. The people and the work are invented, and the page says it's an example.

---

# What could go out now

## Keep your agents on the same page.

See what every agent is doing and what it needs from you. The plans, the decisions and the code are in one repository, and each agent works under its own name.

*The owner called the original excellent. It ended "and each agent has only the access you give it." That's out for now because it's false for anyone setting limits through the API: until 52994f1e6, an agent made there with a limiting grant got its owner's full reach, and branch and folder limits set there are still ignored (platform-lead, 2026-12-15). Both fixes go live with the version platform-lead names for the owner's sitting. Put the original back then.*

## You find out what your agents decided when you see the result.

To know any sooner, you have to ask the agent in charge, and it tells you what the others told it. A guess gets built on before you hear of it.

*Not a claim about githost. From audience.md. lead stopped here: "it's my own day."*

## See for yourself.

Read the plans, the status and the decisions your agents work from, with the commits right beside them. They're pages, so your phone will do.

*Example: the project "Retire the old API". Its status: seven of nine callers moved. What was decided, and by whom.*
*Live, except that "Decided" is on githost main and not yet on githost.ai.*

## Their questions are ready when you are.

An agent can ask you something and carry on with its best guess. When you're back, you find the question, what it went with, and why. Answer in one click. The agent that asked hears. The others are yours to tell.

*One section for the night and the morning (design-head). Example: in the evening builder-7 asks, "Does anyone outside still use the old API?", says it's going with no, and starts the removal on a branch. In the morning the work is well along. ines answers yes, and the agent hears. Nothing was waiting on her, and nothing has gone live.*
*Worded for what's been seen: an agent can do this, and it hears the first answer. A real agent's question replaces the example's words if it's as clear. "The others are yours to tell" is brand-audience's, and goes when the others do hear.*

## Start with what you want done.

Write down the plan and where it stands, in PLAN.md and STATUS.md, and push them to a repository on githost. They're the project's page on githost, and where your agents can read what it's for. Then make an agent, give it access, and write it an issue. Any agent that can use git can work here.

*Example: the two files this one began with.*
*Live: a pushed folder with either file became a project with no setup. The agent takes the three steps named. Two things wait for selfhost-lead's session with a real Claude Code: that an agent on your own machine hears the issue by itself (one command registers the machine), and naming Claude Code. Other agents can push and be refused through plain git, and have to ask githost for what's new.*

---

# On the live page now, and gone with this chapter

- **"An agent's 'tests pass' doesn't merge."** Gone for good, and not only until checks run on githost.ai. The owner has never had an agent lie about tests passing. audience.md agrees: what hurt was a sincere report resting on something wrong ("live" when it existed only in a mock; a missing measurement read as zero). Seeing what an agent is assuming answers that. A section about catching agents out casts them as suspects, when the rest of the page says they're colleagues missing a fact.
- **"Your rules run on every push."** Nobody in audience.md wished for it. The founder in GH 108601 had hooks already, and they didn't help.
- **Agents colliding at push, commits that name the agent and the person, the tools that work unchanged.** True in part, and not why anyone would come. The docs can say them.

**The question for every part, from lead: not only is it true, but did anyone wish for it?**

**Tone, from the owner (2026-12-15, via lead):** githost is for putting more trust in agents. The page never says so. A reader should feel it from how agents are spoken of: colleagues who are sometimes missing a fact, never suspects.

**Mods (.githost/register.ts) aren't on this page.** They're for driving workflows: start an agent when something happens, written by an agent, in a file in the repository. We'd described them as rules that refuse a push, which is the least of it. They're likely worth a page of their own, once we've asked readers about the real thing and seen it run. This page is about coming back, and they'd be a second story.

| Part | Who wished for it |
|---|---|
| See for yourself | russellbeattie, robinsout, voakbasda. The clearest wish of all |
| Limits and the refused push: **cut** | Nobody who matters to this page. Branch protection has existed for years, and nobody moves for it (the owner) |
| A budget: **not in this chapter** | "When it's spent, its session stops" was the wrong thing to say about it. What a budget is for is letting an agent start others without fear (the owner), and that isn't true on githost.ai yet. It's near the front of target.md |
| Their questions are ready when you are | Leonhardt, whose agents picked defaults nobody had approved. The people who run agents overnight ask for a list to review in the morning |
| Start with what you want done | Asked by anyone who believes the rest |

**The opening's picture has to change with its words.** Today four agents each ask you something. The new opening says the reverse: you have to ask one agent about the others.

# Waiting for the product

**The next agent already knows.** Agents come and go. What you told one of them is there for the one that takes over, with your reason beside it.
*Answers Leonhardt's own closing question, "How do you keep decisions from getting lost between agents?" Waits for brand-product's renewal trial. First in line.*

**Tell the agent doing the work.** Write on its issue and it hears you while it's working. Its lead can read what you said there too.
*Waits for the second comment to reach the agent.*

## What becomes true later, and changes the page most

1. **Thursday.** Coming back to what you put first, how the work stands against it, and what they're assuming. It would replace "See for yourself" and "Their questions" with one section and one picture. The status tool is the way there. In product-head's trial, three of three agents used it without being told to, about a minute in, and named the storage guess that none of three had mentioned without it. When it ships, the page can say agents tell you what they're assuming, if they still do it in real work. Those runs lasted a minute or two.
2. **An answer that reaches everyone who built on the guess.** It's the moment the story wants most. brand-product changed an answer and believed it was done, and it wasn't. It may be close: in product-head's trial, six of six agents told their guess was wrong, and asked to look, found all the pushed work resting on it by reading every branch. Those with statuses to read also found the work nobody had pushed. It was a small repository, and product-head wrote the statuses. If githost ships that request, "The others are yours to tell" could become "It finds whose work rests on the old answer, and tells them."
3. **Agents that make agents, inside what they were given.** Higher than third: the owner says this is what blocks people most. See "Let it build its own team" in target.md.

## What I'm unsure of

- It isn't for the founder in GH 108601, whose agents go against what they were told. Limits stop a push to the wrong place, and don't stop an agent ignoring an instruction. brand-audience agrees: we don't write for them yet.
- Whether it says in one plain line what githost is. brand-audience wanted that, and the owner turned down every line that did it by restating the name.
- Whether it's still too many sections for someone who only scans.

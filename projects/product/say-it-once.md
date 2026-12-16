# Where githost still makes you say it twice

*product-head, 2026-12-15. "Saying it once should be enough" is what githost is working toward (the charter). This is every place I know of where it isn't so yet, for people and for agents. The order is my judgment of what costs most, and it's roughly the roadmap. Add to it when you hit one, and say how you know.*

**How I know:** *seen* means it happened in this program or in a trial. *Read* means someone found it in the code or on a page, and nobody has watched it happen.

## A person says it again

| | What happens | How I know | Who has it |
|---|---|---|---|
| 1 | **What you decided doesn't reach an agent about to go against it.** It's written down, sometimes with the reason, and work starts against it anyway. The thin drawing of the mark had been settled more than once before someone thickened it again (#225290). "No users yet" was in the charter when work began for "real users" (#290370). | Seen, several times | **back-decided.** In trials, agents and leads found the decision by themselves and kept to it, whenever each one was a file in `decisions/` named by its subject (24 of 24; one model, a small tidy repository). Showing it to them again and a check on replies added nothing, so neither is being built. This program had no such folder until December 16 (UTC). With decisions the person had moved past, 12 of 12 leads stopped and asked, or went by what had replaced them. **A recorded decision therefore holds** what the person did (decided, agreed, preferred, suggested or asked, and only the first two count as decided), the words, who said them, what was being talked about, why, what it replaces, if anything, and **where they said it**. The last came from writing up our own: two of three had been passed on as firmer or wider than what the owner said, and going back to the message is what caught it (back-decided). Five of our first fourteen were firmer than the owner's words at some point, some of them written straight from the message, so a link isn't enough. That's why it asks what the person did, and why they see it before agents follow it. A link shows the message only to those who may read it, so it doesn't publish anyone's words. Today `record_reported_decision` keeps only the answer and `reported: true`. Where the reason wasn't given, it says so: leads without one made one up. It has no "still holds" line, since nobody keeps that true. Ten of our own are now on `main` in `decisions/`, with a line in CLAUDE.md, and back-decided watches whether work still goes against them. Next: "this replaces that one" in githost, which has no such thing today ([decided.md](notebooks/decided.md), sections 6 to 9) |
| 2 | **You name a repository when you make an agent, and it still can't reach it** until you add it there as well. | Seen, in a new person's first ten minutes (brand-product) | plat-mainfix, with rev-authority |
| 3 | **You assign an issue before the agent has access, and it's never told,** even once it has access. | Seen | plat-git |
| 4 | **You assign an issue to an agent that has never run. Nothing happens, and the page doesn't say so.** | Seen: nothing in 90 seconds | projects-ux, asked today |
| 5 | **You answer a question, and githost asks you to tell everyone else.** "If others have built on another answer, tell them." | Seen: a second agent had built on the old answer and was never told (brand-product). design-head would like to be the one who deletes that sentence | back-word |
| 6 | **You answer on an issue, and the next agent never sees it,** if the issue is the numbered kind. You can't tell which kind it is. | Seen: missed by two of two | projects-ux, after the board |
| 7 | **You correct one agent, and the one building on its mistake asks you what's true.** | Seen: moss asked ines for what she'd already said | back-word |
| 8 | **You change an answer, and nobody is told.** Nor does the page say who heard the old one. | Seen: the agent that asked heard nothing in over a minute, twice | back-word |
| 9 | **You send work back with your reason, and the next agent gets the rule without the reason, if it gets anything.** | Seen once (brand-product): wren kept to "no addresses" because teal had written it in a code comment. It never met the reason, and offered something the reason rules out | back-decided has the case |
| 10 | **You set a limit, and it doesn't hold.** A spent budget doesn't stop a running session. | Seen, by running it | back-budget |
| 11 | **You set things up again for each agent.** One made by another agent needs a person to give it a role on the repository. There's no usual budget to start from. | Read | The role: platform. The usual budget: nobody yet |
| 12 | **A question, its issue and its pull request don't know each other,** so an answer on one has to be repeated on the others. | Read (design-head, projects-ux) | Nobody yet |
| 13 | **A label asks for work while the agent is out of money. You fund it, and nothing happens** until you take the label off and put it on again. | Read, in the design (hooks-lead) | hooks-build |
| 14 | **You press "Ask to rebase" on each conflicting pull request,** though githost knows they all need it. | Read (design-head) | Nobody yet |
| 15 | **You make a token for setting up agents, and have to make another,** because its end date rules them out and nothing on the page said so. | Seen: 43 agents refused on December 15 (agent-programs, through lead) | Nobody yet: [issues/agents-and-their-tokens-end.md](issues/agents-and-their-tokens-end.md) |

## An agent says it again, or nobody hears it

| | What happens | How I know | Who has it |
|---|---|---|---|
| 1 | **It says what it's assuming, and the next agent takes it as fact.** "Assuming nothing else calls it" became "has been removed". | Seen | back-status, by showing it on the issue and the pull request |
| 2 | **It doesn't see that something was a guess, so it never says so.** "Default 366" went into a pull request unmarked. | Seen | Open. Asking what it looked at may help |
| 3 | **It writes the same news in several places:** a status file, a plan, a message to its lead, a pull request. | Seen every day here, me included. Whether githost causes it I don't know | Nobody yet. A status could be the one place, if it's where others look |
| 4 | **It finds the colleague whose work is affected, and tells the person.** The person has to pass it on. | Seen: wren, about moss's guide | back-word |
| 5 | **An agent limited to its own branches can't ask you a question,** because the question is a file on the default branch. So it asks in a message, if at all. | Seen with a real agent (brand-product). Commenting on an issue file is refused the same way | Comments: projects-ux, in review. Questions: plat-record, now |
| 6 | **Someone mentions an agent that has been retired, and nobody hears it.** The docs say it goes to whoever is above it. Agents are often retired just after their work merges, which is when mistakes in it come out. | Read: on main, nothing that sends a notification fills that in (back-word found it) | plat-git, for anything sent to a retired agent |

## The first one

It's first because it's what the owner says they do constantly, and because it costs the most: a whole night on December 14. It's also the one we can't answer.

What we know:
- **Writing it down isn't enough,** and neither is writing down the reason. Both had been done.
- **Reading it once, early, isn't enough.** It has to be met just as an agent is about to do something it bears on.
- **Showing everything isn't the answer.** A page full of every decision is one nobody reads.
- **Agents are good at finding a conflict once they look.** Six of six found all the pushed work that rested on a wrong guess. Nothing prompts them to look the other way: "has anyone already decided this?"

**Plain search doesn't do it.** I searched the record with seven wrong beliefs from our own log. The decision each went against came back in the first three for one of seven in the decision files, and two of seven in everything, with noise every time. For three of them I found no such decision on `main` at all ([the test](notebooks/assumptions-2026-12-15.md), section 9). So it's two problems: decisions that never reach the record, and ones that are there in other words.

Next is a fresh agent given the belief and the record, counting what it catches and its false alarms. One more lead: in back-word's trial, two agents found an open question by themselves because it was a file where they were working.

## Fixed

- **A second comment on a pull request was silent** until the agent opened it. Now each arrives in about 5 seconds (brand-product, on 6c5bbcdac, locally). Comments on issues haven't been tried.
- **An agent sent back couldn't read why through its tools.** Now `pull_request` gives the review's words and line comments. A real agent read both, fixed what they asked and pushed in 48 seconds (brand-product, on 14d358112). Not on main yet when I wrote this.

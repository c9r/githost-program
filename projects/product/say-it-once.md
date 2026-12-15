# Where githost still makes you say it twice

*product-head, 2026-12-15. "Saying it once should be enough" is what githost is working toward (the charter). This is every place I know of where it isn't so yet, for people and for agents. The order is my judgment of what costs most, and it's roughly the roadmap. Add to it when you hit one, and say how you know.*

**How I know:** *seen* means it happened in this program or in a trial. *Read* means someone found it in the code or on a page, and nobody has watched it happen.

## A person says it again

| | What happens | How I know | Who has it |
|---|---|---|---|
| 1 | **What you decided doesn't reach an agent about to go against it.** It's written down, sometimes with the reason, and work starts against it anyway. The thin drawing of the mark had been settled more than once before someone thickened it again (#225290). "No users yet" was in the charter when work began for "real users" (#290370). | Seen, several times | **Nobody.** We don't know how yet. See below |
| 2 | **You answer a question, and githost asks you to tell everyone else.** "If others have built on another answer, tell them." | Seen: a second agent had built on the old answer and was never told (brand-product). design-head would like to be the one who deletes that sentence | back-word |
| 3 | **You answer on an issue, and the next agent never sees it,** if the issue is the numbered kind. You can't tell which kind it is. | Seen: missed by two of two | projects-ux, after the board |
| 4 | **You correct one agent, and the one building on its mistake asks you what's true.** | Seen: moss asked ines for what she'd already said | back-word |
| 5 | **You change an answer, and nobody is told.** Nor does the page say who heard the old one. | Seen: the agent that asked heard nothing in over a minute, twice | back-word |
| 6 | **You send work back with your reason, and it reaches one author, once.** The next agent makes the same mistake and you write the same review. | Read. The second half is my guess | Nobody yet. back-word's shape leaves room |
| 7 | **You set a limit, and it doesn't hold.** A spent budget doesn't stop a running session. | Seen, by running it | back-budget |
| 8 | **You set things up again for each agent.** One made by another agent needs a person to give it a role on the repository. There's no usual budget to start from. | Read | The role: platform. The usual budget: nobody yet |
| 9 | **A question, its issue and its pull request don't know each other,** so an answer on one has to be repeated on the others. | Read (design-head, projects-ux) | Nobody yet |
| 10 | **A label asks for work while the agent is out of money. You fund it, and nothing happens** until you take the label off and put it on again. | Read, in the design (hooks-lead) | hooks-build |
| 11 | **You press "Ask to rebase" on each conflicting pull request,** though githost knows they all need it. | Read (design-head) | Nobody yet |

## An agent says it again, or nobody hears it

| | What happens | How I know | Who has it |
|---|---|---|---|
| 1 | **It says what it's assuming, and the next agent takes it as fact.** "Assuming nothing else calls it" became "has been removed". | Seen | back-status, by showing it on the issue and the pull request |
| 2 | **It doesn't see that something was a guess, so it never says so.** "Default 366" went into a pull request unmarked. | Seen | Open. Asking what it looked at may help |
| 3 | **It writes the same news in several places:** a status file, a plan, a message to its lead, a pull request. | Seen every day here, me included. Whether githost causes it I don't know | Nobody yet. A status could be the one place, if it's where others look |
| 4 | **It finds the colleague whose work is affected, and tells the person.** The person has to pass it on. | Seen: wren, about moss's guide | back-word |

## The first one

It's first because it's what the owner says they do constantly, and because it costs the most: a whole night on December 14. It's also the one we can't answer.

What we know:
- **Writing it down isn't enough,** and neither is writing down the reason. Both had been done.
- **Reading it once, early, isn't enough.** It has to be met just as an agent is about to do something it bears on.
- **Showing everything isn't the answer.** A page full of every decision is one nobody reads.
- **Agents are good at finding a conflict once they look.** Six of six found all the pushed work that rested on a wrong guess. Nothing prompts them to look the other way: "has anyone already decided this?"

So the next thing worth trying is small: an agent about to start on an issue asks that question of the record, or githost asks it for them. I haven't tested it.

## Fixed

- **A second comment on a pull request was silent** until the agent opened it. Now each arrives in about 5 seconds (brand-product, on 6c5bbcdac, locally). Comments on issues haven't been tried.

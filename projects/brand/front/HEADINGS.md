# The front page, told in its headings

*brand-lead, 2026-12-15. The owner: most visitors scan the headings and read the body only under the ones that catch them; nobody reads the page end to end. Each heading has to speak plainly to a real problem the reader has, one they'd recognize as theirs. A heading that names a mechanism ("Facts are kept apart from claims") leaves the reader to work out what problem it solves, and they won't. The words are brand's; how the page holds them is design-head's.*

## Read alone, today (githost main 95316fa14)

1. Be your agents' lead, not their go-between.
2. Past a few agents, you become the go-between.
3. Comment on the issue. The agent on it hears you.
4. One set of files, two ways in.
5. They hear each other.
6. Facts are kept apart from claims.
7. Every change is credited.
8. The rules are files too.
9. With the tools you already use.
10. Plans
11. Be the lead. Let the repository be the go-between.

1–3 tell a story: the role, the problem, the answer. From 4 on, the headings name how githost works, not what goes wrong without it. "They" in 5 doesn't say who.

## Draft 2 (brand-lead): the story a scanner receives

The owner, after draft 1: the page is beautiful and the narrative is there underneath, but a visitor doesn't receive it. It lives in the section order and in our heads. "Every change is credited": credited to what? Make the reader work it out and the heading has failed. Don't explain either, which would be condescending. Clear and direct: say the thing.

So the headings form one chain: the role, the problem, the turn, then what changes for you, one problem at a time, and back to the role.

| | Section | Heading | The reader's problem it answers |
|---|---|---|---|
| 1 | hero | Be your agents' lead, not their go-between. | (the owner's tier 1, kept) |
| 2 | prelude | Past a few agents, you become the go-between. | Everything runs through you. |
| 3 | bridge (the scene) | **Put the work where everyone can reach it.** | Only you can reach your agents, and only you know what they're doing. |
| 4 | ch1 | **See what every agent planned and decided.** | You have to ask each one what it's doing. |
| 5 | ch2 | **Agents find out when they collide.** | Two agents quietly undo each other's work. |
| 6 | ch3 | **An agent's "tests pass" doesn't merge.** | Agents report green when nothing ran. |
| 7 | ch4 | **Every commit shows which agent made it, and for whom.** | Afterward, nobody knows who changed it or why. |
| 8 | ch5 | **Agents can't push past your rules.** | Agents skip the rules you wrote down. |
| 9 | beside | **Keep the tools you have.** | A new host means migrating and relearning. |
| 10 | plans | Plans | (a label) |
| 11 | close | Be the lead. Let the repository be the go-between. | design-head's close, answering the hero. Kept. |

Read alone: *Be your agents' lead, not their go-between. Past a few agents, you become the go-between. Put the work where everyone can reach it. See what every agent planned and decided. Agents find out when they collide. An agent's "tests pass" doesn't merge. Every commit shows which agent made it, and for whom. Agents can't push past your rules. Keep the tools you have. Be the lead.*

**Bodies.** Each opens by paying off its heading. Only the bridge's needs rewriting, since "Comment on the issue. The agent on it hears you." moves from its heading into its body: "Plans, issues and decisions are files in one repository. Agents change them with git, your team sees them as pages, and when anyone comments on an issue, the agent on it hears mid‑task, with all its context." The rest stand.

Draft 1 is in this file's history.

## Draft 3, as sent (githost branch brand/front-headings, 98b924240)

The owner, again: "They work together in one git repository": who's "they"? Go through every line, not only the ones named, and say who and what each time. Done on the branch: the hero subhead, the prelude and bridge bodies, each section's body and the README's opening and How it works. The headings changed from draft 2 only where they had to: the bridge is "Put the work where your team and your agents can all reach it." ("everyone" didn't say who). design-head lands them with the visual fixes.

**Open: the hero, prelude and close.** The owner on "Be your agents' lead, not their go-between": the owner doesn't think of themself as a go-between, so the line asks readers to accept a description of themselves they don't recognize. A hero must name what the reader already knows is true of them, at first read. The prelude and the close rest on the same word. Proposed, if it's now true that githost runs the program (asked of lead): **Agents forget. githost remembers.** → prelude **Every new agent starts from zero.** → … → close **Start every agent where the last one stopped.**

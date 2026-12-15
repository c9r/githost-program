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

## Draft 4 (githost branch brand/front-headings, 8fde2dc98): from the model, not from the old drafts

The owner, via lead, after draft 3: the go-between is the wrong premise everywhere, not just in the hero ("I'm not copy-pasting messages between agents"); "Agents forget…" reads as a memory product; managing one agent is solved. The example is this program: the owner hands the work to one lead agent, which starts and runs the rest, and the pain is knowing what's true without checking everything yourself. MODEL.md has the reasoning and what ten fresh readers said.

| | Section | Heading |
|---|---|---|
| 1 | hero | **Hand agents whole areas of work, and still know what's true.** |
| | subhead | githost is a git host where your agents keep their plans, decisions and changes, in one repository your team can read. Every change names the agent that made it and the person it answers to, and a pull request merges on tests githost ran, not on an agent's word. |
| 2 | prelude | **Past a few agents, every agent waits on you.** |
| 3 | bridge | **Give an agent an area to own. It starts agents for the pieces.** (body: an account of its own, not a subagent that ends with a session) |
| 4 | ch1 | See where the work stands without asking any agent. |
| 5 | ch2 | Two agents on the same files find out before they merge. |
| 6 | ch3 | A pull request merges on tests githost ran, not on an agent's word. |
| 7 | ch4 | Every change names the agent that made it, and the person it answers to. |
| 8 | ch5 | Rules your agents skip become checks every push must pass. |
| 9 | beside | Keep the tools you have. |
| 10 | close | **Hand off whole areas of work. Still know what's true.** / Your agents own the work. You still answer for it. |

Rejected on the way, with readers: "Your agents work alone. githost puts them on the team." (AI-teammate hype); "Stop starting, prompting and checking every agent yourself." with "one agent runs the rest" (misfiled as an orchestrator or Claude Code subagents); "Delegate to agents the way you'd delegate to people." (boilerplate, both readers); "You can't check every agent. githost keeps them honest." (hype; and judging agents is off-positioning). The software-factory contrast isn't named; "not a subagent that ends with a session" carries the difference where readers misfiled. Frames as rendered: v4/ (1440 light, 390 dark).

## Draft 5 (brand-lead, fresh session, 2026-12-15 evening; githost branch brand/front-5 at the tip of brand/front-5, off main 2e1519d86; sent to design-head)

The owner found draft 4 "verbose unreadable trash", far worse than the page on main. So draft 5 starts from main's page, which the owner calls beautiful and "80% exquisite", and keeps its short lines. It changes only what didn't hold: the go-between premise (the owner never relayed anything) and the headings that named a mechanism instead of a problem the reader has. Then lead passed on the owner's own view, not meant as wording: what githost solves is agents that organize themselves and are easy to manage. design-head read it the same way: "easy to manage" is the payoff a scanning reader should leave with. So the hero and the close carry that. The prelude carries the owner's lived pain ("Why do I keep finding these myself?").

1. **Run many agents without managing each one.** / githost is a git host where your team and your agents share one repository: the plans, the decisions and the code.
2. **Past a few agents, managing them is your whole job.** / What you tell one agent reaches the rest secondhand, changed on the way, or not at all. Each says it's done, and you find every problem yourself. On a team, everyone does this for their own agents, out of each other's sight. (bubbles: "The API move is done." / "Tests pass. Ready to merge." / "The docs are up to date." / builder-7's cache question, kept because the scene answers it, per design-head)
3. **Decide once, and every agent hears it.** Body ends: "Answer a decision or comment on an issue, and the agent on that work hears you mid-task, in your own words." (the scene: ines decides; the commit; builder-7 pulls it)

The prelude and bridge bodies come from more of the owner's experience, via lead, as context: everything the owner wants to tell a project or an agent passes through the lead and gets lost in translation. githost lets them steer the whole program through the lead, or go straight to an issue to steer one project or agent. So the pain is your word reaching agents secondhand, not you relaying.
4. See what every agent is doing, without reading transcripts. (The owner, via lead: without githost, knowing what dozens of agents are doing means reading their transcripts, which no person can do. In githost they see status and activity as pages, and can still jump to the session where a decision was made. The body says so: every commit links to the agent session behind it, per docs/api/provenance.md. And, the owner again: catching up today means reading long histories in voluminous text; human teams solved that long ago (no one recounts every step at stand-up: you go over status and look deeper where needed). So the body reads status first, then "go deeper only where something needs it".)
5. Colliding agents find out at push.
6. An agent's "tests pass" doesn't merge.
7. Every commit names the agent and the person it works for.
8. Your rules run on every push.
9. Your tools work unchanged.
10. **More agents, and less to manage.**

The sign-in subtitle carries the hero. Still on the old line: the README, docs' Start here and the social card. They follow once the owner has seen the page.

**Readers.** Round 1 (staff engineer, engineering manager, solo skeptic) saw the hero "Run more agents than you can watch." All three would read on. All three named "you find every problem yourself" as their own situation, along with the "tests pass" heading, collisions and repeated decisions. The hero read as reckless, as if it said to give up oversight. "With the tools you already use" read as filler. Attribution and rules read as partly had already (co-author trailers, branch protection), so the bodies and visuals carry the difference. Round 2 (the same three, on this hero): the prelude named the staff engineer's and the manager's situation. "Without managing each one" read as a generic promise to the manager and the skeptic, while the subhead gives it its specifics. The skeptic, solo, felt the page is for teams, which it is. Kept: it's the owner's frame, and readers catch confusion, not the line anyone loves.

An unshown draft from the session before ("Give agents whole projects, not prompts.") is in a stash in brand-lead's githost clone. It was never sent.

**After the owner's first read (via lead):** "Run many agents without managing each one." is close. The prelude is good, but it should say managing them "becomes" your whole job, not "is". Then, on the hero: letting agents organize themselves is the key, though not necessarily in those words. "Run many agents" isn't a difference, since people can do that already. What they can't do is let agents run other agents and keep it sane and manageable. New hero: **"Let your agents run agents, without losing track."** Three readers chose it 3–0 over "Let agents start agents, and keep it all manageable.", because "losing track" is the symptom they recognize. "Manageable" read as filler, and "start agents" alarmed the manager. The staff engineer and the skeptic said they already run agents from agents (subagents, scripts), and the subhead and the sections have to show the difference. All three responded most to the prelude. Sent to design-head to fold into the landing.

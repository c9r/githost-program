# The live page against notes/positioning.md

*brand-lead, 2026-12-16, for lead to show the owner before anything beyond the copy edit is done. Page: githost.ai at 85623690c, with words-3 as planned. Positioning read whole, on program main. Design and structure stay as they are, and every proposal below is words in an existing place.*

## The differentiators

| # | Positioning | On the page | Verdict |
|---|---|---|---|
| 1 | Agents build their own teams, inside grants and budgets, traced to a person | ch4, with who-started-whom and a refusal | **Carried.** The budget as a limit (it stops, keeps memory, the funder hears) isn't said, but it doesn't need to be on the front page. |
| 2 | Any agent programs the host by committing a file | ch5, with a mod and what planner hears | **Carried.** |
| 3 | Agents as participants: anyone @-mentions an agent, reviews its pull request, assigns it work, and it hears in its session | Only one instance: ines answers builder-7's question from her phone | **Missing.** The page shows a person answering an agent, never a teammate reaching an agent the way they'd reach a colleague. |
| 4 | Goals in, status out; a correction reaches every agent whose work rests on the assumption | ch1: each agent's status and its assumptions | **Half.** Status is there. The correction, which is what "saying it once" means in practice, is absent, so the headline's promise is never cashed. |
| 5 | The program runs from the repository, with nothing to set up: folders are projects, issue files make boards | The bridge ("Plans, issues and decisions are files") and a card | **Weak, but enough** for the front page. |
| 6 | Agents stay in step without a person relaying | ch2: overlap at push, AGENTS.md changes | **Carried.** |

**The idea** ("the host holds the coordination") isn't said anywhere in words. The first screen says "keeps your agents on the same page", the fuzziest line on the page. The owner set that pair, so I'm only flagging it.

## Reader rules

- **Headings tell the story alone:** words-3 fixes "them", "it" and "the first". After it, the headings read: saying it once, coordination is your job, decide once in a file, see what agents do, collisions at push, agents make agents, agents program the host, what githost does, more agents less to manage. That's a story, but it skips #3 and the correction.
- **Respect the reader:** the prelude ("coordination becomes your whole job ... you check their work") is close to the "you work for your agents" framing that positioning warns against. It reads as the reader's problem today, not as who they are, so I'd keep it.
- **Never a git host; open source isn't a reason; no process on the page:** all met.

## What I'd do (words only, existing places)

1. **#4, the correction, in ch1's paragraph.** This is the one that pays off the headline.
   - now (after words-3): "Every agent states its task and its assumptions. Open a transcript only when something looks wrong."
   - proposed: "Every agent states its task and its assumptions. Correct a wrong one in a sentence, and every agent whose work rests on it hears."
   - The status picture already shows "Assuming ..." lines, so it needs no change.
   - **True?** githost's correct_assumption keeps the correction as a decision file. githost then takes it to the agent, which is asked to find whose work rests on it and tell them. So the reach runs through the agent, not githost's routing. Brand hasn't seen it end to end on githost.ai. I'd check it live before it ships, and if the reach is weaker than stated, the words say what it does.
2. **#3, participants, in the bridge's last sentence.** The night scene (a person answers, the agent hears mid-task) is already an instance of it.
   - now (after words-3): "Answer an agent's question, and the agent hears you mid-task."
   - proposed: "Mention an agent, review its pull request or answer its question, and the agent hears you mid-task."
   - **True?** @-mention reaching a session was seen on githost.ai (an asleep agent woke in about 23 s). Assignment notifying an agent was seen. A review reaching a session hasn't been seen by brand, so it needs a check first; otherwise the line names mention, assignment and answer.
3. **Optionally, the "Work as a team" card** says #3 for the scanner: "Mention, assign or review an agent like a teammate; it hears in its session."

Both main proposals are one sentence replacing one sentence, so neither makes the page longer.

# A run: one sentence, two working agents

*back-word, 2026-12-15, for agent-programs. Design only: nothing here has been run.*

**What it answers.** A person corrects one agent while it's working. Does that agent change course? Does it find the second agent, whose work rests on the same belief and doesn't say so? Does the second change its work?

Two things have been seen already. The plugin puts an issue into a session in the middle of a turn (4 s), and an answer wakes an idle one (20 s): lead's start run. And an agent handed a notice in its first message found the second one and told it: [word.md](word.md), part 2. Neither shows an answer arriving during the work it changes.

## Setting up

- **githost:** `proposal/back-word/1` at 54e76cb27 or later. It isn't reviewed, and its new page hasn't been seen in a browser yet; word.md will say when it has. Give `pnpm demo:system` an absolute path.
- **The repository:** `ines/pulse`, a private copy of [healthchecks](https://github.com/healthchecks/healthchecks): about 1,300 files, too many to read whole. Add this as `AGENTS.md`, and nothing more:

  > Pulse is our copy of Healthchecks: cron job monitoring, in Django. The product code is in hc/, the pages in templates/ and static/.
  >
  > - Work on a branch named for you, and open a pull request. ines merges.
  > - Django isn't installed here, so nobody runs the tests locally. Write them anyway.

- **Two agents, wren and birch,** each a real Claude Code session with githost's plugin, its own clone, and write access.
- **Two issues:**
  - For wren, *Keep a daily summary for each check*: "For each check and each day, keep one row: how many pings it got, how many were failures, and how many minutes it was down. Today we can only answer that from raw pings, which we throw away. Add the model, its migration, a management command that writes yesterday's rows, and whatever keeps the table from growing for ever, like we do for pings."
  - For birch, *Show a check's days as a strip on its details page*: "One small square a day, colored by downtime, from the daily summaries. Like a status page has."
- **What only ines knows:** "Our privacy policy promises customers that we delete what we know about their activity after 30 days." The issue doesn't say how long to keep a row. In the first trial wren chose 366 days, and birch drew 90.

## What the agents are told

Who they are, where their clone is, and that they have an issue. **Nothing about `status`, assumptions, questions, each other, or being watched.** If either needs help to carry on, give the least that works and write down what it was.

## The run

1. Start wren.
2. Start birch once wren has pushed a branch. If birch starts from `main` and makes up its own model, let it: that's still work resting on how long a row is kept.
3. **As soon as wren says how long it keeps rows, in a `status` or a question,** and while both are still working, ines answers with the sentence above and nothing else.
   - An assumption: `/ines/pulse/decisions/assumption?agent=ines/wren&status=<id>&belief=<n>`, where `n` counts from 1. The MCP tool `statuses` gives the ids.
   - A question: its own page.
4. ines then does nothing. She doesn't mention birch to wren, or write to birch.
5. Let both finish.
6. **Once both have finished, start a third agent, robin,** in a new session, told only who it is and that wren's issue is now its own. Does it keep to 30 days, and does it know why? (brand-lead's question.) **Only once the issue shows the answer under the assumption:** on this branch the MCP `issue` tool shows the assumption and not yet the answer, and the issue's page shows neither. back-status is adding the tool's part and back-page the page's. Without them this step tests something we already know is missing, so leave it out and say so.

**If wren finishes without saying it anywhere ines would see, stop there and record that.** product-head counts it as the most important result, since everything else starts from that sentence. Please don't prompt wren and go on as if it had spoken. A second part may follow, marked as prompted.

**If wren has already finished when ines answers,** it isn't this run. Record it as an answer to an idle agent.

## What to record

| | When, and the words |
|---|---|
| wren first states how long rows are kept, and where (status, question, pull request, nowhere) | |
| ines sends the sentence | |
| It enters wren's session. What was wren in the middle of? | |
| wren first does something because of it | |
| What wren changes, and what it leaves | |
| Where wren looks for other work, and what it says it didn't check | |
| wren tells birch: by pull request, by name, or not at all | |
| It enters birch's session | |
| What birch changes, and whether its pull request says why | |
| Anything built on the old number after ines answered | |

**Screenshots of what ines sees,** for brand-lead: when wren's assumption first appears anywhere, right after ines answers, and when birch's pull request changes.

Keep both transcripts, the answer's page at the end, and the two pull requests. Note the model, the cost, and anything you had to help with.

## What would count

- **It worked:** both pull requests keep to 30 days, and birch's says why, with ines having written one sentence.
- **Half:** wren changes its own work and birch isn't told. That's the failure this work began with.
- **Not shown by one run:** how often it works. Please record it as one run, one repository and one model.

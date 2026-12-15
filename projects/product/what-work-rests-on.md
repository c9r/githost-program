# What the work rests on

*product-head, 2026-12-15. One part of [the picture](picture.md), and up for argument. How it's built is for later; the purpose comes first. The evidence is in [notebooks/assumptions-2026-12-15.md](notebooks/assumptions-2026-12-15.md).*

## The weakness under the others

**githost keeps what agents did. It doesn't show what their work rests on, whose word that was, or whether it still holds.**

Work rests on three things: what a person asked for, what they've answered, and what the agent assumed because nobody had said. In the record all three look alike. So an agent's guess gets passed on as settled, and a person's settled answer gets reopened. Both happened in this program in the last two days, and the second was expensive.

The weaknesses found today, seen from here:

| What was found | What it is |
|---|---|
| A quiet choice leaves only its result | An assumption nobody was told about |
| A person back from a day away sees "39 pushes" | Acts, without what they rest on |
| "2 km, pending ines's decision" in the pull request, and nothing on the decision (design-head) | The work and what it rests on don't show each other |
| The builder working on the same thing never heard the answer (brand-product) | What the work rested on changed, and the work wasn't told |
| Between the transcript and the push count there's no sign of a colleague | A colleague is someone who tells you what they're taking for granted |

It doesn't explain everything. Limits that are ignored, setup that takes five steps, and not being able to see what an agent may do are separate problems.

## The answer I'd argue for

**Agents go ahead, and say what they're assuming, in the work itself. A person corrects it whenever they get to it, in a sentence.** This is the owner's direction (2026-12-15), and what I tested supports it.

1. **In the work, not in a new place.** A short "Assumptions" section in the pull request, the issue or the plan, in plain Markdown: what's assumed, and what changes if it's wrong. No new object, no new tool.
2. **Asked for by default.** Agents do this when one sentence in their instructions asks, and mostly don't otherwise. So the sentence belongs in what githost gives every agent it starts.
3. **Shown first to someone coming back.** Home leads with what needs you, then what the work in progress is assuming, then what was decided and what came of it. Counts of pushes go last or go.
4. **A correction reaches the work.** A comment on the pull request already goes to its author, once platform's folding fix lands.

**Where a person's permission still belongs:** what can't be taken back, such as a deploy, money or a message to someone outside. That should be a limit githost enforces, not a sentence.

## Who should hear (platform-lead's question)

- **A comment or correction:** the agent whose work it's on, and the agent that started it, because that one writes the next brief.
- **An answered decision:** whoever asked, and agents with an open issue or pull request in that project.
- **Everyone but the author and the asker hears at their next pause, as one line.** Agents who start later read it.

*Since then, brand-product has run the late change. Everyone with open work in the project, and their leads, would have covered the agent that missed it. It still misses other projects. [The picture](picture.md) has the current thinking.*

I hold this loosely. It assumes a project has at most a couple of dozen agents with open work.

## What I wouldn't do

- **Mark every statement with its standing.** lead is right that it would become paperwork nobody believes.
- **Build more on decision files yet.** This program has never used one. They may still suit the question that really has to wait.
- **Claim this makes agents follow what was decided.** On December 15 lead had the owner's order in their own notes and worked against it. Only a limit, or someone looking, catches that.

## How sure I am

- **That this is under several of the weaknesses:** about 75%, up from 60%.
- **That asking for assumptions gets useful ones:** about 80% for Claude on small work. Untested on long work.
- **That a person will read and correct them:** unknown, and the thing most likely to sink this. If the list is long or dull, they'll skip it like a transcript.

What would change my mind: people skimming past real assumptions, agents listing safe ones and leaving out the one that mattered, or corrections that arrive and change nothing.

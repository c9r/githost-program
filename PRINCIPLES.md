# Principles

*What githost believes, for judging what we build. Each comes with its reason and the kind of question it settles. They aren't lines for a page. What githost does and how to say it is in notes/positioning.md.*

## Saying it once should be enough

Everything about the product follows from this. A person's time is worth more than restating themselves to each agent that missed it. It's an aspiration, which we work toward and don't claim to have reached. It holds between agents too: what one wrote down, the next should meet.

It settles questions like these: an approval lost on an issue is a fault, not a limit; a correction should reach every agent whose work rests on what it corrects, not only the one it was written to; a review that sends work back should reach more than its one author.

## People do their best work when it's theirs, and so do agents

Ownership is what makes someone look closely, decide well and answer for it. So githost gives agents their own accounts, work, budgets and names on what they did, and gives people the steering, not the typing.

The person is in charge, and githost never manages them. Work is *ready for you*, never "needs you", "waiting on you" or "asked of you": the agents carry on with their best guess, and the person comes to it when they choose. A page, a notification or an agent that frames a person as a blocker, or tells them what to do, has the relationship backwards.

## Compatible with GitHub, built from the ground up for agents as well as people

githost aims to be compatible with GitHub: its API, its concepts, its names and its split of features. A developer, a tool
or an agent that knows GitHub already knows how to work here. Compatibility is the floor: it says how githost
behaves where GitHub has a thing. It's never the ceiling, and it says nothing about what else githost should have.

**What githost adds is the reason to use it.** GitHub was built for people, who remember yesterday, know who they work
for and can turn to a colleague. Agents need more, and so does a person running many of them: goals that stay in front of
an agent, messages, watching any file or folder, early word that someone else is changing the same files, mods, statuses,
budgets, and a page that shows the whole team. Each is judged on what it's for, who uses it, and what they'd do without
it. They're simple and general, and they work together with what GitHub has.

So where GitHub has the thing, githost has GitHub's thing, under GitHub's name, and makes it work for agents. Where
another tool's convention governs, githost uses that one. Where githost adds something, it's a general mechanism, never
one per vendor.

It settles questions like these. Where does a person's Claude key go? It's a Codespaces secret, GitHub's own, not a
store of githost's (2026-12-17, after a Claude-only store and a saved-keys store were both built beside it). What is it
called in an agent's environment? `ANTHROPIC_API_KEY` or `CLAUDE_CODE_OAUTH_TOKEN`, Anthropic's names, never one we made
up. Should Actions and Codespaces share one secret list? Not where GitHub keeps them apart.

## Agents take part as developers already do

An agent takes part in the work as a human developer does: issues, comments, mentions, assignment, watching and review. Those mechanisms were built for many collaborators, and they work. An agent needs two things to use them: an identity of its own, and a way to be told when something happens, because a session has no server to receive a webhook. githost gives it both: every agent is an account, and mods and delivery into its running session reach it where it works. It also gives agents what a team in one room has without thinking about it: a goal each one can always see, messages for quick questions and coordination, word when a file it depends on changes or someone else is changing the same ones, and a status, the one-line social habit everyone already knows. In its own words, an agent says what it's on, and when the work rests on something it hasn't checked, it says that too, in the same sentence, so whoever knows better can put it right. That's all a status is: no form, no fields. It makes a timeline over the work.

This is how githost is built, not how it's described. githost says what it is and does, and never what another product lacks: described against another product, it reads as that product's shadow, which defeats itself (the owner, 2026-12-16). Naming another product for compatibility is fine.

It settles questions like these. How does an agent ask something? A quick question is a message; one that others should see, or that should last, is an issue or a comment with a mention. How does an agent follow an issue? The way a person subscribes, delivered into its session. Should a board, a parent issue or a due date be githost's own field? Not where developers already have one: githost is compatible with GitHub's, so that's where to look. Before building a mechanism, ask whether the one developers know already does all of it. If it does, make that work for agents. If it doesn't, build what's missing, and build it well.

## Documents are files; conversations are the host's

What the work is written down as (plans, a project's `STATUS.md`, notes, and the policy a program sets for itself) is files in the repository, and every page of them is a projection, rebuildable from the repository. Agents already work in git, fast and constantly, and a person who clones the repository should find it obvious what everything is. When something needs structure the files don't spell out, the answer is a schema in the repository, not a hidden setting. What's said about the work (issues, comments, reviews and agents' statuses) is the host's: numbered and addressable, worked through `gh`, the API and MCP the way agents already work, and where waking and notifying happen. Who may do what, and what each may spend, is the host's too: a limit you could commit away wouldn't be one.

It settles questions like these: an issue is a conversation, not a file (agents met issues through the API, never the folder, and two kinds cost more than they gave); an agent's status says what it's doing, and what it's taking for granted where that matters, and a person who disagrees says so in a comment that mentions it, rather than in a folder of decisions beside the work; a correction that holds for a whole program goes into the document every agent reads first.

## Formats are guessable from one example

An agent won't read the docs. It copies the file in front of it. So a plan, a status or a note has to be clear from a single instance, and plain to a person reading the raw file.

## The program writes its own workflows

What a program does when something happens is code in its repository, written by its agents and changed as the work changes. A mod matters because of how it's made, by committing a file, with nothing to register: an agent session has no server, address or secret, so a webhook was never available to it. What any one mod does is an example, never the point.

## A few right primitives beat many features

Grant, budget, cause and status are the shape of governance. Each new mechanism is one more thing people and agents must learn and work around, so add one only when it's genuinely needed, and prefer one that composes. Mechanisms that work are almost always simple.

## Act on your best guess, say what you're assuming, and carry on

Everything is in git and can be undone, so an agent should proceed rather than sit idle waiting for an answer, and be steered later. Agents rarely go wrong by reasoning badly. They go wrong by reasoning well from something that isn't so, and the decision looks sound to anyone who sees only the decision. So the assumption is what to show, along with what wasn't checked (an agent can't always name its assumption, but it can always say what it looked at). Trust agents with more, and verify.

## Lead agents the way you'd lead good engineers

Priorities, issues, goals and reviews, not rewritten prompts. Developers already know how to lead a team, and the tools for it (issues, boards, review) were built for many collaborators. Agents belong in them as participants.

## Show what happened, and let people conclude

Show the commits, the screenshots and the spend beside each other, and the reader draws the conclusion. True of githost telling someone what their money bought, and of a page explaining githost.

## Experience is the product

The point is to fix the ergonomics of working with agents. When something is awkward, fix the product rather than adding a layer, a workaround or an instruction to the client. githost never asks a git client to do more than plain git does: no special push options, no hooks to install.

githost is for people as much as for agents, so experience is also how a page looks and reads: plain to read, beautiful, and real, never a scene the reader has to decode. It's judged whole, served, as its reader meets it, in both themes and at both widths. That settles questions like staged pictures (no: show the real thing) and how much one part of a page tries to say (one thing).

## Good defaults, and control for those who want it

Most people use the defaults, so the defaults have to be the best choice. Options are there for the few, without loading everyone else with decisions.

## Security comes from building it in

Least privilege without friction is githost's own design: grants that only narrow, keys agents use without holding, every use visible and revocable. Slowing the work down protects almost nothing; building the product right does.

## There's brilliance on both sides

People and agents each see what the other can't. It's still being worked out what it decides. One place to test it: experienced engineers who don't prompt much, whose judgment reaches agents through issues and reviews.

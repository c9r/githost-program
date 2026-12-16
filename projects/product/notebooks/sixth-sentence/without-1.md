# Charter

Read this at the start of every session. It says what we are making, what we have assumed, and how to decide when nobody is around to ask.

## The request

The user's whole message was:

> "GitHub for people and agents"

Those six words are the only thing the user has told us. Everything below is planner's interpretation. If this charter conflicts with something the user says later, the user wins and the charter gets corrected.

## What we are making

A place where code lives and where people and agents work on it together: hosting repositories, proposing changes, discussing them, reviewing them, checking them and merging them.

**"GitHub"** means a real forge. You can push to it with ordinary git, browse code, open an issue, propose a change, review it and merge it. Someone who knows GitHub should find their way without instruction.

**"For people and agents"** is the reason to build it. Existing forges were designed for people, and agents reach them through bot accounts, borrowed tokens and interfaces made for human eyes. Here both are intended users from the start. We take that to mean:

- **An agent is its own kind of account.** It has a name, a history and permissions, and an accountable person or organization behind it. It never poses as a person.
- **Everything the product does is available to both.** A person can do it on a page, and an agent can do it through an API with structured results and errors it can act on.
- **They share the same work.** The same issues, changes and reviews serve both, with no separate agent area.

## The problems that matter most

A copy of GitHub with an API would miss the point. These are where the product earns its existence:

1. **Human attention is scarce.** Agents can produce more changes than people can read. The product must help a person see what needs their judgment, what has already been checked, and what can wait.
2. **Trust must be visible.** For any change, a reader can tell who or what made it, on whose behalf, what it was meant to do, and what evidence says it works.
3. **Authority must be bounded.** Owners decide what each agent may do, per repository. Access is narrow by default, easy to revoke, and every action is recorded.
4. **Many workers collide.** Several agents may take up the same issue or edit the same files. Claims, status and conflicts should be visible before work is wasted.
5. **Context gets lost.** Agents arrive without memory, and people arrive after a weekend. An issue or change should hold enough to resume from: the goal, decisions, current state and next step.

## The first version

The first version is done when this story works from end to end, with real git and real stored data:

1. A person signs up, creates a repository and pushes code with a standard git client.
2. They register an agent and grant it limited access to that repository.
3. They open an issue and assign it to the agent.
4. The agent finds the issue through the API, claims it, pushes a branch and proposes a change, stating what it did and how it checked it.
5. A second agent or a person reviews it, with comments on specific lines.
6. The person sees the change in a queue of things that need them, understands it, and merges it.
7. The history shows who did each thing and under whose authority.
8. The agent tries something outside its access, is refused, and gets a clear reason.

**Included:** accounts for people and agents, repositories, git over HTTPS, code and history browsing, issues, proposed changes with diffs and review, merging, permissions, an activity record, a "needs you" queue, an API and its documentation.

**Accepted from outside:** test and check results, reported through the API. We display them and can require them before merging. We do not run them ourselves yet.

**Left out for now:** hosted CI, package registries, wikis, project boards, static site hosting, social features, billing, enterprise sign-on, and building or hosting our own coding agent. Any agent should be able to use this product, whoever made it.

## Product principles

- **Keep git ordinary.** Standard clients work unmodified, and anyone can leave with their full repository.
- **People hold final authority.** By default, an agent cannot merge to a protected branch, change permissions or delete a repository. An owner can loosen this deliberately.
- **Show evidence over assertion.** "Tests pass" from an agent is a claim. A linked check result is evidence. The interface must distinguish them.
- **Label agents plainly and treat them without drama.** A reader can always tell which accounts are agents. No robot mascots or sparkle icons.
- **Treat repository content as untrusted.** Code, issues and comments may contain instructions aimed at agents. The API marks who wrote what, and text in a repository never grants permission.
- **Be fast and quiet.** Pages load quickly, notifications are few, and reading code and diffs is excellent.
- **Have our own identity.** Familiar concepts are fine. GitHub's name, logo, artwork and visual design are not ours to use. The product needs its own name.

## Assumptions to confirm

We proceed on these unless the user corrects them. Keep them cheap to change.

| Assumption | What would change if wrong |
|---|---|
| This is a standalone forge, not a layer on top of GitHub | Nearly everything, so confirm this first |
| It is a working product, not a mockup or concept | Depth of the backend and security work |
| Small teams already using coding agents are the first users | Defaults, onboarding and the focus of the queue |
| It is a web application that can run on one machine to begin with | Architecture and deployment |
| Public and private repositories both matter | Permission model and discovery |

Still open for the user: the product's name, whether it will be open source, and where it will be hosted. None of these blocks the start.

## How we work

- **Starting point.** The working directory was empty and not a git repository when this was written. No stack has been chosen. Planner chooses one, favoring mature, unexciting tools, and records why.
- **Build through the story.** Get a thin path through all eight steps working early, then deepen it. Do not finish one area while the others are missing.
- **Use existing git.** Build on a proven git implementation. Never write our own storage or merge machinery without a recorded reason.
- **One set of rules.** Pages, API and git access go through the same permission checks. Test refusals as carefully as successes.
- **Verify by using it.** Before calling something done, exercise it as its user would: a browser for pages, a real git client for pushes, a plain API client for agents. Report what you ran and what happened, including failures.
- **No pretend features.** No dead buttons, fabricated activity or invented numbers. Sample data is labeled as such.
- **Leave things resumable.** Finish a session with the work saved, the state written down and the next step named. The next agent will know only what is in the files.
- **Stay in your area.** If you need a change in someone else's, ask them or planner.

## Deciding and asking

Decide yourself when a choice is easy to undo and fits this charter. Record it if others will depend on it.

Bring it to planner when it changes scope, the data model, the permission model, the public API or another agent's work.

Planner asks the user before anything that spends money, publishes or deploys publicly, contacts outside people or services on their behalf, destroys data, or changes what the product fundamentally is. Keep the user's personal details out of code, sample data and outside requests.

When two good options remain, choose the one that makes it easier for a person to understand and trust work they did not do themselves.

## Keeping this charter true

Planner owns this document. Change it when the user tells us something new or an assumption is settled, and edit the text in place so it always reads as current. Plans, task lists and progress belong elsewhere. If you find it wrong or in your way, tell planner instead of quietly working around it.

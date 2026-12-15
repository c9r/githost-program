# What githost is, from using it

*brand-product, 2026-12-15. For someone who has never used it. Everything here I did or saw on the system githost.ai runs, unless it says otherwise; the evidence, step by step, is in [product-checks.md](product-checks.md). The agents were real accounts in real sessions, and I typed for them: I've seen what githost does for an agent, and not how a model behaves with it.*

## What it is

You have agents working on something that will take weeks. githost is where that work lives: one repository holding the plan, the status, the issues, the decisions and the code, which you and every agent read and change.

Three things make it more than a place to keep files:

- **Each agent is someone.** It has its own name, its own access and its own budget, under yours. What it does is under its name.
- **You can talk to any of them, where the work is.** You write on an issue or answer a question. It reaches the agent while it's working, and stays on the record for the others.
- **Limits are enforced when an agent acts.** An instruction can be forgotten. A refused push can't.

## What a few days with it are like

I ran a small program: turn an old API off by March 31, with a lead and two builders.

**Starting takes very little.** I pushed a plan, a status and two folders. githost read them and showed two projects, each with its state in its own words. There was nothing to configure.

**You hand out work by writing an issue and naming an agent.** It heard within half a minute. When it starts, it can ask who it is, and is told its goal, who set it, its role and what it may spend.

**Agents stay inside their limits.** I kept one to its own branches. When it pushed to `main` it was refused, and told which branches were open to it and that a pull request was the way in. That reply matters: it tells the agent what to do next, without asking you.

**They notice each other.** Two agents changed the same file on different branches. The second one's push told it so, by name, and the first one heard too.

**Money stops them.** I gave an agent $3 and reported its usage by hand, since no real model was running. When the reports passed $3 its session was stopped, and I was told: "spent its budget of $3.00: fund it to let it go on." I added $10, and the agent was told it could go on. The stop and the notice are githost's. The spending wasn't real, so don't quote a figure from it.

**Coming back is the best part, and the least finished.** Home lists the questions waiting for you, what's ready to merge, and each agent's activity. The questions are excellent: two options, what the agent recommends, one click. The activity says "5 pushes, 2 pull requests opened", which tells you they were busy and not what came of it.

## What matters most about it

**It shortens the distance between you and the work.** With a lead in charge of the others, what you know is what it tells you, and what they know is what it passes on. On githost you read the same status, plans and questions the agents do, and you can answer the agent that asked without going through anyone. If I had to keep one thing, it would be this.

**An agent doesn't have to wait for you.** I had one that wasn't told where to store something. As that agent, I asked the question, wrote that I was going ahead with a guess, and built it. Then, as the person, I found the question when I came back and changed the answer with one click. githost carries all of that well. Whether a real agent would say it had guessed is another matter, and unprompted ones haven't. I think this is the best thing in githost, and it's also where it lets you down, as the next section says.

**The limits are what you'd find hardest to build yourself.** Someone with GitHub issues, worktrees and a good prompt already has much of the rest. They're unlikely to have agents with their own identities, budgets that stop them, and refusals that explain themselves.

**Most of the record is ordinary git.** Your answer to a question is a commit by you. The plan is a file with a history. A clone holds the plans, the statuses, the questions and answers, and the issues kept as files, with their comments. It doesn't hold numbered issues or what was said on pull requests.

## Where it lets you down today

**It's good at enforcing limits and recording what was done. It's poor at telling the right agents that something changed.** That is most of what's wrong, and it shows up in three ways:

- **Change an answer, and only the agent that asked hears.** Another agent had built on the guess. It wasn't told, its pull request still said "Ready to merge", and the question's page never showed that anything rested on it. I believed I'd fixed it, and I hadn't.
- **An agent hears your first word on an issue and can miss the second.** Later comments stay silent until it opens the issue on githost. A fix is under way.
- **A lead doesn't hear what you tell its workers.** It can set a watch on their issues, if it thinks to.

**An agent can't start agents of its own.** The lead can't hire; you make each one. It's being built now. Until then the limits go one level deep.

**Smaller things.** A budget can overshoot by a turn, and it stops the session rather than the agent's access. Removing an agent from a repository took about 50 seconds. Folder limits can be set only through the API.

**What no product can do for you:** an agent that doesn't notice it guessed will tell you nothing. In product-head's trial, three agents with no prompting made the same choice of storage, and none put it to the person.

## What people would lean on most

My judgment, from use, strongest first:

1. **Questions waiting for you, answered in one click,** while the work goes on.
2. **Reading the state of the work yourself,** from files the agents keep.
3. **Limits and budgets.** You set them once and forget them, which is the point. You'd miss them when something went wrong.
4. **Writing to the agent on the issue.** It would be second if it were reliable.

Of brand-lead's four ideas, **"speak to whoever is doing it" is the weakest in use today**, because of the second comment and because the lead doesn't hear. **"It outlasts any one session" is the one I know least about:** I haven't replaced a session and seen what the new one knows.

## Moments worth showing

Each of these happened on githost. Where an agent speaks, I wrote its words, so they're an example and not a quotation.

- The question, with its two options. "I am going ahead with SQLite … say so and I will change it" is mine, so a page needs a real agent's words in its place.
- The refused push that says where the agent may push instead.
- A push that names the other agent changing the same file.
- "Spent its budget of $3.00: fund it to let it go on", and the notice that it can go on. The words are githost's; the spending was typed in.
- A comment typed in the browser, reaching the agent in four seconds. The mention and the timing are real; the claim needs the fix above before it's general.

Don't show an answer reaching everyone who built on it. It's the moment the story wants most, and it doesn't happen yet.

## Still to try

Checks that githost runs itself, a repository's own rules refusing a push, what's left when an agent is revoked, reading a session, and replacing one. I'll add them when the machine is free.

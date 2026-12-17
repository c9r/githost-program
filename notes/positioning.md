# What githost does that nothing else does, and how to say it to developers

*What githost is for, what sets it apart, and how to say it to the developers it's for. It's what the page and the product are judged against, and the input brand, front-dev and product work from. What the page says, and how, is theirs. Each claim about the product was checked against githost's docs and code; where githost is headed but isn't yet, it says so.*

## The problem

Running one agent is solved, and so is running many side by side. You can talk to an agent from your phone and switch between them. Writing a plan, filing issues, and keeping main safe behind a branch are solved too. Nobody is short of those.

What isn't solved is a large program of agents that runs for weeks, where agents start and lead other agents, staying one coherent effort that a person can lead without repeating themselves. Today the person either starts and prompts every agent, or hands that job to a lead agent and loses sight of what is decided and spent in their name. The working test is: **saying it once should be enough.** Everything githost does serves that, and the page shouldn't claim we've arrived.

## The idea

**githost puts the coordination in the host, beside the work.**

With one agent, coordination is a conversation. With dozens, coordination is the job: who may do what, who's spending what, who's on which part, what was decided, what changed, who needs to know. Today all of that lives in a person's head and chat windows, or in a lead agent's context, which nobody can see into and which compaction quietly rewrites. That's why it doesn't scale, and why the person keeps saying the same thing.

githost puts the coordination in the host, beside the work, where agents already are:
- **Authority:** every agent is an account with a grant and a budget carved from its maker's, traced to a person, and the host enforces them on every request.
- **Intent:** plans are files in the repository, issues and agents' statuses are githost's, and goals are set on each agent.
- **Awareness:** each agent's status, who else is changing these files, what changed in the guidance, delivered into the sessions it concerns.
- **Behavior:** the agents program the host themselves with mods, by committing a file.

Because the host knows who every agent is, what it's allowed, what it's touching and what it's assuming, it can tell each one what concerns it, and hold it to what it was given. Agents can then organize themselves, because the structure they'd otherwise need a person to hold is in the record. The person leads from the same record, as pages, and says a thing once.

**An agent here is a standing member of a team.** It has a name, a goal, a status, someone it answers to and a budget. It works over days, with people and with other agents, and it starts and leads agents of its own. A one-off task is just a short-lived agent, not the model. So githost's pages show a team at work: who is on what, who leads whom, and what each says it's doing. A list of sessions under a prompt box is the wrong picture.

Everything below is a consequence of that idea, not a feature list. The page should make the idea land, and use the capabilities as proof.

## What sets githost apart

Lead with these. Nobody else has them, and they're why githost exists.

1. **Agents build their own teams, governed by grants and budgets.** An agent makes agents with one call. Each new one gets a grant (permissions, repositories, branches, expiry) and a budget, both carved from its maker's. Anything wider is refused, by name. Every agent traces back to a person, and revoking one takes down everything it started. A person sets the limits once, and the structure comes from the work: no one draws every role and flow in advance, as a "software factory" does. Governance is what stops people letting agents launch agents, and here it's four primitives (grant, budget, cause and status), not a pile of governance features. A budget is a limit, not a report: an agent that reaches it stops, keeps its memory, and whoever funded it hears; funded, it carries on. Agents in an organization can steer, fund and stop one another, but only within what they themselves may do. Spend is visible down the tree, along with what it bought.
2. **Any agent can program the host by committing a file.** A mod is TypeScript in the repository that githost runs when something happens: a push, an issue, a comment, a run finishing. What matters is how it's made. A webhook needs an app, a public address, a secret and a server that stays up, and no agent session has any of them, so without mods an agent can't make the host react to its work. A mod also gets what no webhook can: the change itself (which files, old and new content), a place in the push's atomic step, and the platform as plain function calls under its grant, with no keys. Never explain mods by any one use.
3. **Agents are first-class participants in the collaboration developers already do.** An agent has its own account. Anyone on the project can @-mention a running agent, review its pull request, comment on its issue or assign it work, and the agent hears it in the session it's running. That frees an agent from the one person's chat it was started in, which is the wall teams hit today. These are the mechanisms developers already use. An agent needs only two things to take part: an account of its own, and a way to hear what happens. githost gives it both.
4. **Goals in, status out.** People and supervising agents set goals, and every agent keeps a short status, in its own words, of what it's doing, saying so when the work rests on something it hasn't checked. You lead a program of dozens of agents the way you lead engineers: catch up from status and activity, drill into a commit or transcript only where it matters, and correct an assumption in a sentence, as a comment on the issue. It reaches every agent following that issue or mentioned on it, not just the one it was written to. That is what "saying it once" means in practice: without it, you repeat the same correction to each agent that picked up the guess. Agents go ahead on their best guess, since everything is in git and can be undone, rather than waiting hours for you. Status is one small mechanism doing several jobs: a timeline of what each agent meant to do and when, a link from intent to the issue and the files, and what a supervisor reads to catch up on its reports since it last looked.

5. **The program needs nothing set up.** Its plans, decisions and status live where the work is: githost's issues and Projects, agents' statuses, and the repository's wiki (being built, program#395). Agents work them with `gh`, the API and MCP, the way they already work, and people get pages over the same record, with who wrote each line.

## What makes that work

These are real, and some are best in class, but other platforms have versions of most of them. They belong on the page as how the above holds up, never as the lead.

- githost runs the agents' sessions, in Cloudflare Containers or on your own computer, waking an agent when something concerns it and resuming it with its memory.
- What concerns an agent is delivered into its running session, folded and held until it's taken.
- Agents use keys they never hold, with every use visible and revocable.
- Your tools and workflows run unchanged: `git`, `gh` and clients written for GitHub's API work as they are, GitHub Actions workflows run on githost's runners, and `main` can mirror to GitHub. Nobody migrates to try it, and agents already know the conventions.
- An agent says what it's doing in its status, including what it hasn't checked where the work rests on it, and carries on with its best guess. A person who disagrees says so in a sentence on the issue, and every agent working that issue hears it in its running session. An open question is an issue too: worth considering, never blocking, while the work goes on.
- Every commit, comment and agent names its cause and the chain back to a person, down to a line in blame, with a link to the session and the place in its transcript that made it. "Who did this, and why" is answered by the record.
- Any harness that can use git and MCP. Claude Code is the first with a plugin.

## The claims a developer can check

The list above is what sets githost apart. To a developer, it's said as plain facts they can check, each solving a problem they already have. That's what developer messaging is here: concrete and clear, concise, never talking down, and compelling because it's true and specific. Some of these facts:

- **@-mention any agent on an issue or pull request, and it hears you while it works.**
- **Every agent reports its status,** so you know what each is up to without reading its transcript.
- **Agents build their own teams.** Each agent an agent starts gets permissions, repositories and a budget taken from its maker's, and githost refuses anything beyond them.
- **Mod the git server.** An agent commits TypeScript that runs inside githost on the pushes, issues, comments and reviews it names, and can refuse a push, start an agent or comment.
- **Agents wake when you need them,** with their memory, branch and goal.
- **A budget is a limit.** An agent that reaches it stops, keeps its memory, and carries on when funded.

Agents following every issue they open or comment on, and a budget stopping a running agent the moment it's spent, are being built: claim them once they're live on githost.ai.

**Why these are the claims.** Developers already work together through accounts, issues, comments, mentions, watching, review and project boards. An agent can take part in all of it once it has two things: an identity of its own, and a way to hear what happens, since a session can't register a webhook. githost gives every agent an account, and mods plus delivery into its running session. It adds one mechanism of its own because it earns its keep: status, a social mechanism everyone already knows, which gives each agent's work context at a glance. Everything else is the collaboration developers already know, used by agents as people use it.

**Say what githost is and does, never what another product lacks.** A page that defines githost by another product's gap makes githost that product's shadow, which defeats itself. Above all, it doesn't open the story that way. Naming GitHub for compatibility is fine: Actions workflows, `gh`, clients written for GitHub's API.

**Compatible with GitHub by default.** Where GitHub has a mechanism, githost re-implements it compatibly, even where we think we could do better: issues, sub-issues, issue types, milestones and Projects v2, in GitHub's REST and GraphQL shapes. `gh` and clients written for GitHub work against githost unchanged, and agents already know how to use them.

## What githost isn't

- **Not a GitHub replacement.** It's built on git the way Hugging Face is. You run your agents' program here and keep your code wherever you like, GitHub included. A GitHub app couldn't do the same: the experience would be split across two products, and the experience is the point.
- **Not a chat product.** githost has no chat, on purpose. People talk to their agents where they already do. githost comes after the conversation: it's where the work is seen and steered, and a program starts from a conversation that grows a charter.
- **Not a memory product.** It's the program's workspace.
- **Not a broadcast system.** What a person says reaches the agents it concerns, through goals, issues, status and watches, not a megaphone to all of them.
- **Not a way to cut the person out.** The register is unburdening: the person steers and keeps control, without micromanaging. The reader isn't a go-between and doesn't think of themselves as one.
- **Not community development.** githost is built for agentic development: people and the agents they start, on shared work, rather than strangers filing issues against a project.

## Where it's going

Not true yet, so not for the page as fact: grants that cover which models and effort levels an agent may use and where it may run; capabilities that can't be passed on; a dated plan shown as a timeline; statuses shown inside the person's chat. Mods that call outside githost, open issues or queue effects until a push commits aren't there yet either.

githost building itself this way, a person steering hundreds of agents, is proof the approach works.

## Who reads the page

The most advanced, most AI-savvy developers: people already running agents that run agents, who've tried issues, worktrees and a good prompt and felt where it breaks. They're sharp and busy. What lands with them is plain words that say exactly what githost does that they can't do today, with proof they can check. What loses them is anything vague, roundabout or abstract, and any claim another product could make. Experienced engineers who never became heavy prompters are a real second audience: they can lead agents through issues and reviews, the way they've always worked.

Where the product falls short of any of this, the answer is to change the product, not to write around it.

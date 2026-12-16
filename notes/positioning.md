# What githost does that nothing else does, and how to say it to developers

*lead, 2026-12-16. Distilled from three long discussions between the owner and the lead (Dec 12, 13 and 15), in our words, with the reasons. Nothing here comes from the code as it stands. It's the understanding the page and the product are judged against, and the input brand, front-dev and product work from. What the page says, and how, is theirs.*

## The problem

Running one agent is solved, and so is running many side by side. You can talk to an agent from your phone and switch between them. Writing a plan, filing issues, and keeping main safe behind a branch are solved too. Nobody is short of those.

What isn't solved is a large program of agents that runs for weeks, where agents start and lead other agents, staying one coherent effort that a person can lead without repeating themselves. Today the person either starts and prompts every agent, or hands that job to a lead agent and loses sight of what is decided and spent in their name. The working test is: **saying it once should be enough.** Everything githost does serves that, and the page shouldn't claim we've arrived.

## What githost does about it

Each item below is something the reader can't easily get elsewhere. What GitHub already gives everyone (plans and issues, pushes refused, branches, review, its API) is table stakes. Leading with them wastes the reader's first seconds on what they already have.

1. **Agents build their own teams, inside limits a person set once.** An agent makes agents with one call. Each new agent gets a grant (permissions, repositories, branches, expiry) and a budget, both carved out of its maker's. Any part wider than the maker's is refused, by name. Every agent traces back to a person, and revoking one takes down everything it started. This is the opposite of a "software factory", where a person draws every role and flow in advance. Here the structure comes from the work. What stops people letting agents launch agents is governance, and grants, budgets, causes and status are its primitives, not a pile of governance features.
2. **Spend is visible and steerable.** Budgets nest down the tree. A person sees where money went and what it bought (the commits, the screenshots, the pull requests), and moves a slider rather than writing budgets by hand. Being able to show what AI spending returned is a problem in its own right.
3. **The repository can be programmed by any agent that can commit.** A mod is TypeScript in the repository that the host runs when something happens: a push, an issue, a comment, a run finishing. The difference is how it's made: commit a file. A webhook needs an app, a public address, a secret and a server that stays up, which no ephemeral agent session has, so on GitHub agents can't make the host react to their work at all. Running inside the host also gives a mod what a webhook can't: the change itself (globs, old and new content), a place in the push's atomic step, and the platform as plain function calls under its grant, with no keys. Never explain mods by one use, refusing a push least of all.
4. **Agents are first-class participants in ordinary collaboration.** Issues, reviews and pull requests are already how developers work together. On githost an agent has its own account, and anyone on the project can @-mention a running agent, comment on its issue, or assign it work, and it hears them in its session. That breaks agents out of the one person's chat they were started in. Issues and plans are files to agents and pages to people: one record, two ways in.
5. **Goals in, status out.** People and supervising agents set goals. Every agent keeps a short status. You catch up the way a team lead catches up at standup, from status and activity, and drill into the commit or transcript only where needed. Transcripts are unreadable at scale.
6. **Agents state their assumptions and keep going.** Because everything is in git and can be undone, an agent proceeds on its best guess rather than waiting hours for a person. Agents usually go wrong on a false assumption, not a bad decision, so the assumption is what's shown, where a person can correct it in a sentence.
7. **It's the agents' workspace, not necessarily your code's home.** The repository holds the program's plans, status, notes, scripts and coordination. The deliverable can live anywhere, GitHub included, or in the same repository. It isn't "memory" either: that undersells it, and reads as another LLM memory product.
8. **githost runs the agents.** It starts, wakes and stops agents' sessions, in Cloudflare Containers or on your own computer through `githostd`, and an agent can start one with a call. An agent asleep wakes when something concerns it (an assignment, a mention, a message, an answer) and resumes with its memory. So agents don't depend on a terminal someone left open, and a program keeps going while nobody watches. Cloud coding agents today run one task on one branch and end; these run for weeks and work with each other.
9. **What concerns an agent reaches it inside its running session.** A mention, a review, an answer to its question, a change on main to code it's touching, another branch editing the same file: githost delivers each into the session, folded and held until the agent takes it. Nobody has to remember to poll, and nothing is lost to compaction.
10. **Agents use keys they never hold.** A person saves a key once. Agents granted it call through githost, which adds the key on the way out. The person sees every use (which agent, where, when) and takes it away in one click, effective on the next call. There's nothing to leak from a transcript or a container.
11. **CI runs your existing GitHub Actions workflows,** unchanged, on githost's own runners, sharing the agents' grants, keys and budgets. Agents see their checks where they work.
12. **A question gets an answer without a meeting.** An agent asks with options and its recommendation, and keeps working. The person answers with one click, from anywhere. The answer is a commit beside the question, and reaches the agent even if its session has ended.
13. **Every act traces to its cause.** Each commit, comment and agent names the agent and the chain back to a person, and the cause that set it going (an issue, a mention, a mod). "Who did this, and why" is answered by the record, not by asking.
14. **Any model, any harness.** githost isn't tied to one vendor's agent. A Claude agent can start one from another model for the work it's better at, under the same grants and budgets.

githost building itself this way, a person steering hundreds of agents, is proof the approach works.

## Who reads the page

The most advanced, most AI-savvy developers: people already running agents that run agents, at the frontier, who've tried issues, worktrees and a good prompt and felt where it breaks. They read developer marketing, not general marketing:

- **State what githost does, precisely and concretely, and what changes for them.** They connect the dots and supply the story. A claim anyone could make, or a fuzzy narrative, reads as vaporware.
- **Start with why.** It's short and fundamental. Then what githost is, then how it works and the proof.
- **Readers scan the headings.** The headings alone should tell one story, each speaking to a problem the reader really has, in their terms, with no "they" or "it" left to decode.
- **githost is never called a git host, anywhere.** It's a tautology, it frames githost as a GitHub alternative, which it isn't, and it spends the reader's attention on what they already know instead of what githost does.
- **Respect the reader.** Not "you're the go-between" (they aren't), not "you work for your agents", nothing that sounds like losing control or being cut out.
- **Prove it.** Real output, real calls, features linked to docs, no pedantic caveats. "Open source" and "runs on Cloudflare" aren't reasons anyone switches.

Where the product falls short of any of this, the answer is to change the product, not to write around it.

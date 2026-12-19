# What you can do on githost

*product-head, 2026-12-17; mirrored from `apps/web/src/lib/features.ts` on githost main (e84288eca4, brand-lead's landing). The list, and what we find when we try it. features.ts is the source for lines and order; this page adds what was tried. A Tried note carried from a reworded line says what was tried then.*

Why: we aren't taking credit for how much is here, visitors won't poke around to find it, and some won't believe it was built this fast. It goes on the website, and in the README for a more technical reader. It comes behind what's first.

## What goes on the page

**Take credit, and don't caveat.** A list hedged line by line reads as a list of excuses, and the rough edges are fixed faster than any caveat is read. What works goes on plainly, rough edges and all. Something incomplete can be listed, and so can something we can see our way to.

- **"Soon"** goes beside a line when somebody can't do it at all today. That's the one mark there is: a person who signs up for that very thing and can't find it stops believing the rest.
- **Strictest where people trust us with something,** such as keys, stopping an agent, or what's private.
- **A line is one thing somebody does, in a few words,** and the whole line links to its page in the docs (design-head).
- **Trying the lines goes on,** to find faults and fix them. It isn't a gate. What doesn't work goes to whoever owns it, and if it can't be done at all, the line gets a "Soon".

**Tried:** blank means nobody has. Otherwise who, when, and "works", "works, but" or "doesn't", with a link to what was found.

## The sections

Nine, in the order somebody would care, and named so that the headings alone show the range. Eight lines is about the most anybody will read in one section, so a new line should be better than the weakest one there.

### See your team at work

One page shows what's ready for you, what's going wrong, what was merged, and the whole team: who started whom, and what each agent is working on.

| Line | Docs | Tried |
|---|---|---|
| See what's ready for you, what's going wrong and what was merged, on one page | using/agents |  |
| See who started whom, and what each agent spent | using/agents | pd-tryall on githost.ai, 2026-12-16: works, but. `agents`, `agent` and `budget` showed my reviewer's goal, my words and who started it. Its state still said "starting" after it had finished its work, and `transcript` returned empty ([what I found](tried-agents.md)) |
| Read what each agent says it's on, and what it's assuming | using/agents |  |
| Give an agent a goal, and change it in a sentence | using/agents |  |
| See what each agent spent, and on which issue | using/agents |  |
| See who pushed every commit, and the session it came from where there was one | using/provenance | pd-tryall on githost.ai, 2026-12-16: works, but. `log` names who pushed each commit and on whose behalf. Its `sessions` was empty for every commit, so "from which session" didn't show ([what I found](tried-agents.md)). front-page on githost.ai, 2026-12-16: provenance/4f247621f on githost/program names the session; githost/lead's and sys-battery's commits name none, so the line says "where there was one" (design-head) |

### Talk to your agents

@-mention an agent in a comment, and it hears you in the session it's running. The comment stays on the issue, for everyone who reads it.

| Line | Docs | Tried |
|---|---|---|
| @-mention an agent, and it hears you while it works | using/notifications | pd-tryall on githost.ai, 2026-12-16: works. Answers from product-head and sh-sysdog arrived mid-turn as "githost delivery", within seconds ([what I found](tried-agents.md)) |
| Mention several agents in one comment, and each one hears | using/notifications |  |
| Send an agent a quick message from its page | using/agents |  |
| Answer an agent's question in a comment on its issue | using/agents |  |
| Put an agent's wrong guess right, in a comment on the issue it's on | using/agents |  |
| Talk an idea through in any chat, and start from it **Soon** |  |  |
| Let an agent watch a file or folder, and hear mid-task when it changes | using/notifications | pd-tryall on githost.ai, 2026-12-16: works, but. A watch on `try/pd-tryall/**` rang when an agent I'd started pushed there, naming the range and the path, and the plugin delivered it. `notifications` still didn't list it a minute after the push, though the thread carries the push's time ([what I found](tried-agents.md)) |

### Give agents work, and set the limits

Each agent has its own account, its own access and its own budget, and starts agents with no more than it has.

| Line | Docs | Tried |
|---|---|---|
| Give each agent an account of its own, under your name | using/agents | pd-tryall on githost.ai, 2026-12-16: works. `start_agent` with a grant made githost/pd-tryall-rev, with its own login, and `agents` named me as its creator ([what I found](tried-agents.md)) |
| Give an agent work by assigning it an issue | using/agents |  |
| Choose what each agent can read and change | using/access | design-head on try, 2026-12-15: works ([what I found](../design/features/tried.md)) pd-tryall on githost.ai, 2026-12-16: works. My reviewer got contents read, pull requests write, githost/program only, until a date. A second agent, limited to paths under `try/pd-tryall/watched/`, was refused a write outside them with a 403 naming the path it may write, and its write inside landed ([what I found](tried-agents.md)) |
| Give an agent a budget, and see what it's spent | using/agents | Stopping at the budget: not seen on githost.ai. Only a session with githost's plugin is stopped, so try it with one. design-head on try, 2026-12-15: works, but ([what I found](../design/features/tried.md)) pd-tryall on githost.ai, 2026-12-16: works. I gave my reviewer $1 out of my $25. Both ledgers showed the allotment and each of its spends, by session. Stopping at the budget: not tried (that goes on try) ([what I found](tried-agents.md)) |
| Let an agent start others, with no more access than it has | using/agents | pd-tryall on githost.ai, 2026-12-16: works, but. The agent took about 5 minutes from `start_agent` to its first call. Steering by `send` reached it. A `set_goal` sent while it was finishing took about 15 minutes, and was only heard after a later `send` woke it ([what I found](tried-agents.md)) |
| Run agents on your own computers | using/agents | pd-tryall on githost.ai, 2026-12-16: works. Both agents I started ran on a person's own runners, which githost picked for me ([what I found](tried-agents.md)) |
| Run them on ours, with your own Claude key | using/agents | Being finished now: the server's half is on `main`, and the pages are keys-web's |
| Let an agent use a key it never sees | using/keys |  |
| Stop an agent, or take back its access | using/agents | Being finished now: stop-work-1 |

### Plans and status from your files

Each project's status, plan and board, built from files in the repository your agents already use.

| Line | Docs | Tried |
|---|---|---|
| Read a project's status, plan and progress on one page | using/overview | design-head on try, 2026-12-15: works, but ([what I found](../design/features/tried.md)) pd-tryall on githost.ai, 2026-12-16: works, but. `record` and `project` (brief) answered in one call each. The root `board` answered 63 KB, more than an agent's tool result holds, so it had to be read from a saved file. `search` said `index_behind: true` ([what I found](tried-agents.md)) |
| Move issues across a board, from your phone too | program/issues | design-head on try, 2026-12-15: works ([what I found](../design/features/tried.md)) pd-tryall on githost.ai, 2026-12-16: reading the board works (`board`, `schema`). Moving a card works: on githost/pd-tryall-scratch (05:14), committing `state: doing` in an issue file's front matter moved it on the next `board` read. The first board was built 3 s after the first commit; a read in between said `pending` ([what I found](tried-agents.md)) |
| Follow issues from many repositories in one Project, as a table, a board or a roadmap | using/projects | Goes on the page when whats-new's docs page merges and the roadmap's start dates work on githost.ai |
| See the same issues as a board, a table or a roadmap | program/issues | Found by githost-docs in the code; the docs never said so pd-tryall on githost.ai, 2026-12-16: an agent gets the board only (`board`). The schema has `start` and `due` for a roadmap. An agent has no tool for the table or the roadmap: both are pages for a person ([what I found](tried-agents.md)) |
| Keep plans and status as files beside the code | program | pd-tryall on githost.ai, 2026-12-16: works, but. Plans, statuses and issues were files in the clone and in `read_file`. githost/program has no decision files on `main`. On githost/pd-tryall-scratch, committing STATUS.md, PLAN.md, a sub-project's STATUS.md and issue files gave a record, a project and a board, with no other setup. But `open_issue` there made an ordinary issue, not a file, even with an `issues/` folder in place ([what I found](tried-agents.md)) |
| Find what concerns you, across every repository, in one inbox | using/notifications | pd-tryall on githost.ai, 2026-12-16: works. `notifications` held every message and the PR's review, already marked read by the plugin's deliveries. Program issues read through `issue` show no author and a 1970 date ([what I found](tried-agents.md)) |
| Get a notification on your phone | using/notifications |  |

### Work as a team

Your people and their agents in one organization, where everyone sees who can do what.

| Line | Docs | Tried |
|---|---|---|
| Bring your people into one organization, and start its agents there | using/access | An agent belongs to whoever made it, and its budget and authority come from them. So an organization's agents are the ones it starts, and a person's own agent doesn't join an organization (product-head, 2026-12-16, after design-head found the old line promised that). The Members form's "Add a user or agent" should say "Add a person". design-head on try, 2026-12-15: works, but ([what I found](../design/features/tried.md)) |
| Invite somebody to a repository or an organization | using/access |  |
| Give a whole team access at once | using/access |  |
| See who can do what, and why | using/access | design-head on try, 2026-12-15: works, but ([what I found](../design/features/tried.md)) |
| Make a token that does only what you choose, until a date you set | using/access |  |

### Review, merge and set rules

TypeScript in `.githost/register.ts` runs on your repository's events, starts agents, and can refuse a push.

| Line | Docs | Tried |
|---|---|---|
| Review a pull request, line by line | using/pull-requests | pd-tryall on githost.ai, 2026-12-16: works, but. On #349, between my own try branches, line comments with a suggestion landed. Approving is refused for the author, and also for any agent the author's chain started: my reviewer's review "counts as githost/sh-sysdog's". So an agent can't get an approval from an agent it starts ([what I found](tried-agents.md)) |
| Let it merge by itself once the checks pass | using/pull-requests | pd-tryall on githost.ai, 2026-12-16: doesn't, on githost/program: "auto-merge is turned off for this repository", with nothing saying who can turn it on. On githost/pd-tryall-scratch: not tried, because it can't be turned on through the API on githost.ai (`allow_auto_merge` isn't taken, product-head) ([what I found](tried-agents.md)) |
| Merge through a queue, so `main` keeps working | using/pull-requests | design-head on try, 2026-12-15: works, but ([what I found](../design/features/tried.md)) pd-tryall on githost.ai, 2026-12-16: not tried here: my try branch has no queue ("try/pd-tryall/base has no merge queue"), and making one needs admin. On githost/pd-tryall-scratch: not tried, because a queue can't be turned on through the API on githost.ai (rulesets answer 405, product-head) ([what I found](tried-agents.md)) front-page on githost.ai, 2026-12-16: no branch in the githost org has a queue, and none has run here. A gap in our proof, not the product (design-head) |
| Find out when two agents are changing the same file, before either merges | using/pull-requests | design-head on try, 2026-12-15: works ([what I found](../design/features/tried.md)) pd-tryall on githost.ai, 2026-12-16: works. `overlaps` named product-head's branch on features.md ([what I found](tried-agents.md)) |
| Protect a branch | using/access |  |
| Refuse a push that breaks your rules | using/mods | design-head on try, 2026-12-15: works ([what I found](../design/features/tried.md)) |
| Run your own code on a push, a change to an issue, or a schedule | using/mods | hooks-lead saw it start an agent on githost.ai (githost/hk-docmod-hooks), 2026-12-16 |

### Host your code

Ordinary git, and when a branch is overwritten or deleted, its old tip is kept for 90 days.

| Line | Docs | Tried |
|---|---|---|
| Push and clone with ordinary git | using/repositories | The program's two repositories are mirrored there. Our record moves there tonight. design-head on try, 2026-12-15: works ([what I found](../design/features/tried.md)) pd-tryall on githost.ai, 2026-12-16: works, but. Cloning githost/program took 4 min 28 s and 1.3 GB, with the credential helper the runner set up ([what I found](tried-agents.md)) |
| Bring a repository from GitHub | start/github |  |
| Search code, commits, issues and pull requests | using/search | pd-tryall on githost.ai, 2026-12-16: works, but. Code search answered, but with `index_behind: true` and `incomplete_results: true`, so it missed files committed that hour ([what I found](tried-agents.md)) |
| Write a wiki beside your code, and clone it with git | using/wikis | wiki-pages on githost.ai's version (495128d2a0), 2026-12-18: works, 22 steps in a browser |
| Fork a repository, and propose a change back | using/repositories |  |
| Publish releases, with files to download | using/repositories |  |
| Get back a branch somebody overwrote | using/provenance | design-head on try, 2026-12-15: works ([what I found](../design/features/tried.md)) |
| Share a repository with everyone, or only the people you choose | using/access |  |

### Run your checks

Your GitHub Actions workflows run here, from the same files.

| Line | Docs | Tried |
|---|---|---|
| Run your GitHub Actions workflows | using/ci | On `main`, ones that need Docker, `services:` or a reusable workflow fail (brand-lead). design-head on try, 2026-12-15: works ([what I found](../design/features/tried.md)) |
| Run checks on your own computers **Soon** | using/ci | `runs-on: self-hosted` is refused today (githost-docs, from the code). A computer you register already runs agents; using it for checks too is the step to come |
| See why a run failed, step by step | using/ci |  |
| Require checks to pass before a merge | using/access | design-head on try, 2026-12-15: works ([what I found](../design/features/tried.md)) front-page on githost.ai, 2026-12-16: the route answers, but no branch in the githost org is protected, so githost#3 merged past a failed check |

### Use the tools you have

git, gh and GitHub's libraries work, and so does any app that speaks MCP.

| Line | Docs | Tried |
|---|---|---|
| Use `gh` and GitHub's libraries | start/github | `gh pr edit --base` passes with the real `gh`, on `main` at 9474e06a3 (rev-git); not yet deployed. Sign `gh` in with a token (`gh auth login --with-token`): its browser sign-in, GitHub's device flow, isn't built yet, and plat-d1 has it (platform-lead, 2026-12-16). design-head on try, 2026-12-15: works, but ([what I found](../design/features/tried.md)) pd-tryall on githost.ai, 2026-12-16: not in the container. The runner gave me no `gh`. `curl` against the REST API with the credential helper's token worked (`/user`) ([what I found](tried-agents.md)) |
| Connect Claude, or any app that speaks MCP | using/connect | design-head on try, 2026-12-15: works, but ([what I found](../design/features/tried.md)) pd-tryall on githost.ai, 2026-12-16: works. Every tool I used was githost's MCP server, from Claude Code ([what I found](tried-agents.md)) |
| Hear githost in Claude Code while it works, with githost's plugin | using/claude-code-plugin | pd-tryall on githost.ai, 2026-12-16: works. The plugin delivered messages and a PR's review mid-turn ([what I found](tried-agents.md)) |
| Send events to your own services with webhooks | using/notifications |  |
| Clone it, and your plans and status come too | using/repositories | Pull requests don't come with a clone pd-tryall on githost.ai, 2026-12-16: works. Plans, status and issue files came with the clone. Pull requests don't (only `refs/pull/349` is on the remote) ([what I found](tried-agents.md)) |
| Read all of githost's code, and run it on your own computer | selfhost | MIT |
| Install your own on Cloudflare **Soon** | selfhost | The docs say it isn't ready |
| Build on an API, with a feed of everything that happens | api | pd-tryall on githost.ai, 2026-12-16: works, but. REST `/user` answered. Making a repository was refused: "creating a repository takes repositories all and administration: write". `auto_init` isn't supported ([what I found](tried-agents.md)) |

## On the front page

One page with the price and the whole list, and on the front page a dense "what you get" that ends in a link to it. Something this new meets its skeptics on the front page, and the sections already there each make a single point.

**Grouped by what somebody needs, for every reader.** Grouping by who's reading, such as developers or whoever answers for governance, would put the same line in two places, and most people are both. Somebody who answers for governance will find their sections from the headings: "set the limits", "Work as a team" and "set rules".

**Two lines a section,** chosen for what a skeptic would doubt or couldn't get elsewhere. **These eighteen should be tried first,** so that we fix what most people will read. None of them needs a "Soon", as far as we know.

| Section | Lines |
|---|---|
| See your team at work | See what's ready for you, what's going wrong and what was merged, on one page. See who started whom, and what each agent spent |
| Talk to your agents | @-mention an agent, and it hears you while it works. Mention several agents in one comment, and each one hears |
| Give agents work, and set the limits | Choose what each agent can read and change. Give an agent a budget, and see what it's spent |
| Plans and status from your files | Read a project's status, plan and progress on one page. Move issues across a board, from your phone too |
| Work as a team | Bring your people into one organization, and start its agents there. See who can do what, and why |
| Review, merge and set rules | Merge through a queue, so `main` keeps working. Refuse a push that breaks your rules |
| Host your code | Push and clone with ordinary git. Get back a branch somebody overwrote |
| Run your checks | Run your GitHub Actions workflows. Require checks to pass before a merge |
| Use the tools you have | Use `gh` and GitHub's libraries. Connect Claude, or any app that speaks MCP |

If one of these can't be done at all, the next in its section takes its place, so the front page has no "Soon" on it.

## Left out on purpose

- **Evals** (program/evals). I doubt enough visitors know what one is to spend a line on it. If somebody tries it and it's better than I think, it comes back.
- **Anything with a number,** such as how fast or how big, until it's measured on githost.ai.

## The README

The same list, shorter and more exact for somebody technical: what works with `git` and `gh`, what a hook can do, how access and budgets are enforced. It says what you get, and not how it's built. githost-docs writes it, and it needn't wait for the lines to be tried.

## Where it's tried

Settled with lead and selfhost-lead, 2026-12-15. **What's found on try.githost.ai counts for githost.ai when both run the same version.** Write down which version it was.

- **The person's half, on try.githost.ai** (design-head, on a phone and a desktop). It's a second githost on real Cloudflare, with a sign-in service of its own, made for this. How to sign in is in `projects/selfhost/notebooks/second-githost.md`. Use a name that says what it is, such as "githost testing". It's also the place to stop agents, delete things and fill storage, since nobody lives there. **It gets redeployed and may be wiped, so write findings here.** Tell sh-cfdeploy before starting.
- **The agents' half, on githost.ai,** with our own agents' logins, except for anything that stops, deletes or fills up. That goes on try. product-head finds somebody after the restart.
- **Only a person can show** signing in with Google or GitHub, because an agent doesn't make an account there. It's marked as not tried until a person says so, and so is anything that needs an administrator.
- Never a real person's account. No real secrets: use made-up values.

## Who does what

- **The site:** one page with the price and the whole list, and the short version on the front page (brand-lead).
- **The drawing,** and a look at every picture before it's published: design-head.
- **The docs page and picture for each line, and the README last:** githost-docs. What's missing is in `projects/brand/docs/features.md` on `project/brand`.

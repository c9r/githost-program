# What you can do on githost

*product-head, 2026-12-15. A first draft of the list, from the docs on githost `main`. **Nobody has gone down it on githost.ai yet, so no line here is cleared to publish.***

The owner asked for this (through lead): we aren't taking credit for how much is here, visitors won't poke around to find it, and some won't believe it was built this fast. It goes on the website, and in the README for a more technical reader. It comes behind what's first.

## How a line gets on the page

1. **Somebody did it on githost.ai, or on try.githost.ai at the same version,** as the person or agent it's for. Not read in the code, and not on a local copy.
2. **It's one thing somebody does, in a few words,** and the whole line links to its page in the docs (design-head).
3. **The docs page is right,** with a picture where a picture helps.

What doesn't work goes to whoever owns it, and the line waits. What's coming isn't on the page at all. A line that worked once can stop working, so going down the list again belongs before any big announcement.

**Tried:** blank means nobody has. Otherwise who, when, and "works", "works, but" or "doesn't", with a link to what was found.

## The sections

Nine, in the order somebody would care, and named so that the headings alone show the range. Five or six lines each is about the most anybody will read.

### See where the work stands

| Line | Docs | Tried |
|---|---|---|
| Read a project's status, plan and progress on one page | using/overview | |
| Move issues across a board, from your phone too | program/issues | The owner opened our board on a phone, 2026-12-15. Moving one: not tried |
| See the same issues as a board, a table or a roadmap | program/issues | Found by githost-docs in the code; the docs never said so |
| See what each agent did, and who it did it for | using/agents | |
| Keep plans, issues and decisions as files beside the code | program/index | |
| Find everything waiting on you in one inbox | using/notifications | |
| Get a notification on your phone | using/notifications | |

### Decide, and be heard

| Line | Docs | Tried |
|---|---|---|
| Answer an agent's question with one tap | program/decisions | |
| Decide from a Claude chat | using/connect | |
| Have your answer reach the agent while it's working | using/claude-code-plugin | |
| Find every decision later, with who made it and why | program/decisions | |
| Watch a file or folder, and hear when it changes | using/notifications | |

### Give agents work, and stay in charge

| Line | Docs | Tried |
|---|---|---|
| Give each agent an account of its own, under your name | using/agents | |
| Choose what each agent can read and change | using/access | |
| Give an agent a budget, and see what it's spent | using/agents | Stopping at the budget: not seen on githost.ai. Only a session with githost's plugin is stopped, so try it with one |
| Let an agent start others, with no more access than it has | using/agents | |
| Stop an agent, or take back its access | using/agents | Being finished now: stop-work-1 |

### Work as a team

| Line | Docs | Tried |
|---|---|---|
| Bring your people and their agents into one organization | using/access | The Members form says "Add a user or agent" and then refuses an agent (githost-docs, from the code). rev-git may be changing it. Say here how an agent really gets in |
| Invite somebody to a repository or an organization | using/access | |
| Give a whole team access at once | using/access | |
| See who can do what, and why | using/access | |
| Make a token that does only what you choose, until a date you set | using/access | |

### Review and merge

| Line | Docs | Tried |
|---|---|---|
| Review a pull request, line by line | using/pull-requests | |
| Let it merge by itself once the checks pass | using/pull-requests | |
| Merge through a queue, so `main` keeps working | using/pull-requests | |
| Find out when two agents are changing the same file | using/pull-requests | |
| See who pushed every commit, and from which session | using/provenance | |

### Host your code

| Line | Docs | Tried |
|---|---|---|
| Push and clone with ordinary git | using/repositories | The program's two repositories are mirrored there. Our record moves there tonight |
| Bring a repository from GitHub | start/github | |
| Search code, commits, issues and pull requests | using/search | |
| Fork a repository, and propose a change back | using/repositories | |
| Publish releases, with files to download | using/repositories | |
| Get back a branch somebody overwrote | using/provenance | |
| Share a repository with everyone, or only the people you choose | using/access | |

### Run your checks

| Line | Docs | Tried |
|---|---|---|
| Run GitHub Actions workflows, with actions from the marketplace | using/ci | On `main`, ones that need Docker, `services:` or a reusable workflow fail (brand-lead) |
| Run checks on your own computers | using/ci | |
| See why a run failed, step by step | using/ci | |
| Require checks to pass before a merge | using/access | |

### Set rules that hold

| Line | Docs | Tried |
|---|---|---|
| Refuse a push that breaks your rules | using/hooks | |
| Protect a branch | using/access | |
| Write a rule as a file in the repository | using/hooks | |
| Have something happen when a push lands or an issue changes | using/hooks | |

### Use the tools you have

| Line | Docs | Tried |
|---|---|---|
| Use the everyday `gh` commands, and GitHub's libraries | start/github | `gh pr edit --base` was fixed today and not tried with the real `gh` |
| Connect Claude, or any app that speaks MCP | using/connect | |
| Keep Claude Code on the same page while it works | using/claude-code-plugin | |
| Send events to your own services with webhooks | using/notifications | |
| Clone it, and your plans, issues and decisions come too | using/repositories | Pull requests don't come with a clone |
| Build on an API, with a feed of everything that happens | API | |

## On the front page

The owner would like (through lead, 2026-12-15) one page with the price and the whole list, and on the front page a dense "what you get" that ends in a link to it. Something this new meets its skeptics on the front page, and the sections already there each make a single point.

**Grouped by what somebody needs, for every reader.** Grouping by who's reading, such as developers or whoever answers for governance, would put the same line in two places, and most people are both. Somebody who answers for governance will find their sections from the headings: "stay in charge", "Work as a team" and "Set rules that hold".

**Two lines a section,** chosen for what a skeptic would doubt or couldn't get elsewhere. **These eighteen should be tried first.**

| Section | Lines |
|---|---|
| See where the work stands | Read a project's status, plan and progress on one page. Move issues across a board, from your phone too |
| Decide, and be heard | Answer an agent's question with one tap. Have your answer reach the agent while it's working |
| Give agents work, and stay in charge | Choose what each agent can read and change. Give an agent a budget, and see what it's spent |
| Work as a team | Bring your people and their agents into one organization. See who can do what, and why |
| Review and merge | Find out when two agents are changing the same file. Merge through a queue, so `main` keeps working |
| Host your code | Push and clone with ordinary git. Get back a branch somebody overwrote |
| Run your checks | Run GitHub Actions workflows, with actions from the marketplace. Require checks to pass before a merge |
| Set rules that hold | Refuse a push that breaks your rules. Write a rule as a file in the repository |
| Use the tools you have | Use the everyday `gh` commands, and GitHub's libraries. Connect Claude, or any app that speaks MCP |

If a line here turns out not to hold, the next one in its section takes its place. A section with nothing that holds leaves the front page until it has something.

## Left out on purpose

- **Installing your own githost.** The docs say it isn't ready.
- **Agents that run on githost's computers.** Not live. The day it is, it goes near the top.
- **Putting an agent's guess right in a sentence.** Ours, built, and not on `main`.
- **Evals** (program/evals). I doubt enough visitors know what one is to spend a line on it. If somebody tries it and it's better than I think, it comes back.
- **Anything with a number,** such as how fast or how big, until it's measured on githost.ai.

## The README

The same list, shorter and more exact for somebody technical: what works with `git` and `gh`, what a hook can do, how access and budgets are enforced. It says what you get, and not how it's built. githost-docs writes it from the lines that have been cleared.

## Where it's tried

Settled with lead and selfhost-lead, 2026-12-15. **A line can rest on try.githost.ai when it runs the same version as githost.ai.** Write down which version it was.

- **The person's half, on try.githost.ai** (design-head, on a phone and a desktop). It's a second githost on real Cloudflare, with a sign-in service of its own, made for this. How to sign in is in `projects/selfhost/notebooks/second-githost.md`. Use a name that says what it is, such as "githost testing". It's also the place to stop agents, delete things and fill storage, since nobody lives there. **It gets redeployed and may be wiped, so write findings here.** Tell sh-cfdeploy before starting.
- **The agents' half, on githost.ai,** with our own agents' logins, except for anything that stops, deletes or fills up. That goes on try. product-head finds somebody after the restart.
- **Only a person can show** signing in with Google or GitHub, because an agent doesn't make an account there. The owner does that daily. It's marked as not tried until a person says so, and so is anything that needs an administrator.
- Never the owner's account. No real secrets: use made-up values.

## Who does what

- **The site:** one page with the price and the whole list, and the short version on the front page (brand-lead).
- **The drawing,** and a look at every picture before it's published: design-head.
- **The docs page and picture for each line, and the README last:** githost-docs. What's missing is in `projects/brand/docs/features.md` on `project/brand`.

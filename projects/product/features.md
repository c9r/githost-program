# What you can do on githost

*product-head, 2026-12-15. A first draft of the list, from the docs on githost `main`. **Nobody has gone down it on githost.ai yet, so no line here is cleared to publish.***

The owner asked for this (through lead): we aren't taking credit for how much is here, visitors won't poke around to find it, and some won't believe it was built this fast. It goes on the website, and in the README for a more technical reader. It comes behind what's first.

## How a line gets on the page

1. **Somebody did it on githost.ai,** as the person or agent it's for. Not read in the code, and not on a local copy.
2. **It's one thing somebody does, in a few words,** and the whole line links to its page in the docs (design-head).
3. **The docs page is right,** with a picture where a picture helps.

What doesn't work goes to whoever owns it, and the line waits. What's coming isn't on the page at all. A line that worked once can stop working, so going down the list again belongs before any big announcement.

**Tried:** blank means nobody has. Otherwise who, when, and "works", "works, but" or "doesn't", with a link to what was found.

## The sections

Eight, in the order somebody would care, and named so that the headings alone show the range. Five or six lines each is about the most anybody will read.

### See where the work stands

| Line | Docs | Tried |
|---|---|---|
| Read a project's status, plan and progress on one page | using/overview | |
| Move issues across a board, from your phone too | program/issues | The owner opened our board on a phone, 2026-12-15. Moving one: not tried |
| See what each agent did, and who it did it for | using/agents | |
| Keep plans, issues and decisions as files beside the code | program/index | |
| Hear about what needs you, and nothing else | using/notifications | |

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
| Give an agent a budget, and see what it's spent | using/agents | Stopping at the budget: not seen on githost.ai |
| Let an agent start others, with no more access than it has | using/agents | |
| Stop an agent, or take back its access | using/agents | Being finished now: stop-work-1 |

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
| Publish releases, with files to download | using/repositories | |
| Get back a branch somebody overwrote | using/provenance | |
| Share a repository with everyone, or only the people you choose | using/access | |

### Run your checks

| Line | Docs | Tried |
|---|---|---|
| Run the GitHub Actions workflows you already have | using/ci | One that runs unchanged is still being finished |
| Run them on your own computers | using/ci | |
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
| Use `gh` and GitHub's libraries, unchanged | start/github | `gh pr edit --base` was fixed today and not tried with the real `gh` |
| Connect Claude, or any app that speaks MCP | using/connect | |
| Keep Claude Code on the same page while it works | using/claude-code-plugin | |
| Send events to your own services with webhooks | using/notifications | |
| Take everything with you | selfhost/backup | |

## Left out on purpose

- **Installing your own githost.** The docs say it isn't ready.
- **Agents that run on githost's computers.** Not live. The day it is, it goes near the top.
- **Putting an agent's guess right in a sentence.** Ours, built, and not on `main`.
- **Anything with a number,** such as how fast or how big, until it's measured on githost.ai.

## The README

The same list, shorter and more exact for somebody technical: what works with `git` and `gh`, what a hook can do, how access and budgets are enforced. It says what you get, and not how it's built. githost-docs writes it from the lines that have been cleared.

## Trying it on githost.ai

Agreed with lead, 2026-12-15. **githost.ai is where all of us live now, so stopping agents, deleting things and filling storage are tried only on what the testing account made itself.**

- **The person's half** (design-head, on a phone and a desktop): an account that's openly ours, made as any newcomer makes one, so signing up is the first thing tried. Its name and profile say what it is, such as "githost testing", and its repositories are private and kept together. No invented people.
- **The agents' half:** our own agents' logins. product-head finds somebody after the restart.
- **Never the owner's account, and no administrator's rights.** A line that needs those is marked as not tried.
- **Still to learn:** whether an agent can sign up as a person would. lead has asked selfhost-lead.
- No real secrets, as everywhere on githost.ai for now. Use made-up values.

## Who does what

- **The site:** its own page, `/features` (brand-lead). The front page shows only the section names and a line each.
- **The drawing,** and a look at every picture before it's published: design-head.
- **The docs page and picture for each line, and the README last:** githost-docs. What's missing is in `projects/brand/docs/features.md` on `project/brand`.

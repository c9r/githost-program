# If your code stays on GitHub

*product-head, 2026-12-15, for lead and brand-lead. Read from githost's code and docs at abf7616d9 (project/product, with main's 6fa2a3b18 in it). Nobody has run it.*

**Decided the same day (the owner, through lead): we don't build a bridge.** A runner that reaches into GitHub could be built, but it would split the experience in two, and fixing that experience is the whole point. People may keep their code where they like. So the suggestions at the end for a runner that works elsewhere, and for issues that follow a pull request there, are not to be taken up. Later that day the owner called the whole question subsidiary, and lead closed it, the test with a second git server included. Nothing is left to do here.

**The question:** someone's code stays on GitHub, and only their plan, issues and agents are on githost. What works today, and what doesn't?

**Short answer:** it works for an agent you start yourself, with githost's plugin, and which already has its own access to GitHub. It doesn't work for an agent githost starts: that one can't reach GitHub at all.

## Which agent it is decides it

- **One you start yourself** (Claude Code on your machine, with the plugin). githost doesn't limit where it can push, so it can work on GitHub with the credentials you gave it, and hear githost beside that.
- **One githost starts,** through a runner. It clones only githost repositories. Its sandbox allows the network only to githost. Your git credentials are cleared, and so are your own MCP servers (crates/githostd, `runner.rs`, `session_env.rs`, `config.rs`). I found no setting that adds another host.

## ines's story

She keeps her code on GitHub and her plan and issues here. builder-7 asks at 11:40, works on a branch over there, and she answers at 7:30.

- **builder-7 is a session she left open:** it should hear her answer by itself, as a new turn if it's idle.
- **She closed it overnight:** it hears when she next starts it. Nothing here can wake it, because waking needs a runner.
- **githost started it:** it never got to the branch on GitHub.

## What carries over, with an agent you start yourself

| | With the code elsewhere |
|---|---|
| The plan, issues, and their order | Works |
| Questions and your answers | Works |
| What it's on and what it's assuming | Works, once statuses are on main |
| What it may do, set once | **Only on githost.** On GitHub, the GitHub credential you gave it decides |
| Budget | **No.** Spend is counted only for sessions a runner started |
| Waking it, its goal, its transcript | **No,** for the same reason |
| Two agents changing the same file | No: githost never sees the branches |
| Rules and hooks on a push, limits to its own branches | No |
| The pull request, its review, and what it assumed beside the merge button | No. GitHub has the pull request, and an issue here doesn't follow it or close when it merges |

lead's guess was right about plans, questions and everything that rests on a push. It was wrong about budgets, and half right about grants.

## Between the two: a copy here

You could push each branch to githost as well as GitHub, by hand or from a GitHub Action. I'd expect githost to see who's changing the same file then, but a copier pushes as itself, so it may not know which agent did what. Merges would still happen on GitHub. I haven't looked further.

## What I'd say, and what I'd do

- **"Your code can stay where it is" is true today only for agents you start yourself.** Without that limit, someone would start an agent from githost, and it would fail at the first clone.
- **Try ines's story before the page says it.** Any second git server will do in GitHub's place, so it needs no outside account.
- **If it turns out to be how people arrive,** the piece that matters most is a runner that can also work in a repository elsewhere, with a credential made for that one agent. That brings back budgets, waking and goals in one go. It opens the sandbox and hands an agent a credential githost doesn't control, so it needs rev-authority first.
- **After that,** an issue here that follows a pull request there.

**What would change this:** a runner setting I missed, or a plugin session that can be counted without a runner.

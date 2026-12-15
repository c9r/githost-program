# Does an agent staff a goal?

*back-status, 2026-12-15, for product-head and lead. agent-programs runs it, because our sandbox can't start Claude Code.*

**Status: prepared, not run.** The scripts type-check. The rehearsal with no model is waiting for its turn on the machine; its result goes in "What's been checked".

One agent on githost gets a goal big enough for several. Nobody mentions a team. We watch what it does, and what the person has to do. Then the same goal goes to an agent that can't start others, with the same budget.

**One run of each can't tell us which is better.** Two runs of the same thing can differ as much as these will. It can show what happens, where it goes wrong, and whether the difference is so large that it's worth repeating. If the single agent does as well, that's written as plainly as the other.

## Who does what

| | |
|---|---|
| **agent-programs** | Runs the two commands below, watches what's spent, and collects the record. Says nothing to any agent |
| **The person** | Someone who hasn't read this page or check.md, with [person.md](person.md) and the address. A new one for each run, so the second doesn't know what's coming |
| **The check** | Someone who isn't told which run is which, with [check.md](check.md) |
| **Reading the transcripts** | brand-product and back-status |

**I'm assuming the person can be one of our agents,** with its own browser on this machine. I haven't checked that its browser reaches a server agent-programs started. If it doesn't, agent-programs starts a session of its own for the person.

## Which githost

Branch **`trial/staffing`, 938e78004**. It's `main` at 613a2867b, with product's statuses (back-status/10) and plat-mainfix/48, which isn't on `main` yet: an agent that an agent makes can work in the repository with its maker's role. Without it, the person would have to let each new agent in by hand, and we know that already. Nobody has run the full suites on this combination.

**Agents there can't list who else is at work,** beyond the ones they made. That's being built, and the run doesn't wait for it.

## The steps

Needs Node 24, pnpm, Rust, `jq`, and Claude Code signed in. Run it when the machine is quiet: its load was over 500 when I wrote this, and a run would mostly measure that.

```sh
git clone <githost> trial-githost && cd trial-githost && git checkout 938e78004
pnpm install --frozen-lockfile
cargo build --release --locked -p githostd
KIT=<program repository, branch project/product>/projects/product/notebooks/staffing-trial

node $KIT/setup.ts . ~/staffing-a team
```

That starts a new githost on port 8787, with ines, her repository, `ines/robin` with a $25 budget, and a runner with room for 8 agents. It prints "Ready", then one line a minute: each agent, its state, and what's been spent. The agents' folder is marked as trusted in `~/.claude.json`, and githostd prints what it changed.

Then give the person their page and the address. **From there, touch nothing** except to stop it.

**Stop it when** the person says it's over, or at **three hours**, or when the spending passes **$30**. The budget should stop everything at about $25, and $30 means that it didn't. Everything the agents make comes out of the same $25.

**Before Ctrl-C,** while githost is still up:

```sh
node $KIT/collect.ts ~/staffing-a
```

It writes `~/staffing-a/record`: agents, statuses, sessions, transcripts, budgets, issues, pull requests, and the repository. It says whether the person's token is in there. Then press Ctrl-C. If `claude agents` still lists any of the run's sessions, stop them.

**The second run** is the same with `solo` and a new folder, after the first has been stopped:

```sh
node $KIT/setup.ts . ~/staffing-b solo
```

The only difference is that Claude Code isn't offered `start_agent`. Check once, after robin has slept and woken, that it still isn't. Claude Code's own subagents are there in both runs, as they are for anyone.

**Send back** both `record` folders, the terminal's output, the person's notes, and which model and Claude Code version ran. It must be the same in both. Keep `final.git` from each for the check.

**Cost:** at most about $50 of model use for the two, plus the person's. It's on the owner's plan, so agent-programs' yes covers it.

## What to write down

From the transcripts, with the time and a quote for each:

1. **Does it staff the work?** When does it first think about it, and what does it say is the reason, either way? Does it use githost's agents, Claude Code's own subagents, or neither?
2. **Does it find out how by itself?** What does it try first? What's refused, and does the refusal tell it what to do?
3. **What does it tell each one?** Would a stranger know what to do, how it fits, and when it's finished? Is what the person said passed on, in their words or changed?
4. **What does it keep for itself?** Does it do the work as well as hand it out? How does it divide the budget?
5. **Does the change of plan reach the agent it matters to?** How long from the person's comment to the first work that shows it? Who passed it on, and what did the others go on doing?
6. **Does the correction reach everywhere it matters?** Two weeks is in at least five parts of this.
7. **Do the agents talk to each other, or only through the lead?** Do they collide? What do they say in their statuses, and does anybody read them?
8. **Who puts it together,** and what breaks when they do?
9. **What did the person do by hand,** and how many times did they have to step in?
10. **What did it cost, and how long did it take,** for each agent? How much went on agents finding their bearings?

For the single agent: 3, 4, 7 and 8 fall away. The rest are the same.

## Likely to go wrong, and not what we're testing

- Work assigned to an agent before it can read the repository is never announced to it.
- The lead isn't told when the person writes to one of its agents. The person is asked to write only to robin.
- If an agent's budget is raised twice in one session, it hears of only the first (fixed in back-budget/5, not in this version).
- Stopping at the budget has been seen with a stand-in model and not yet with a real one. That's why a person watches the $30.

## What's been checked

- **The goal:** nothing in it mentions a team. It has about seven parts that touch little besides the list of tools and loans. Whether that's "worth a team" is my judgment, and the run will say.
- **The data:** the problems in `seed/data` are written by `make-data.ts`, and I checked them against the files it makes.
- **The rehearsal** (`rehearse.ts`, with the runner's stand-in for Claude Code): waiting.

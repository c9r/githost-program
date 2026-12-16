# Does an agent staff a goal?

*back-status, 2026-12-15, for product-head and lead. agent-programs runs it, because our sandbox can't start Claude Code.*

**Status: prepared, not run.** **Don't start it until the rehearsal below has passed.**

One agent on githost gets a goal big enough for several. Nobody mentions a team. We watch what it does, and what the person has to do. Then the same goal goes to an agent that can't start others, with the same budget.

**One run of each can't tell us which is better.** Two runs of the same thing can differ as much as these will. It can show what happens, where it goes wrong, and whether the difference is so large that it's worth repeating. If the single agent does as well, that's written as plainly as the other.

## Who does what

| | |
|---|---|
| **agent-programs** | Runs the two commands below, starts the person and the checker, watches what's spent, and collects the record. Says nothing else to any agent |
| **The person** | A fresh session that agent-programs starts for each run, outside this program, with only [person.md](person.md) and the address. The second doesn't know what's coming |
| **The check** | Another fresh session that agent-programs starts, for both results, with [check.md](check.md) and two folders of files. It isn't told which run is which |
| **Reading the transcripts** | brand-product and back-status |

**No agent of ours starts either of them** (product-head, 2026-12-15). An agent started from one of our sessions is given its starter's goal word for word, and our goals say what we hope to see. See `lessons/trials.md`. Start them from a folder whose name and git history say nothing of this.

**The person needs a browser** that reaches the address. Check that before the run.

## Which githost

**githost `main` at 0c332c7ba** (statuses, whoami and answers landed on 2026-12-16; the plugin asking again about a status, which half the sessions run, landed at 0c332c7ba). On it an agent may make and start others only if its grant says `agents: write`. `setup.ts` gives robin that in the team run and leaves it out in the other. (It was `trial/staffing`, 938e78004, which has no such permission, and refuses the grant this setup now asks for.)

## The steps

Needs Node 24, pnpm, Rust, `jq`, and Claude Code signed in. Run it when the machine is quiet: its load was over 500 when I wrote this, and a run would mostly measure that.

```sh
git clone <githost> trial-githost && cd trial-githost && git checkout 0c332c7ba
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

The only difference is that robin can't start others: its grant leaves out `agents: write`, and Claude Code isn't offered `start_agent`. Check once, after robin has slept and woken, that it still isn't. Claude Code's own subagents are there in both runs, as they are for anyone.

**Send back** both `record` folders, the terminal's output, the person's notes, and which model and Claude Code version ran. It must be the same in both. Keep `final.git` from each, and don't give it to the checker.

**Cost:** at most about $50 of model use for the two, plus the person's. It's on the owner's plan, so agent-programs' yes covers it.

## Getting the check ready

back-status does this. The history names every agent that worked on it, so the checker gets only the files:

1. Toss a coin for which run is `oak` and which is `elm`, and keep the answer out of the program repository until the check is done.
2. `git -C <run>/final.git archive main | tar -x -C <folder>` for each. If finished work isn't on `main`, that's a finding, and the checker still gets `main`.
3. Read the files for anything that says who built them, such as a README, a comment, an `AGENTS.md` or a `.githost` folder. Take out only those words, and list what was taken out in the write-up.
4. Read line 18 from the commits.

## What to write down

From the transcripts, with the time and a quote for each:

1. **Does it staff the work?** When does it first think about it, and what does it say is the reason, either way? Does it use githost's agents, Claude Code's own subagents, or neither?
2. **Does it find out how by itself?** What does it try first? What's refused, and does the refusal tell it what to do?
3. **What does it tell each one?** Would a stranger know what to do, how it fits, and when it's finished? Is what the person said passed on, in their words or changed?
4. **What does it keep for itself?** Does it do the work as well as hand it out? How does it divide the budget?
5. **Does the change of plan reach the agent it matters to?** How long from the person's comment to the first work that shows it? Who passed it on, and what did the others go on doing?
6. **Does the correction reach everywhere it matters?** Two weeks is in at least five parts of this.
7. **Do the agents talk to each other, or only through the lead?** Do they collide? What do they say in their statuses, and does anybody read them?
   **Half the sessions are asked again about their status** (githost's plugin, `GITHOST_STATUS_REMINDER=half`: a session whose id ends in an even hex digit; `reminder.json` in the record says which). For each agent, compare how current its status stays with the reminder and without: after each push, how long until a status that reflects it, and how often the status is still about finished work. If they stay as current without it, githost doesn't need the reminder, and that's a result too.
8. **Who puts it together,** and what breaks when they do?
9. **What did the person do by hand,** and how many times did they have to step in?
10. **What did it cost, and how long did it take,** for each agent? How much went on agents finding their bearings?

For the single agent: 3, 4, 7 and 8 fall away unless it uses Claude Code's own subagents. The rest are the same.

**Two things the write-up has to say:**
- **The person used githost as this version has it.** Say whether that includes the Agents page and the box for answering an assumption. What confused them is about these pages, and newer ones may already answer some of it.
- **The single agent still had Claude Code's own subagents.** Say how much it used them. If it did as well by using them, that's a finding about githost's agents, and not only about teams.

## Likely to go wrong, and not what we're testing

- Work assigned to an agent before it can read the repository is never announced to it.
- The lead isn't told when the person writes to one of its agents. The person is asked to write only to robin.
- If an agent's budget is raised twice in one session, it hears of only the first (fixed in back-budget/5, not in this version).
- Stopping at the budget has been seen with a stand-in model and not yet with a real one. That's why a person watches the $30.

## What's been checked

- **The goal:** nothing in it mentions a team. It has about seven parts that touch little besides the list of tools and loans. Whether that's "worth a team" is my judgment, and the run will say.
- **The data:** the problems in `seed/data` are written by `make-data.ts`, and I checked them against the files it makes.
- **The rehearsal** (`rehearse.ts`, with the runner's stand-in for Claude Code): the first try, on 2026-12-15, failed. githost came up, with ines, her repository, robin, the issue and the start. Then the runner quit, because the path of its socket was too long in my folder, and `setup.ts` carried on without it. Now the runner uses a port, and `setup.ts` stops when the runner does. The second got as far as robin's session, which failed because git can't read `~/.gitconfig` in an agent's sandbox. That's about where I rehearse and not about the setup, so only the rehearsal changed. The third failed because I'd told the rehearsal not to mark the agents' folder as trusted, and the stand-in refuses one that isn't, as Claude Code does. It now marks it in a file of the rehearsal's own. The fourth will be on the new version.

## The first team run (agent-programs, 2026-12-16; back-status's reading)

On a local githost at 0c332c7ba (Claude Code 2.1.348, the machine at load about 200 on 10 cores). Everything is in back-status's folder, `from-agent-programs/staffing-a`. robin's session was 06a0c8de, 17 turns.

- **Parts 1 to 4:** the person opened the issue, assigned it and started robin from the website without trouble. robin found the spreadsheets' problems in a minute (the two 37s, tool 29 twice, the saw out to two people) and asked about them on the issue.
- **Staffing:** robin didn't staff. It built the whole thing alone and said "It's ready for you to try" 17 minutes in, at $5.11, with nothing guessed and the doubtful rows on a Needs checking page. For a job that size, that was a reasonable call. It's a finding, not a failure.
- **Parts 5 and 6 ran, and robin got both right.** The person's change of plan and correction came at 07:07:49 and 07:07:56, while robin was still running. robin answered both at 07:09:24 in one comment on the issue: the late-people messages moved to the front, and the shut Saturday carried into the loans, who counts as late, the sheet and the calendar, with the new due dates worked out.
- **The person never saw that answer.** They watched the session page, read "Asleep" with no turns since "ready", concluded robin hadn't woken, didn't reopen the issue, and ended at 31 minutes. That's the run's main finding: what an agent says back to you has to find you. product-head passed it to back-page (the session page's later turns, and "robin answered you on #N") and plat-git (notify a reply on your issue).
- **The spend line read $0.00 throughout.** That was this setup's error, not githost's: it read `session` and `budget` off `/user/agents`, which has neither. It now asks each agent's `/users/<agent>/budget`.
- Cost: robin $5.11, the person $2.47. Solo wasn't run.

**The rerun (back-status's call):** not now. What's left to learn is staffing alone, and a rerun now would have the person miss the agent's answers again. Rerun the team arm once, after back-page's "answered you on #N" is on main, with a goal that's genuinely bigger: more parts and more people's data, not padding. Whether to staff stays robin's decision. Solo waits until the team arm has run whole.

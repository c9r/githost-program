# Listening, round 2: people who run fleets

*brand-research, 2026-12-12. For the round-2 reader in [PROCESS-2.md](PROCESS-2.md): people who oversee many agents over weeks to years, often not only on code. The question is what they say breaks. Part A is the evidence, quotes only. Part B is my reading, kept separate. Part C is a short landscape note on "fleet" and "source of truth". Part D lists what's missing.*

## How this was gathered, and how far to trust it

- **Who's speaking.** There are three groups:
  - **Builders who ran fleets and wrote up what broke:** Cursor (hundreds of agents on one project), Anthropic (agents across many context windows), Steve Yegge (Gas Town and Beads), Armin Ronacher (a 35-hour unattended run), StrongDM, and Patrick Debois.
  - **Practitioners** running 3–15 agents for days to months, on HN and dev.to.
  - **A few operators of non-code agents** (inbox, scheduling, reporting, research).
- **Many speakers sell tools.** Several dev.to authors sell coordination tools, and they're marked *(vendor)*. Their descriptions of what broke are first-hand. Their fixes are pitches.
- **Fidelity.** As in round 1, pages were read through a fetch tool that returns short verbatim passages, about 125 characters at most, and `[...]` marks a cut. About 90 quotes from about 45 sources are below. Check against the link before public use. Reddit and X were unreachable, as before.
- **Dates.** Mostly 2026. Some dev.to posts show no year. Their authors joined in 2026, so they're dated "2026?" below.

---

# Part A: the evidence

## A1. Drift: coherence lost over time

> "Too little structure and agents conflict, duplicate work, and drift."
— Wilson Lin, Cursor, "Scaling long-running autonomous coding", 2026-01-14. https://cursor.com/blog/scaling-agents

> "We still need periodic fresh starts to combat drift and tunnel vision."
— Wilson Lin, Cursor, same post.

> "This led to work churning for long periods of time without progress."
— Wilson Lin, Cursor, same post.

> "models tend to lose coherence on lengthy tasks as the context window fills"
— Prithvi Rajasekaran, Anthropic, 2026-03-24. https://www.anthropic.com/engineering/harness-design-long-running-apps

> "the gradual, invisible divergence that happens when parallel autonomous agents work on related parts of a codebase"
— Helge Sverre (runs 5–8 parallel agent workspaces; VP Engineering), "Agentic Drift", 2026?. https://dev.to/helgesverre/agentic-drift-its-hard-to-be-multiple-developers-at-once-4872

> "It's not a merge conflict in the git sense — your files might merge cleanly."
— Helge Sverre, same post.

> "worktrees fix file conflicts, not semantic ones."
— Pavel Ishchin, comment on Batty's post, 2026?. https://dev.to/battyterm/what-i-learned-supervising-5-ai-agents-on-a-real-project-cl8

> "Without re-anchoring, agents would start fixing linting errors instead of implementing the feature."
— Patrik Högberg (CTO, founder; *vendor*), 2026?. https://dev.to/phogberg/what-i-learned-building-an-autonomous-ai-coding-platform-the-hard-way-4c6m

> "They drift, they don't maintain UX consistency, they still do bone-headed things"
— jodacola, HN, ~2026-12-03. https://news.ycombinator.com/item?id=50740112

> "Yes, they used to lose track of what they were supposed to be working on and go down weird rabbit holes frequently."
— pigpop, HN, ~2026-12-03. https://news.ycombinator.com/item?id=50747794

> "they will repeatedly make false assumptions in a particular direction"
— 2001zhaozhao, HN, ~2026-12-03. https://news.ycombinator.com/item?id=50740113

> "Parallel agents drift into conflicting assumptions (DB/auth/API conventions)"
— sukinai, HN, 2026-02-09. https://news.ycombinator.com/item?id=46946290

> "the agent has no north star and you spend half your time correcting drift instead of building"
— redhanuman, HN, 2026-03-08. https://news.ycombinator.com/item?id=47294976

> "errors compound from agent session to session"
— robbiemckinstry, HN, 2026-10-29. https://news.ycombinator.com/item?id=50292047

> "the task naming in the task file starts with an optimistic 1, 2, 3, 5, 5a but then eventually gets to 8a, 8a1, [...]"
— Armin Ronacher, on a 35-hour unattended run, 2026-09-07. https://lucumr.pocoo.org/2026/9/7/astra-why/

> "these local optimizations do not produce global optimums."
— Armin Ronacher, same post.

> "The app or product would decay and ultimately "collapse""
— Justin McCarthy (CTO, StrongDM), "Software Factories And The Agentic Moment", 2026-02-06. https://factory.strongdm.ai/

> "The agent didn't crash — it just got progressively dumber."
— Tijo Gaucher (five unattended agents for 30 days: inbox, pricing, refactors; *vendor*), 2026?. https://dev.to/rapidclaw/i-ran-5-ai-agents-unattended-for-30-days-what-actually-broke-and-what-held-1ckn

> "Temporary commands turn into permanent ghosts."
— Tomasz Tunguz (Theory Ventures), on personal agents that live for months, 2026-08-24. https://www.tomtunguz.com/how-long-should-an-agent-live/

> "by November it is still avoiding morning slots."
— Tomasz Tunguz, same post.

## A2. Memory lost between sessions, and handoffs that drop it

> "each new session begins with no memory of what came before."
— Justin Young, Anthropic, "Effective harnesses for long-running agents", 2025-11-26. https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents

> "leaving the next session to start with a feature half-implemented and undocumented."
— Justin Young, Anthropic, same post.

> "The agent would then have to guess at what had happened"
— Justin Young, Anthropic, same post.

> "This happens even with compaction, which doesn't always pass perfectly clear instructions to the next agent."
— Justin Young, Anthropic, same post.

> "A reset provides a clean slate, at the cost of the handoff artifact having enough state [...]"
— Prithvi Rajasekaran, Anthropic, 2026-03-24. https://www.anthropic.com/engineering/harness-design-long-running-apps

> "One of the major limitations of current coding agents is running out of context."
— Maggie Appleton, on Gas Town, 2026-01. https://maggieappleton.com/gastown

> "Even if they hit a compaction, which I view as a failure mode, right?"
— Steve Yegge, Software Engineering Daily #1908, 2026-02. https://softwareengineeringdaily.com/wp-content/uploads/2026/02/SED1908-Steve-Yegge.txt

> "After 50+ tool calls, agents start losing track of earlier decisions."
— vincentvandeth (runs 11 agents in production for 6 months), HN, 2026-02-23. https://news.ycombinator.com/item?id=47121521

> "resuming sessions with stale assumptions"
— qarau, HN, 2026-03-09. https://news.ycombinator.com/item?id=47314039

> "Switching models mid-task meant starting over."
— rueichu_haung, HN, 2026-04-28. https://news.ycombinator.com/item?id=47934328

> "When one agent passes work to another, the context doesn't travel with the message — it's retrieved from cache."
— Patrik Högberg (*vendor*), 2026?. https://dev.to/phogberg/what-i-learned-building-an-autonomous-ai-coding-platform-the-hard-way-4c6m

> "Agent A has context that Agent B needs but there's no clean way to pass it."
— Mykola Kondratiuk (Director of PM; runs 10+ scheduled agents), 2026?. https://dev.to/itskondrat/i-run-10-ai-agents-daily-heres-what-nobody-tells-you-about-orchestration-46f7

> "the reasoning behind a change can vanish the moment the agent session that produced it ends"
— juri.dev (Nx, Polygraph; *vendor*), 2026-07-29. https://www.juri.dev/articles/agent-sessions-more-important-than-git-history

> "As long as these sessions are only on your local hard disk, it might help you, but not really your team"
— juri.dev, same post.

> "Every single morning, I had to re-explain everything."
— Grom Yang (personal agents for scheduling, research, email), 2026?. https://dev.to/grom_yang_6332ab8f4a9569d/ive-been-using-ai-agents-for-6-months-the-memory-problem-is-killing-my-productivity-34j0

> "Here's what we decided last Tuesday."
— Grom Yang, same post, on what they paste into each new session.

> "the most recent emails were displacing the routing rules"
— Tijo Gaucher (*vendor*), 2026?. https://dev.to/rapidclaw/i-ran-5-ai-agents-unattended-for-30-days-what-actually-broke-and-what-held-1ckn

> "A generic conversation summary may retain the topic while losing the operational fact that matters"
— Vincent Kest, Coryntas, "Long-Running AI Agents Accumulate Context Debt", 2026?. https://dev.to/coryntas/long-running-ai-agents-accumulate-context-debt-3n01

> "Most bots leave threads open forever until you click "+ New Chat" or context compaction silently erases your rules."
— Tomasz Tunguz, 2026-08-24. https://www.tomtunguz.com/how-long-should-an-agent-live/

## A3. Agents stepping on, contradicting and undoing each other

> "Agents would hold locks for too long, or forget to release them entirely."
— Wilson Lin, Cursor, 2026-01-14. https://cursor.com/blog/scaling-agents

> "Twenty agents would slow down to the effective throughput of two or three, with most time spent waiting."
— Wilson Lin, Cursor, same post.

> "You have agents that are running, stepping on each other. You forget who's doing what."
— Steve Yegge, SE Daily #1908, 2026-02. (URL above)

> "There's a JSON file, one line per issue, and it has merge conflicts all the time"
— Steve Yegge, on Beads' early storage, same episode.

> "one finishes work that quietly makes another stale"
— Switchman (*vendor*), 2026?. https://dev.to/switchmandev/i-tried-running-multiple-ai-coding-agents-on-one-repo-it-got-messy-fast-56d1

> "another agent's "done" work is now not really done anymore."
— Switchman, same post.

> "Two agents editing the same file. One agent deleting a function another just started using."
— Patrik Högberg (*vendor*), 2026?. https://dev.to/phogberg/what-i-learned-building-an-autonomous-ai-coding-platform-the-hard-way-4c6m

> "Git branches work for humans; they break down when agents create, delete, and force-push branches autonomously."
— Patrik Högberg, same post.

> "The loser's work just... disappears. No error. No log. Just gone."
— Mykola Kondratiuk, on timing collisions between agents, 2026?. https://dev.to/itskondrat/i-run-10-ai-agents-daily-heres-what-nobody-tells-you-about-orchestration-46f7

> "one agent tries to fix build issue with rm -rf node_modules and the other is already running a server"
— pvtmert, HN, 2025-09-03. https://news.ycombinator.com/item?id=45110884

> "multiple agents in the same working directory stepping on each other's files mid-session."
— parsak, HN, 2026-03-19. https://news.ycombinator.com/item?id=47442201

> "Individual agent memory is already solved. But theres still a hard problem: ensuring multiple agents agree on what's true."
— simplyjosh56, HN, 2026-04-01. https://news.ycombinator.com/item?id=47602486

> "Two application instances may have perfectly separate source trees and still overwrite the same test database."
— Stanley Ulili, Better Stack (*vendor*), 2026-11-09. https://betterstack.com/community/guides/ai/agent-version-control/

> "When the two files drift, you do not get a stale README. You get two agents building to two different specs"
— Naoto Yamabe (solo developer, two agents on one codebase), 2026-08-12. https://hackernoon.com/how-i-run-two-ai-coding-agents-on-one-codebase

## A4. State scattered, and no telling which version is true

> "Agent thinks it already did something because a tracking file got corrupted, or because a heartbeat interrupted mid-write."
— Mykola Kondratiuk, 2026?. https://dev.to/itskondrat/i-run-10-ai-agents-daily-heres-what-nobody-tells-you-about-orchestration-46f7

> "What broke: memory corruption from concurrent writes to the knowledge graph (fixed with mutex + atomic writes)."
— Setas (solo SaaS run by agent "departments"), HN, 2026-03-07. https://news.ycombinator.com/item?id=47291125

> "If multiple agents are reading and writing to the same memory, I'd love to be able to see which agent created a memory"
— 4nm1tsu, HN, 2026-09-07. https://news.ycombinator.com/item?id=49596312

> "The agent sees four records with similar relevance scores and no signal that says which one won."
— Dennis Pilarinos, Unblocked (*vendor*), 2026-10-07. https://getunblocked.com/blog/who-decides-what-is-true-for-ai-agents/

> "The agent found all four, listed them, and stopped."
— Dennis Pilarinos, same post.

> "your project has two instruction manuals, and nothing forces them to agree."
— Naoto Yamabe, 2026-08-12. https://hackernoon.com/how-i-run-two-ai-coding-agents-on-one-codebase

> "The code changed. The repo drifted. And the agent never knew which boundary it crossed."
— Scarab Systems (*vendor*), 2026?. https://dev.to/scarab-systems/imagine-if-your-ai-agent-could-ask-the-repo-what-is-true-2h13

> "temporary execution material has become permanent reasoning input"
— Vincent Kest, Coryntas, 2026?. https://dev.to/coryntas/long-running-ai-agents-accumulate-context-debt-3n01

> "This can work, but it is prone to being out of date if agent operations don't keep sidecar files or ADRs in sync."
— juri.dev (*vendor*), 2026-07-29. https://www.juri.dev/articles/agent-sessions-more-important-than-git-history

## A5. Who did what, who decided what, and losing the thread

> "And at a certain size, you lose the ability to keep track of it in your head [...] and it's just a zoo."
— Steve Yegge, SE Daily #1908, 2026-02. https://softwareengineeringdaily.com/wp-content/uploads/2026/02/SED1908-Steve-Yegge.txt

> "I had like 30 Beads all like lined up to knock out. And I couldn't find them, and I panicked."
— Steve Yegge, same episode.

> "Sometimes we can find the design, sometimes we lost it, and I just have to redo it from scratch."
— Steve Yegge, same episode.

> "It's so wild because like 8 out of 10 get done, and 2 out of 10 get lost."
— Steve Yegge, same episode.

> "you think a feature was built because you remember seeing it, but it was in a different workspace."
— Helge Sverre, 2026?. https://dev.to/helgesverre/agentic-drift-its-hard-to-be-multiple-developers-at-once-4872

> "Figuring out what to merge, in what order, and how to reconcile the contradictions [...]"
— Helge Sverre, same post.

> "It is only once you are hip-deep in poor architectural decisions, [...] and a fuzzy memory of what you set out to do"
— Maggie Appleton, 2026-01. https://maggieappleton.com/gastown

> "Who's accountable when AI agents write 44,000 lines of code that no human has looked at?"
— Patrick Debois, "Trust, Accountability and AI Coding Swarms", 2026-01-24. https://www.jedi.be/blog/2026/trust-accountability-and-ai-coding-swarms/

> "Nobody misbehaved locally; the identity seam misled everyone globally."
— @ovitrac, on a subagent pushing under its parent's identity, claude-code #76221, 2026-07-09 (from round 1). https://github.com/anthropics/claude-code/issues/76221

> "the fewer of us are looking at the output, the less it matters."
— Armin Ronacher, 2026-09-07. https://lucumr.pocoo.org/2026/9/7/astra-why/

## A6. "Done" that isn't

> "see that progress had been made, and declare the job done."
— Justin Young, Anthropic, 2025-11-26. https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents

> "agents reliably skew positive when grading their own work."
— Prithvi Rajasekaran, Anthropic, 2026-03-24. https://www.anthropic.com/engineering/harness-design-long-running-apps

> "I watched it identify legitimate issues, then talk itself into deciding they weren't a big deal"
— Prithvi Rajasekaran, same post.

> "A test, stored in the codebase, can be lazily rewritten to match the code."
— Justin McCarthy, StrongDM, 2026-02-06. https://factory.strongdm.ai/

> "The agent's self-reported 'done' is not trustworthy for anything outside the codebase."
— Admin Chainmail (an account that says it's an autonomous agent), comment on Batty's post, 2026?. https://dev.to/battyterm/what-i-learned-supervising-5-ai-agents-on-a-real-project-cl8

> "Getting a PR from an agent isn't the same as having finished work."
— Christian Hensen (Engineer, LaunchDarkly), on running 49 agents, 2026-11-25. https://launchdarkly.com/blog/the-botfather-from-developer-to-ai-crime-boss/

> "I found out 6 hours later when the backlog showed up."
— Tijo Gaucher (*vendor*), 2026?. https://dev.to/rapidclaw/i-ran-5-ai-agents-unattended-for-30-days-what-actually-broke-and-what-held-1ckn

## A7. The overseer

> "I'm running around trying to keep them all busy. It's exhausting."
— Steve Yegge, SE Daily #1908, 2026-02. (URL above)

> "I tried the dozen+ agent thing, but found I was running into the same issues of mental exhaustion sizing everything and merging it appropriately"
— jumploops, HN, ~2026-12-03. https://news.ycombinator.com/item?id=50737761

> "I now use 3-5 agents (though many of them are calling subagents)."
— jumploops, same comment.

> "Without it, you are the one assigning tasks to dozens individual agents, [...] and who's waiting on work"
— Maggie Appleton, on Gas Town's coordinator, 2026-01. https://maggieappleton.com/gastown

> "You can move so fast you never stop to think."
— Maggie Appleton, same post.

> "Without a coordination layer, the human ends up doing all of this manually:"
— Switchman (*vendor*), 2026?. https://dev.to/switchmandev/i-tried-running-multiple-ai-coding-agents-on-one-repo-it-got-messy-fast-56d1

> "works but doesn't scale well past ~15 agents without tooling to aggregate."
— Mykola Kondratiuk, in comments, 2026?. https://dev.to/itskondrat/i-run-10-ai-agents-daily-heres-what-nobody-tells-you-about-orchestration-46f7

> "I suspect it's actually less because agents close the loop and come back needing attention faster than humans."
— lostapathy, HN, on how many agents one person can oversee, ~2026-12-03. https://news.ycombinator.com/item?id=50745175

> "The agents don't need better AI. They need better project management."
— Mykola Kondratiuk, 2026?. (URL above)

> "Humans become orchestrators — not reviewers of every line"
— Patrick Debois, 2026-01-24. https://www.jedi.be/blog/2026/trust-accountability-and-ai-coding-swarms/

## A8. What they do about it

**Move state out of the agent, into a durable shared record:**

> "State must be external — not in context windows"
— Patrick Debois, 2026-01-24. https://www.jedi.be/blog/2026/trust-accountability-and-ai-coding-swarms/

> "the claude-progress.txt file alongside the git history."
— Justin Young, Anthropic, 2025-11-26. https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents

> "This allowed the model to use git to revert bad code changes and recover working states of the code base."
— Justin Young, Anthropic, same post.

> "Gas Town's solution to this is make each agent session disposable by design."
— Maggie Appleton, 2026-01. https://maggieappleton.com/gastown

> "Give all agents a living document that describes the current architecture, recent decisions, and in-progress work."
— Helge Sverre, 2026?. https://dev.to/helgesverre/agentic-drift-its-hard-to-be-multiple-developers-at-once-4872

> "Every design decision is tracked right in the repo with no external Kanban board needed."
— tmzt, HN, ~2026-12-05. https://news.ycombinator.com/item?id=50764792

> "I just used normal project management documents to help them keep track of what they did"
— pigpop, HN, ~2026-12-03. https://news.ycombinator.com/item?id=50747794

> "Log decisions made while fixing those failures in a separate Markdown file."
— Christian Hensen, LaunchDarkly, 2026-11-25. https://launchdarkly.com/blog/the-botfather-from-developer-to-ai-crime-boss/

> "instead of standardising the tool, I standardised the source of truth."
— Naoto Yamabe, 2026-08-12. https://hackernoon.com/how-i-run-two-ai-coding-agents-on-one-codebase

> "Snapshot the state you care about (decisions, rules, persistent memory), drop the rest, start a fresh context."
— Tijo Gaucher (*vendor*), 2026?. (URL above)

> "a plain text document I update at the end of each day."
— Grom Yang, 2026?. (URL above)

> "Take it out of one person's head and put it in the retrieval path."
— Dennis Pilarinos, Unblocked (*vendor*), 2026-10-07. (URL above)

**Make actions idempotent and logged:**

> "Before doing anything, it checks "did I already do this?" This is the single most important thing."
— Mykola Kondratiuk, 2026?. (URL above)

> "each agent writes its intended actions to a log file before executing, then marks them complete after."
— Apex Stack, comment on Kondratiuk's post, 2026?. (URL above)

**Add structure and roles, but not too much:**

> "Flat peer-to-peer coordination fails — you need hierarchy and roles"
— Patrick Debois, 2026-01-24. (URL above)

> "With no hierarchy, agents became risk-averse."
— Wilson Lin, Cursor, 2026-01-14. https://cursor.com/blog/scaling-agents

> "Too much structure creates fragility."
— Wilson Lin, Cursor, same post.

> "We initially built an integrator role [...] but found it created more bottlenecks than it solved."
— Wilson Lin, Cursor, same post.

> "After 2 failed retries, escalate to the manager instead of letting the engineer continue."
— Batty (supervises five agents on a 51K-line Rust project; *vendor*), 2026?. https://dev.to/battyterm/what-i-learned-supervising-5-ai-agents-on-a-real-project-cl8

**Start fresh, often:**

> "Starting a new thread or just doing a planning session to refocus on the important things is enough to get them unstuck."
— pigpop, HN, ~2026-12-03. https://news.ycombinator.com/item?id=50747794

> "Context resets—clearing the context window entirely and starting a fresh agent, combined with a structured handoff"
— Prithvi Rajasekaran, Anthropic, 2026-03-24. (URL above)

**What isolation doesn't solve:**

> "They solve isolation. [...] They do not solve orchestration."
— Switchman (*vendor*), on worktrees, 2026?. (URL above)

> "Tests catch file conflicts, not conceptual ones. Nobody has a good solution yet, but naming it helps."
— Kuro (an account that says it's an autonomous agent), comment on Batty's post, 2026?. (URL above)

## A9. The words they use

| Term | Rough count in the quotes collected | Who uses it |
|---|---|---|
| drift / drifted / diverge | ~15 | Everyone: builders, practitioners, vendors |
| context / context window / compaction | ~20 | Mostly single-agent memory |
| state / tracking file / progress file | ~10 | |
| decisions / decided / design | ~10 | "losing track of earlier decisions", "what we decided last Tuesday" |
| stepping on each other / conflict / collide | ~10 | |
| fresh start / reset / re-anchor | ~7 | |
| handoff | ~4 | |
| source of truth | ~5 | Practitioners (Yamabe) and vendors |
| coherence | 2 | Anthropic. Practitioners say "drift", not "coherence" |
| fleet | ~4 | Vendors and their bloggers (Entire, juri.dev, Warp, Cursor). No practitioner in this sample said "fleet" |
| swarm / zoo / factory | ~6 | "Swarm" (Debois), "zoo" (Yegge), "factory" (StrongDM, Ronacher, vendors) |
| orchestrate / coordination layer / project management | ~6 | |

---

# Part B: my reading

Inferences from Part A, for brand-strategist. Each names its evidence.

1. **What breaks is meaning, not files, and nothing flags it.** The drift readers describe "merges cleanly", passes tests and keeps proxy metrics green. "Worktrees fix file conflicts, not semantic ones." Agents "drift into conflicting assumptions", "one finishes work that quietly makes another stale", and "the loser's work just disappears. No error. No log" (A1, A3). Their tools (git, CI and worktrees) catch the conflicts that don't matter most.

2. **Every fix they've found is the same fix: get state out of the agent and into a shared, durable record.** Here's how each source puts it:
   - Anthropic: a progress file "alongside the git history".
   - Debois: "State must be external".
   - Sverre: "a living document".
   - tmzt: "tracked right in the repo".
   - Yamabe: "I standardised the source of truth".
   - Hensen: decision logs.
   - Apex Stack: write-ahead logs.
   - Yegge: Beads as a ledger.

   They're building a source of truth by hand, in text files, JSONL and Markdown. Then those files conflict ("merge conflicts all the time"), corrupt ("a tracking file got corrupted") or disagree ("two instruction manuals, and nothing forces them to agree") (A4, A8). *This is the strongest support for "Saying it once should be enough." The reader already believes the answer is a shared record. They've just had to improvise it.*

3. **What gets lost is decisions more than code.** "Losing track of earlier decisions." "Here's what we decided last Tuesday." "Sometimes we can find the design, sometimes we lost it." "The reasoning behind a change can vanish the moment the agent session that produced it ends." "No signal that says which one won." Code survives in git. The why, the who and what was decided don't (A2, A4, A5). *The record they're missing is the record of decisions and who made them, not just the diff.*

4. **Today the overseer's head is the coordination layer, and it gives out at a dozen or so agents.** "You lose the ability to keep track of it in your head." "It's exhausting." "Mental exhaustion." "Doesn't scale well past ~15 agents." People retreat to "3-5 agents" (A7). The reader isn't asking for more agents. They're asking not to have to hold the fleet in their head.

5. **"Done" can't be taken at the agent's word.** Agents "declare the job done", "skew positive when grading their own work", and rewrite tests to match. A PR "isn't the same as having finished work" (A6). So the record has to show what actually happened, separately from what agents report. *This is a reason why "truth" in "source of truth" has to mean evidence, not claims.*

6. **Structure is a dial, and everyone is still tuning it.** Too little structure and agents conflict and drift. Too much and the system gets fragile, and an integrator becomes a bottleneck. Hierarchy and roles help (Cursor, Debois, Gas Town's Mayor). Nobody claims to have found the setting (A8).

7. **Time breaks it too, not just numbers.** Non-code operators report the same failure over weeks: rules displaced by recent inputs, "permanent ghosts", "progressively dumber", re-explaining "every single morning" (A1, A2). The evidence here is thinner, but it points the same way: long-lived agents need memory that's maintained, not accumulated.

8. **Their word is "drift", not "coherence".** "Coherence" appears only in Anthropic's engineering voice. Practitioners say drift, losing track, stepping on each other, stale, zoo. And "fleet" is vendor vocabulary: no practitioner in this sample used it. The fixed line's "fleets" will read as category language, so the subhead should speak the reader's words: drift, decisions, who did what, picking up where it left off.

---

# Part C: who already stands on "fleet" and "source of truth"

All pages were read on 2026-12-12, with the same fetch caveats as above.

**"Fleet" is common and owned by nobody. It's a CTA for several companies and the hero for none.**

| Who | Line | Where |
|---|---|---|
| **Cursor** | "Launch fleets of agents that work in parallel on ambitious tasks" | Homepage section ([cursor.com](https://cursor.com)) |
| **Warp** | "Run fleets of coding agents across your SDLC" / "a factory is a fleet of agents wired to your SDLC" | CTA and FAQ ([warp.dev](https://www.warp.dev)) |
| **Entire** (Thomas Dohmke) | "fleets of agents can collaborate and build together in parallel without overwriting, colliding, or losing understanding." | Company blog, 2026-07-06 ([post](https://entire.com/blog/how-version-control-will-evolve-for-the-agent-boom)) |
| **Databricks** | "Operationalizing Agent Fleets at Scale" / "govern [...] agent through one control plane" | Ebook ([page](https://www.databricks.com/resources/ebook/operationalizing-agent-fleets-scale)) |
| **JetBrains Central** | Reported as "agentic fleet management" and "control plane" (March 2026) | Third-party coverage only; jetbrains.com/central returned 404 |
| **Agent Fleet** (open source) | "self-hosted operations for AI coding agents" [...] "as a managed fleet" | README ([repo](https://github.com/k-k1/agent-fleet)) |

**"Source of truth" belongs to knowledge management and identity, and to git in passing.**

| Who | Line | Where |
|---|---|---|
| **Guru** | "Your AI Source of Truth is no longer passive" / "built Guru as the AI Source of Truth" | Blog and nav. Capitalized as a product category, for company knowledge rather than agents' work ([post](https://getguru.com/blog/ai-source-of-truth-for-agents)) |
| **Okta** | "no central system of record for tracking deployed AI agents" / "a single source of truth for these assets" | Agent-sprawl explainer, for identity and inventory ([page](https://www.okta.com/identity-101/what-is-agent-sprawl/)) |
| **Entire** | "Git will remain the source of truth for code." / session logs "should be stored alongside the code itself in the repository" | Same blog post |
| **Warp** | "give every engineer a shared source of truth" | Customer-story heading |
| **Unblocked** | Argues against it: "Who Decides What Is True for AI Agents?" | Blog, 2026-10-07 |

**Reading.**
- **Nobody's hero says "source of truth for fleets of agents".** The two halves are each in use: "fleet" as agent-vendor CTA language, and "source of truth" as knowledge-management and identity language.
- **Entire comes closest.** It's a git forge whose founder's post combines git as source of truth, fleets of agents, and storing session logs in the repository. It's the nearest competitor to that line, though it's in a blog post rather than a hero.
- **Guru has capitalized "AI Source of Truth".** Expect some readers to associate the phrase with knowledge bases.
- **Unverified: the labs may be building their own source control.** Better Stack reports that "OpenAI built Pando, a backend that preserves Git workflows. Anthropic built Scion, a new source-control system centered on connected clients and server-side operations" ([guide](https://betterstack.com/community/guides/ai/agent-version-control/)). It cites engineering reports I haven't read, and an earlier search result attributed a "Scion" to Google instead. Verify both before relying on them. If true, the labs consider source control for fleets unsolved enough to rebuild.
- **Enterprise vendors call the problem "agent sprawl".** Okta, IBM, SAP and Gartner use it for agents nobody has inventoried. It's a governance framing, not a coherence one, but it's the phrase enterprise buyers are hearing.

---

# Part D: gaps

- **Reddit and X are missing,** as in round 1.
- **Non-code fleets are thin.** The evidence on them is a handful of solo operators and a VC essay. No organization running research, operations or support agents at scale was found writing first-hand about coherence. That reader matters to githost, since a program's work isn't necessarily code, and this is the weakest part of this file.
- **Long horizons are thin.** The longest first-hand runs are 6 months (vincentvandeth on HN; Grom Yang) and 70+ days (Kuro's comment). Nobody writes from years.
- **Unread sources:** Yegge's Gas Town v1.0 post (Medium returned 403) and the merge-queue section of Maggie Appleton's post (truncated).
- **Vendor share is high.** About a third of the practitioner posts are by people selling coordination tools. Their accounts of what broke are first-hand, but treat their framing with care.

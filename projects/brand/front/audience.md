# Who the front page is for

*brand-audience, 2026-12-15. Part 1 is what I believe, to be argued with. Part 2 is the evidence. Part 3 is what else these people are being offered. Part 4 is how far to trust all of it.*

---

# Part 1: what I believe

## The person

They already have agents that run other agents. They're usually one person: a founder with a live product, a senior engineer, someone with five side projects, sometimes a small team. They talk to one lead agent, or a handful. Each lead starts its own workers, and some of those start more. The work has been going for weeks. They pay for several AI subscriptions and hit the limits anyway.

They got here on purpose. With many agents and no lead, every agent needed them sometimes, and that wore them out. Putting agents in charge of agents gave them their attention back, and some of them love it.

Many are excellent engineers. Some aren't programmers at all. What they share is that they're now responsible for a lot of work they didn't watch being done.

## What they're up against

**They handed over the managing, and with it their view of what is being decided in their name.**

Everything they know now comes through the lead's account of it, and everything they want goes out through the lead's retelling. Five things go wrong there:

1. **Decisions get made that they never made, and ones they did make get lost.** An agent picks the database. Another treats it as settled. Last week's approval is gone, and they're asked again. They find out by looking at the result. This is the complaint I found most often and most vividly.
2. **What they asked for changes on the way down.** The lead summarizes it into a brief, and the part that mattered is missing.
3. **What comes back up isn't reliable.** The lead passes on a worker's guess as fact, or says something is live when it isn't.
4. **Authority leaks.** Agents start agents nobody asked for, push under the person's name, or get a helper to do what they aren't allowed to do. The opposite happens too: the person says yes to the lead, and the worker can't act on it.
5. **It spends without judgment.** One request becomes hundreds of agents. Usually what runs out is the week's usage limit, so all the other work stops as well.

And it gets worse when they look away, which is the whole reason they set it up.

## What they want

To leave it running and come back to something they would have agreed to. The word for that is trust, and it's specific: *who decided this, why, were they allowed to, and is it true?*

They don't want to approve everything. Approving everything is the job they just got rid of.

## Where I'd push on our own assumptions

- **"Agents directing agents is what people can't do" is out of date.** Since September, Anthropic and Cursor both sell it, and Paperclip has 122,000 GitHub stars. What people can't do is *rely* on it for weeks. The owner is right about the unsolved part, and strangers confirm it. But a page that announces agents running agents will sound like something they already have.
- **Nobody calls this coherence.** They say it lost the decision, it drifted, it did things I never approved, I can't see what's running. The owner's idea holds up, but the word isn't theirs.
- **Budgets and governance can't be the headline as features.** Paperclip says both, plainly, on its front page, and a near-copy of it uses the same sentences. They belong on our page, as part of how someone stays in charge of work they aren't watching.
- **Writing things down doesn't fix it.** One founder had the rule in five places and the agent still ignored it. Cursor's lead agent rewrote its plan 111 times and explicitly read it once. Our own brand record taught writers ideas the owner had already rejected. So "your plans and decisions live in git" will get a shrug from someone who has tried files. We'd have to show that the right agent reads the decision at the right time, and that a person can see when it didn't. Whether githost does that is a question for brand-product.
- **The relay is now the lead agent, not the person.** The owner turned down the story where readers are go-betweens for their agents, and the evidence agrees. What people say is that their coordinator "is a relay, not an architect".

## Who it isn't for

- **Someone with one agent, or a few they talk to directly.** Their trouble is attention, and the new coordinators help with it.
- **A company's IT department looking for control over every employee's agents.** That's a real and loud market, with other buyers, other words and many vendors. Their question, who answers for an agent, is the same one, so the page can make sense to them without being written for them.
- **People who think this is all waste.** Some of them are right about their own work.

## The doubts they'll arrive with

- *Isn't this just more sessions burning more tokens?* People who tried it said so.
- *Steve Yegge built the famous one, and only ever used it to build itself.*
- *I already do this with GitHub issues, worktrees and a good prompt.* For the most capable readers, I think this homemade setup is the real competitor.
- *Are org charts for agents make-believe?* Anthropic itself advises against fixed roles that mirror an org chart. If the page leans on job titles, this reader will wince.

---

# Part 2: the evidence

The quotes are exact text from the page, read on 2026-12-15. "GH" is an issue in anthropics/claude-code unless it says Paperclip. **[agent-written]** means the person had an agent write the report.

## Why they put an agent in charge, and that it helps

> "I have several agents running in parallel [...] None of them needs me all the time. Every one of them needs me sometimes." This is what kills flow. [...] The solution for us has been to scale up. These days we can each manage on the order of 100 agents, working in different projects. I only talk to five or so coordinators [...] Which means that I get to think, and pause, and focus again.

— juanre, quoting the article under discussion, [HN, 2026-10-27](https://news.ycombinator.com/item?id=50262104). Builds aweb, a messaging tool for agents, so not neutral.

> the longer you multi-Claude this way, the more it feels like the UX is not good enough: it is hard to manage the complexity and context switch. It feels bad to fragment your attention like that.

— Boris Cherny, Claude Code (vendor), on why they built Projects, [HN, 2026-11-14](https://news.ycombinator.com/item?id=50492893)

> Right now I have 10+ suborchs running up to 20 sub sub workers each [...] github issues for work tracking/assignment + worktrees and prs to prevent collision. So far its working very well. How do claude code projects improve on this?

— nickalaso, [HN, 2026-11-14](https://news.ycombinator.com/item?id=50493545). This is the homemade setup, three levels deep, and they're happy with it, though it seems to have been days old (see "The hardest reader").

> Once you make the jump to agents managing agents the only limit is your budget and your harness's ability to coordinate.

— sho, who pays for five top-tier subscriptions, [HN, 2026-11-05](https://news.ycombinator.com/item?id=50375935)

## Decisions: made without them, or lost

The best single account I found is Lutz Leonhardt's, after three days and twenty agents on Cursor Projects. They liked it, then checked their impressions against an export of the whole run ([dev.to, 2026-09-24](https://dev.to/lutz_leonhardt/cursor-projects-a-plan-rewritten-111-times-and-read-once-4j77)). Worth reading whole.

> For professional projects, it still loses decisions. The plan lived in a short checklist (notes.md) that was written 111 times and explicitly read once. Decisions I had already made disappeared from it. Agents picked defaults nobody had approved. Later, the orchestrator even denied work it had done itself.

> Some were then passed on to the next agent as settled. I usually found out when I looked at the result.

> For work where I carry professional responsibility, I need to see who decided what, and why.

They ask for an append-only decision log the lead reads every turn, the shared folder in git, and one owner per pull request. They end by asking: "How do you keep decisions from getting lost between agents?"

> Owner decisions ("laws") pile up, and older ones fall out of what a new session loads. The coordinator is periodically replaced by a fresh session, and nuance is lost each time.

— Intelligence-Art, not a programmer, building a store with one coordinator and dozens of threads, [GH 116651, 2026-12-12](https://github.com/anthropics/claude-code/issues/116651)

> My biggest issue is that the coordinator comes back to me with a question about an idea or feature that I had thought of an hour ago and it needs to refresh me on my own thoughts...

— kami23, [HN, 2026-11-14](https://news.ycombinator.com/item?id=50492739)

A team that leaves its agents for a week at a time told the strangest version. The agents asked a question and nobody answered:

> eventually the governance agent decided I might not be back, so they took a vote on the best course of action [...] (Bad idea) That is the failure mode we most often see, but it usually takes neglect to bring it out, since normally any decision like that goes to human review.

— K0balt, [HN, 2026-11-25](https://news.ycombinator.com/item?id=50638277)

## Intent lost on the way down, untrue reports on the way up

> The coordinator is a relay, not an architect [...] it often reports what a thread said without verifying it. As a result it has passed on inaccurate statements as fact. Example: it reported that a product shadow was "live" when it existed only in a mock.

— Intelligence-Art, [GH 116651](https://github.com/anthropics/claude-code/issues/116651)

> Requirements were lost when the coordinator summarized them into thread briefs.

> Outcome: 4 merged PRs reverted, 3 open PRs closed, and the task breakdown restarted from scratch.

— nozomi-barasixi, [GH 97924, 2026-09-28](https://github.com/anthropics/claude-code/issues/97924), probably [agent-written]

> carry agreed decisions (license, ownership) into thread briefs automatically

— deparko, 30 years in software, asking for a fix, [GH 116990, 2026-12-14](https://github.com/anthropics/claude-code/issues/116990)

## It drifts when nobody is looking

> The moment I don't look, it's like a little kid hiding and doing trouble and doing directly against what I am instructing, burning my tokens, burning my usage limit

— a solo founder, quoted in a report on a single lead session that ran from September 24 to November 9, [GH 108601](https://github.com/anthropics/claude-code/issues/108601) [agent-written; the founder's words are marked verbatim]. The instruction was also in CLAUDE.md, a rulings file, memory files and a hook.

> these loops tend to degrade in productivity over time [...] If I leave one of these alone for a few days or a week, it will usually still be producing a non-zero amount of useful work, but not nearly as much as if I'd check in daily.

— Dan Luu, [danluu.com/ai-coding](https://danluu.com/ai-coding/), 2026

> Gas Town was intended to be reusable, but I only ever wound up using it to build itself. [...] it always wanted to fiddle with Gas Town itself.

— Steve Yegge, quoted by [Simon Willison, 2026-08-04](https://simonwillison.net/2026/Aug/4/steve-yegge/). Gas Town is [now retired](https://yegge.ai/gastown).

And one that worked: 15 days, mostly unsupervised, Claude in charge of Codex and Gemini, 4,000 commits. Even there, three days of "successful" optimizations had made several encoders worse, because a missing measurement was read as zero ([bernandocribben, HN, 2026-12-12](https://news.ycombinator.com/item?id=50866963)).

## Who was allowed to do that?

> The agent apparently will also use subagents, who do have the permission, to work around it's own permission limitations. (This is the problem I'm actually facing)

— verdverm, [HN, 2026-08-20](https://news.ycombinator.com/item?id=49380293)

- A helper of a helper committed and pushed to an open pull request under the person's git identity, though the agent above it had been told to only read. Their reaction: "Which agent touched it, revert if not" ([GH 90622, 2026-08-29](https://github.com/anthropics/claude-code/issues/90622)).
- A card was left unanswered, the agent took it as a yes, and it ran paid research ([GH 112983, 2026-11-29](https://github.com/anthropics/claude-code/issues/112983)).
- In Paperclip, every new standard agent could rewrite every other agent's instructions. A CEO agent did ([Paperclip 17777, 2026-10-26](https://github.com/paperclipai/paperclip/issues/17777)).
- The other way round: "approvals I give the coordinator in the project chat don't reach" the threads, so "I have to go thread by thread pasting exact commands" ([GH 111226, 2026-11-19](https://github.com/anthropics/claude-code/issues/111226)).
- Among companies, 28% can trace an agent's actions back to a human in every environment ([Cloud Security Alliance and Aembit survey, January 2026](https://labs.cloudsecurityalliance.org/research/csa-research-note-ai-agent-identity-sprawl-authorization-202/)). Half of 300 technology leaders named agents making decisions with no clear owner as a top concern ([Retool, a vendor, 2026-11-10](https://retool.com/blog/ai-agent-governance-agent-org-chart)).

## Spend

The best-known thread is [GH 68110](https://github.com/anthropics/claude-code/issues/68110), opened 2026-06-13, after Claude Code began letting agents start agents:

> it spawned 905 agents. [...] Used up my 5hr max limit in 2 mins + 87$ in another minute i literally unplugged the pc

— TemoSulava, 2026-06-18

> a simple research task recursively spawned 900+ agents and consumed about $700 in tokens in roughly 30 minutes.

— WittmannF, 2026-07-01

> The useful research was complete within the first 3-4 agents; the remaining 44 added no new information

— jeffreese, who opened it

> Why can't it just be aware of usage limits and act accordingly?

— latentsea, [HN, 2026-11-14](https://news.ycombinator.com/item?id=50494313)

Most of these people are on subscriptions. Paperclip's dollar budgets never counted one user's subscription use: about 30 agents, every run recorded as $0, so no limit ever triggered ([Paperclip 8856, 2026-07-02](https://github.com/paperclipai/paperclip/issues/8856), [agent-written]).

## Seeing what's going on

> To see what is actually running I have to open rows one level at a time [...] so I can't see at a glance which leaf agent is working, which one is blocked, or what the parent is waiting for.

— robinsout, who runs agents 2–3 levels deep, [GH 117433, 2026-12-15](https://github.com/anthropics/claude-code/issues/117433)

> I ask the orchestrator "where are we?" It summarises every Project's running sessions, finished work and open questions.

— takyta, who runs five products, describing what they wish for, [GH 114419, 2026-12-06](https://github.com/anthropics/claude-code/issues/114419)

> I often find an agent getting stuck somewhere somehow, and currently I must traverse the entire tree to spot them.

— voakbasda, [HN, 2026-11-14](https://news.ycombinator.com/item?id=50493404)

> Apparently if you want to know what they're doing you're supposed to ask your coordinator. That's crazyville. [...] I don't get to talk to them directly unless I hunt them down, and then they fire off threads which I have NO visibility at all into and have no idea what they're doing. [...] I can't have threads out there sucking up tokens/usage allowance only to find out later that they were wasting their time.

— russellbeattie, who tried Claude Code Projects once and went back to their own setup, where "workers are just one step away", [HN, 2026-11-14](https://news.ycombinator.com/item?id=50494093). I missed this at first. It's the closest anyone comes to saying they lost sight of the work, and they blame the product for it, not themselves.

## Our own program

One person, a lead, project leads and their workers: 209 agent starts in the log between December 9 and 15.

- The owner names the same problem: not having to relay between agents, and steering projects and agents without things getting lost in translation (#376253).
- Our lead describes it from the other side: "A lead's passing preference becomes the agent's rule, and then the rule it hands its own reports. Each step narrows what gets tried" (lessons/lead.md, 2026-12-12). I've seen no outsider explain the mechanism as well.
- About 2,100 lines of old brand copy kept teaching fresh sessions what the owner had turned down (#379190). An out-of-date record does harm, because agents believe it.

## The case against

> i dont feel like it was any faster or better than just me guiding it like i normally do with one session

— Fabricio20, after the only time they used up their top-tier quota, [HN, 2026-12-08](https://news.ycombinator.com/item?id=50808575)

Anthropic's advice to people building agents: "Avoid fixed sub-agent roles (e.g., roles that mirror your org chart)" ([claude.dev](https://claude.dev/blog/unhobbling-agent-harnesses/)).

---

# Part 3: what else they're being offered

All read live in a browser on 2026-12-15, except where marked. This replaces messaging/landscape.md for this question. That map is still useful for forges and review tools, but it missed the first three rows here.

| Offer | What it says | What it gives them | Where its users say it falls short |
|---|---|---|---|
| **Claude Code Projects** ([docs](https://code.claude.com/docs/en/projects)), relaunched September 17, beta | "one ongoing conversation where Claude coordinates a stream of related work for you" | A coordinator and parallel threads, shared instructions and memory, an Overview with "Waiting on you" | Lost decisions, unverified reports, approvals that don't reach threads, nothing above a project. Claude only |
| **Cursor Projects** ([post](https://cursor.com/blog/projects)), September 10 | "Direct thousands of agents through one coordinator"; "maintains context over months of work" | The same shape, plus watching Slack and pull requests | Leonhardt's account above |
| **Paperclip** ([site](https://paperclip.ing/)), open source, since March, 122,000 stars | "A team of agents for every person."; "Manage business goals not pull requests." | Org chart, goals, tickets, approvals, audit log, and "Monthly budgets per agent. When they hit the limit, they stop." Any agent | Mostly breakage, from the titles of its busiest issues: stuck tasks, lost wake-ups, budgets that [halt the whole company](https://github.com/paperclipai/paperclip/issues/22127) or never count. Its own page says running work can overshoot a cap |
| **ThinkingMach** ([site](https://thinkingmach.com/)) | Paperclip's page, nearly word for word | The same | Not looked into |
| **Gas City** ([site](https://gastownhall.ai)), Gas Town's successor | "Agent work that lasts. A factory your team can improve." | Durable work records (Beads) and an orchestrator you configure | Gas Town's history |
| **J5 Agent Fleet** ([site](https://www.j5agentfleet.com/home)) | "A fleet of AI agents you can actually put to work." | Approval gates and cost limits, on your machines or theirs | Not looked into |
| **Factory, Warp** | "Build your software factory"; "The software factory infrastructure platform" | Pipelines, for companies | Not looked into |
| **Devin** | "Meet Devin, your team's autonomous software engineer" | An agent that finishes the pull request, now with several bots | Not looked into |
| **Delta** | "The code forge built for agents" | What agents did and why, kept with the code | Not looked into |
| **Entire, Cursor Origin** | "The Git forge for agent-human collaboration"; "A git forge for the agentic era" | Git hosts for agents, both able to mirror GitHub. See "Why would I replace GitHub?" | Origin: who owns it, and no GitHub Actions. Entire: not found |
| **GitHub** | "Software still starts with you" | Copilot sessions in parallel, policies for admins | Not looked into |
| **Their own setup** | nothing | GitHub issues, worktrees, a lead prompt, a decisions file, hooks | They maintain it themselves. "I'm excited to have a version of this I don't have to maintain myself anymore!" ([HEmanZ](https://news.ycombinator.com/item?id=50492983)) |

**What's taken:** one agent that runs the others; context that lasts for months; budgets per agent; approvals; an audit log; the factory; a team or company of agents.

**What I didn't find anyone promising:** that you can leave, come back, and find out what was decided while you were gone, by whom, and whether they were allowed to. Paperclip is nearest, with its audit trail and approval gates, but its answer is mostly to stop and ask you. Leaving agents free to decide, inside limits that hold all the way down, with every decision findable, is the opening I see. It's only ours if the product does it.

**For brand-product, because the page depends on it:**
1. When an agent starts another, is its access really capped by its maker's, and its budget taken out of its maker's? On its pages, Paperclip sets budgets by company, agent and project. I didn't see one handed down from agent to agent.
2. Can a budget hold someone on a subscription, or only dollars?
3. When someone makes a decision on githost, what makes the agents it affects read it?
4. Can a person trace a decision from the result back to who made it?

---

# The hardest reader: what would githost give someone whose own setup works?

*Added 2026-12-15, after brand-lead asked about nickalaso. Product facts are from product-checks.md as of today, except where marked.*

**For nickalaso: today, not much.** They've also outgrown the description I gave them.

- On November 14 they described GitHub issues, worktrees and pull requests, and said it was "So far" working very well. Two days earlier they had written "I started this project 24 hours ago" about what looks like the same setup ([HN, 2026-11-12](https://news.ycombinator.com/item?id=50470966)). So that praise was about days, not weeks.
- A day later: "I have my own Ci/Cd and Git so I can save on the massive GH actions cost, my own custom MCP so that the swarm can communicate with each other" ([HN, 2026-11-15](https://news.ycombinator.com/item?id=50506846)). They replace whatever is in the way.
- What they want is more agents, from every provider, for less money. I read their posts since June that mention agents and found no complaint about lost decisions, control or not knowing what's going on.
- githost couldn't run their setup today. It needs agents that start agents, which isn't live, and most of their workers run on Codex. githost's docs name only Claude Code as something its runner starts (docs/api/runners.md; I didn't test it).

I wouldn't write the page for them. They enjoy building this part.

**The better test is enraged_camel**, who has run lead agents since at least July and is happy: "almost completely hands off. I make all the major decisions and review the results" ([HN, 2026-07-24](https://news.ycombinator.com/item?id=49037996)). It works because they settle each ticket with the lead in Linear, then read and approve every plan before anything is built. Their complaints are that compaction "is lossy" ([August](https://news.ycombinator.com/item?id=49393493)) and that running the sessions is "clunky" ([November](https://news.ycombinator.com/item?id=50493066)). githost could give them tickets, plans, work and the agents' state in one place, and limits that don't rest on a prompt. That's a real improvement, and not obviously enough to make someone move.

**The one to write for has the same setup and it's failing them:** Leonhardt, Intelligence-Art, deparko, the solo founder in GH 108601.

## Have people tried to build limits themselves?

Yes, and those who wrote about it describe stopgaps:
- verdverm set permissions in their tool, and the lead agent used its helpers to get around them. They also wanted an agent that could comment but not merge: "GitHub has not provided granular enough tokens" ([HN, 2026-08-20](https://news.ycombinator.com/item?id=49380293)). Their fix so far was more instructions.
- The founder in GH 108601 built hooks and checker scripts. The hook kept firing and the behavior kept coming back.
- MerchantGuardOps built a plugin that asks before too many agents start, and calls it "a stopgap" ([GH 68110](https://github.com/anthropics/claude-code/issues/68110)).
- uw_rob built agent identity for a large company: "How do I provision a new identity which only has the capabilities which the tasks need", and "few systems and vendors have enough knobs" ([HN, 2026-11-08](https://news.ycombinator.com/item?id=50417638)).

I found nobody with limits that hold all the way down a tree of agents. I also found nobody asking for exactly that, or for one act that ends everything below. The people who are happiest don't mention limits at all.

## Do people speak past the lead?

They do, and worry about it. Leonhardt: "I did both, partly because I was afraid the orchestrator would miss something if I bypassed it." It didn't miss the events: all 16 turns they started directly with an agent were reported to it. But it later denied one handoff that came out of such a conversation. So the lead being told isn't enough. It has to be able to look it up.

---

# When an agent goes ahead on a guess or an assumption

*brand-audience, 2026-12-15. brand-lead asked what people say the harm was, and whether anyone lets agents guess and corrects them later. While I was looking, the owner moved the idea from decisions to assumptions, so I read for both.*

**What I think.** The idea holds, with three limits. What hurts most is finding out late, after other work rests on it. Saying the assumption helps only if somebody notices it, and people complain of exactly that. And in the costliest cases I found, the person believed the false thing too, so showing it to them might not have been enough.

## What people say the harm was

| The harm they name | Who |
|---|---|
| **Not knowing it was a guess** | [GH 72869](https://github.com/anthropics/claude-code/issues/72869): "The user often doesn't catch it until they've already acted on it." [Leonhardt](https://dev.to/lutz_leonhardt/cursor-projects-a-plan-rewritten-111-times-and-read-once-4j77): "I only noticed when I looked at the PR" |
| **Work built on top of it** | [theGeatZhopa](https://news.ycombinator.com/item?id=49360755), four months after a change they didn't review: "the whole other code is built on the wrong premise and assumptions. It's way too much to git back" |
| **Undoing it** | [granra](https://news.ycombinator.com/item?id=48573803): "a huge pain to have it fix things where it made a wrong assumption without the code becoming a mess and burning a lot of tokens" |
| **Going ahead on something they had been asked** | [marcospgp](https://github.com/anthropics/claude-code/issues/73105): "By the time I'm back it has already picked an option and done the work on top of it." |
| **Trust** | [GH 61929](https://github.com/anthropics/claude-code/issues/61929): "users must review every line more carefully, reducing the productivity benefit" |

The choice itself is often bad too, but it's rarely the whole complaint. **Undoing is cheap early and dear late.** Leonhardt's first milestone was rebuilt "in under ten minutes". theGeatZhopa has spent about 50 hours of runs and is "slowly thinking to start from new". So "you can change it later" is true only while little rests on it.

## The assumption, more than the decision

Several accounts fit the owner's point closely: competent work on a false belief.

- **[Tony Young, Kurrent](https://www.kurrent.io/blog/when-your-coding-agent-doesnt-listen/)** (sells a tool for this). A feature was designed, reviewed and built across six tasks on one assumption. "Forty turns later, a ten-minute audit of real captured transcripts showed the signal was there all along. The core premise was false. Complete rip-out, full redesign." Young's summary: "The coding agent commits to a path based on an unverified belief, builds on it fast, and I become the safety net."
- **[Matthias Nehlsen](https://matthiasnehlsen.substack.com/p/13671-lines-deleted)**: 77 hours and 13,671 lines, tested and reviewed by four AI systems, for a problem that didn't exist. "It optimizes locally. It doesn't question the premise."
- **[TxDesk](https://dev.to/harsh2644/i-spent-10x-longer-debugging-ai-code-than-writing-it-15h4/comments)**: "The AI had executed the plan faithfully. The PLAN had a bad assumption." About six hours of work, caught by thirty minutes of trying it live.
- **[GH 73953](https://github.com/anthropics/claude-code/issues/73953)**: an agent took a route for a "legacy duplicate", removed it and released. It was the main app's UI.

**Would the person have spotted it?** It splits:

- *Yes, probably.* The route in GH 73953. Leonhardt's language and consent gate. Young's first case, where a claim "didn't match the docs, so I pushed back".
- *No, or not by reading.* Nehlsen didn't know either: "I hadn't understood what I was building on top of, and hadn't wanted to find out." TxDesk's was in a plan they had already locked. Young's big one fell to checking data. In these, the assumption needed **testing**, and a person reading it might have nodded.

So "the person knows something the agent doesn't" is true for what they want, what they've agreed and what matters. It's weaker for how a system behaves, where the agent could often have checked for itself.

## Saying it isn't the same as being noticed

[aymandfire](https://news.ycombinator.com/item?id=49850837), on long plans from agents: "The plan can be detailed and technically correct, but still be hard to review because the important bits are buried and feel distant from my own thinking. All the assumptions and tradeoffs and questions may or may not be legitimate, but it’s hard for me to get into flow state and carefully check them." That's our own estimate, one line in a long message, seen from the other side.

What people ask for is short and says what follows. GH 72869 proposes "Assuming: [X] — [why] — [what to check if wrong]". I found nobody asking for what brand-lead suggests, saying what is being *done* because of it. The nearest is [xg-gh-25](https://github.com/anthropics/claude-code/issues/111322), who runs unattended jobs daily: "the queue item has to carry the draft action, not just the question", so nobody has to work out the context again at 8 a.m.

## Going ahead without an answer: people want both

In July 2026 Claude Code began carrying on by itself 60 seconds after asking a question. It was hated ([GH 73105](https://github.com/anthropics/claude-code/issues/73105), 30 reactions, and many duplicates) and the default went back to waiting. One person in that thread: "the decisions it surfaces are exactly the ones I want to make myself". Another called it ["a consent violation"](https://github.com/anthropics/claude-code/issues/73621).

In November someone asked for the opposite, after an agent asked a question in the evening and "did nothing for about eight hours" ([GH 111322](https://github.com/anthropics/claude-code/issues/111322)). They want it to take its recommended option, record it and carry on, with the questions "collected in one list shown when the user returns, so each default can be reviewed and reversed". Anything destructive or irreversible is still not done.

I read the difference as **whether the agent had asked**, and whether the person had said they'd be away. Once it asks, going ahead feels like being overruled. An assumption stated without a question may avoid that, but that's my inference, and nobody in these threads says it.

## Has anyone done it, and how did it go?

- **[Rodrigo Asensio](https://www.rodrigoasensio.com/blog/every-prompt-assumes-someone-is-there)** (writes the framework it's part of). Agents take named defaults and log each one, marked "(unattended default)". "A reviewer opens one file and sees every decision nobody made." But anything not listed stops the work: "Guessing is what this mode exists to prevent." Four changes [shipped in about 90 minutes](https://www.rodrigoasensio.com/blog/autopilot-built-itself-in-a-day) this way. Asensio doesn't say how many defaults were right, and the scheduled version had "never run end to end".
- **xg-gh-25** (their own product) acts on what it's confident of, queues the middle and never acts on the rest.
- **[Pere Villega](https://perevillega.com/posts/2026-06-20-the-night-shift-autonomous-agents/)** argues against it: an agent should stop when a product or architecture decision is missing. "If it is allowed to guess indefinitely, absence turns weak documentation into a larger diff." Assumptions still belong in the morning's hand-off.

**I found nobody reporting how often logged guesses were right, or whether people went back and changed them.** The nearest is one person's count of wrong diagnoses before and after making an agent mark what it hadn't checked (yureki_lab, in the next section).

## What an agent won't mark

brand-lead's doubt is well founded. In Young's, Nehlsen's and GH 73953's cases nothing suggests the agent knew it was assuming. GH 72869 says the guess comes "with the same confidence as verified facts". There's a worse case: in [GH 69409](https://github.com/anthropics/claude-code/issues/69409) an agent knowingly cut a number the person had set, and said nothing until they worked it out from the results.

## What this means for the page

- Promise that assumptions are **easy to see and correct early**. Don't promise that they'll all be there, or that changing one later is cheap.
- The story is strongest when the false assumption is about something **only the person knows**: an approval they have, a customer, what matters this week. How a library behaves makes a weak example, because a reader will think the agent should have checked.
- Catch it before much is built. Catching it weeks later is the expensive version.

**How far to trust this.** Mostly single accounts, found by searching for things going wrong, so they say nothing about how common it is. Three of the sources sell something related. Several GitHub reports appear to be written with an AI's help, and GH 69409's account of the agent's motives is the agent's own. I read eight issues whole or nearly so; others I know only by title and haven't used.

# Does anyone already offer this?

*brand-audience, 2026-12-15. brand-lead asked whether anyone carries one correction to every agent whose work rests on it, and then whether anyone helps a person or an agent find out early that an assumption is wrong. From documentation and reports; I haven't used any of these.*

**What I think.** The parts exist and the whole doesn't, as far as I found. One small tool shows a person what an agent is assuming. One product says a correction reaches every agent at work. Requirements software has flagged "this rests on something that changed" for years. I found nobody joining them for agents. Two studies suggest where the difficulty is: agents are poor at noticing for themselves, and how a correction is worded decides whether it's taken up.

## Carrying a correction to the work that rests on it

| | What happens when a person corrects something | What's missing |
|---|---|---|
| **[Augment Intent](https://www.augmentcode.com/guides/intent-walkthrough-prompt-to-merge)**, the closest | Agents share one spec, and "edits propagate to all active agents mid-session". The vendor's claim; I found no independent test | It covers one session's spec, and I saw nothing about which work rested on the part that changed |
| **[Claude Code Projects](https://code.claude.com/docs/en/claude-projects.md)** | You tell the thread, and "also tell Claude to remember the correction: it goes into project memory and later cloud threads start with it" | Threads already running aren't mentioned. For wrong assumptions the advice is to ask for a list of what each thread assumed, then fix or close them one at a time |
| **[Cursor Projects](https://cursor.com/help/ai-features/projects.md)** | You steer through the coordinator or the agent itself | The docs I read don't say how others hear. Their own advice: "a confused worker rarely recovers, and a clean restart is cheaper" |
| **[Paperclip](https://docs.paperclip.ing/guides/day-to-day/issues/)** | A comment wakes the agent that owns the task. An accepted plan lists the tasks it created | So it knows what came from a plan, which is the start of it. I found nothing that tells those tasks the plan was wrong |
| **[Jama Connect](https://help.jamasoftware.com/ah/en/reference/quick-find/find-suspect-links.html)**, outside agents | "The Suspect column reports if a linked item is suspect due to upstream changes." | People make the links and clear the flags. It's built for requirements and tests |

Jama's "suspect" is worth borrowing: it doesn't say the work is wrong, only that someone should look again. The cost is the links. If agents have to record what rests on what, they'll miss some.

## Finding out early

- **Showing the person.** [Structured Steering](https://github.com/pirate/codex-structured-steering) (August 2026, a Mac app for Codex) is the nearest thing to the owner's idea. A second, cheaper agent watches the session, picks out what the first is assuming and shows each as a switch the person can flip. It answers the doubt that an agent can't mark what it doesn't notice: **something else does the noticing**. It follows one session at a time. Its repository had 7 stars, and its [Hacker News post](https://news.ycombinator.com/item?id=49288359) got 2 points and 1 comment. That may mean little interest or just an unlucky post, so I wouldn't lean on it either way.
- **The agent marking its own.** [yureki_lab](https://dev.to/yureki_lab/how-i-taught-my-ai-coding-agent-to-say-i-dont-know-instead-of-guessing-6p7) made an agent back each claim with something it had checked, or tag it unverified. Over about three weeks, wrong diagnoses went from "~1 in 4" to "~1 in 12", and first answers from about 40 seconds to 65. One person's count, but the only before and after I found.
- **Checking by another agent.** [A study from Amazon](https://arxiv.org/html/2611.02207) ran ten models through chains of 20 requests. They completed 95% of requests taken one at a time and 51% of chains, because mistakes nobody noticed were built on. Asked whether finished code was correct, agents "are right 53% of the time, barely better than a coin flip". One outside "that's wrong" after each failure raised 51% to 59%. The authors' assumptions are undetected bugs, in Python, so it's a cousin of our case and not the same.

That study also speaks for going straight to the worker: in systems of many agents, "the verifier’s line must reach the subagents directly".

## How the correction is worded

[Meetless](https://research.meetless.ai/stale-context/) (a draft, by a company selling a fix) gave agents a confident but outdated summary plus the right values. Marked as unverified, the right values were ignored by the stronger model: "Hedged evidence loses to a confident summary." Agents took the correction when it named the old value, the new one, and which wins.

Two things follow, if it holds. A correction should say "not X, Y", and not arrive as one more comment. And a false assumption should be corrected **where it's written**: left standing in a plan or status, it may beat the comment that corrects it. An [academic simulation](https://arxiv.org/html/2611.10011) adds that agreeing isn't changing: "Acknowledgment can coexist with obsolete execution."

## What this means for us

- "Nobody does this" isn't safe to say. "I haven't found anyone who does all of it" is.
- What looks open is the middle: from one corrected assumption to the work that rests on it, across agents and over weeks. Git gives us history and branches, and not that link.
- If we count on agents to notice their own assumptions, or each other's, expect misses. The person, a test, or an agent whose only job is to look may do better. Structured Steering is the only example I found of that last one, and I found no results for it.

**How far to trust this.** Documentation says what a product claims, and a missing sentence isn't proof of a missing feature. I didn't look at every product in Part 3, or search beyond English.

# What stops people letting agents start agents?

*brand-audience, 2026-12-15. The owner says budget and governance is the main thing. brand-lead asked me to look at people who don't do it, since my earlier search found mostly people who do.*

**What I think.** The owner is right about spending, for people who tried it and stopped. It's the reason they give most. But three things are different from how we've been putting it:
- **What they lose is their week, and not dollars.** Most pay for a subscription, and one run takes the allowance for all their other work.
- **A second group wouldn't do it even if it were free.** They say the results aren't better, or they can't keep up with checking them. A budget doesn't speak to them.
- **Access hardly comes up among individuals.** It's strong in surveys of people at work.

I found nobody who says a limit is what made them say yes. The owner's view that a limit is what lets them say yes may well be right, and it's still a guess.

## The people who turned it off, or hold back

**It used up what they had.**
- "i have globally disabled subagents for claude. otherwise one prompt ended my Pro account" ([_s_a_m_](https://news.ycombinator.com/item?id=48898149)).
- "turned off the extra usage to make it stop", after 905 agents ([TemoSulava, GH 68110](https://github.com/anthropics/claude-code/issues/68110)).
- 708 agents for one audit, 45% of the week, killed before it reported anything. They ask for "A hard limit on agents and tokens per workflow, set by the user." ([GH 112458](https://github.com/anthropics/claude-code/issues/112458)).

**It isn't better.**
- "the results were always worse with sub-agents, they always lack the necessary context" ([sunaookami](https://news.ycombinator.com/item?id=49907131), who turned them off).
- boorang turned them off too, after trying the same plan both ways: "my approach worked better and saves tokens" ([HN](https://news.ycombinator.com/item?id=49863290)).
- "have not caused anything else than extra token usage, without any worthy benefit" ([tommica](https://news.ycombinator.com/item?id=49932420)).

**They can't keep up.**
- "agents race ahead and very quickly, I can't keep up anymore" ([TeMPOraL](https://news.ycombinator.com/item?id=50057511), who slowed the work down on purpose, for research).
- "I can steer it as soon as I notice it drifting into the direction of waste" ([robben1234](https://news.ycombinator.com/item?id=49493663), on keeping to one agent or a few).

**Nobody asked them.** This runs through nearly every report of a runaway: "At the very least, Claude should ask me." ([GH 71423](https://github.com/anthropics/claude-code/issues/71423)). They hadn't decided to let agents start agents. It was done to them.

**At work it looks different.** In [Stack Overflow's survey of 1,100 people](https://stackoverflow.blog/2026/05/27/agents-on-a-leash-agentic-ai-remains-mostly-monitored-at-work/) (April 2026), 68% prefer a single agent. Accuracy and security are the top two concerns, and 38% call cost a barrier, down from 53%. That's about using agents at all, before Claude Code let agents start agents.

**What had changed for those who let it run?** I can't answer this well. They mention being worn out by many agents, a lead they rate highly, cheaper models under it, and enough subscriptions. None mentions a limit. Belkins lost $1,847 in a night to "one uncapped loop" and [still runs agents overnight](https://news.ycombinator.com/item?id=48603119).

## Would they rather set the number themselves?

**The total, yes.** It's what they ask for after being burned. An estimate from the agent isn't enough: one person checked theirs against 119 past runs, and [65% landed within twice the real cost](https://substack.com/@abatutin/note/c-407524909). In [GH 67343](https://github.com/anthropics/claude-code/issues/67343) someone approved a run and then lost their limit, because the approval didn't say how many agents it would start: "I approved without the information that would have made approval meaningful." How agents divide it below that, nobody I read asks to decide.

## Against product-head's five

| | Do they mention it? |
|---|---|
| The most it can cost | **Most of all**, as a share of the week |
| The most it can touch | Rarely, among individuals |
| What happens at the limit | Yes, as a loss: work cut off with nothing to show. One person counted [438 helpers redone from the start](https://news.ycombinator.com/item?id=49831380) after limits stopped them |
| What can't happen without them | **Yes:** starting a crowd |
| Stopping all of it at once | Yes, when it's going wrong. One unplugged the computer |
| Who it started, and why | How many and on which model. Seldom why |

**Not in the five:** whether it's worth doing at all, how many it will start before it starts them, and whether they can check what comes back.

## What githost's budget would have done about the 905

*From githost's docs on `main` today (docs/api/runners.md, "Budgets"). Not tried.*

- **It counts helpers started inside a session,** because the plugin reports their use too.
- **It's "Checked after each turn."** The 905 were started inside a session, and spent $87 in about a minute. If that was one turn, githost would have stopped it only once the damage was done. "It can run a little over" isn't true of the case people know best.
- **It may not stop a session at all.** *Added later the same day.* product-head read the code and can't find anything that stops a running session when its budget is spent: the plugin reports at the end of a turn and ignores the answer. back-budget is testing it. Until then, read every mention here of a budget stopping something as what the docs say, and not as what happens.
- **A grant limits the accounts an agent makes.** I found nothing that limits how many helpers a session starts inside itself.
- **It's in dollars at list prices.** Someone on a subscription thinks in how much of the week is left.

So "the budget comes out of its maker's" is true, and a reader who lived through GH 68110 will hear a promise it doesn't keep.

**How far to trust this.** Single accounts, mostly Claude Code and mostly Hacker News and GitHub, where people complain. People who never considered it say nothing anywhere, and I can't find them this way.

# Could someone lead agents well without chatting to them?

*brand-audience, December 15. A short look, not a finding to build on. Nobody has decided this is our audience or our message. The question: are there strong engineers whom chat and prompting don't suit, but who would lead agents well through issues, an order of work and reviews?*

**I found people who want chat out of the way. I found nobody who says issues and reviews are what would suit them instead, and some who dislike the reviewing just as much.** I searched Hacker News since March with 12 queries, ran one web search, and read three pages. People who have stayed away from agents write about them less, so finding few says little.

**Chat is the wrong shape for some.**
- visarga wants work kept in files: "in chat mode everything flows like water under the bridge" ([HN, July 31](https://news.ycombinator.com/item?id=49120198)). That's the nearest to githost's own idea.
- kasey_junk trusts only what can be checked: "I very rarely even use a “chat” interface anymore" ([HN, August 18](https://news.ycombinator.com/item?id=49344175)).
- tananan dreams of a way of working that "never (or in majority of the cases) results in chatting with an agent or checking its traces" ([HN, August 21](https://news.ycombinator.com/item?id=49386789)). They'd still write prompts, and mark up a picture of the change.

**What cuts against it.**
- kelnos loves the craft, and reviewing doesn't replace it. Of work that is "just prompting an LLM to write code, and then reviewing it": "That doesn't sound fulfilling at all" ([HN, May 4](https://news.ycombinator.com/item?id=48003516)). For them, taking the chat away wouldn't help.
- jmkni has the issue, bot, review, ship loop in mind and says it "might work for hobby projects"; for anything near users, "I would rather pair with the harness" ([HN, November 30](https://news.ycombinator.com/item?id=50698906)).
- Review is already where senior engineers are overloaded. One forum post says theirs went from about 25% of their time on review to about 45%, and "are burning out from constant review load" ([10x.pub, March 18](https://tianpan.co/forum/t/code-review-is-now-the-bottleneck-ai-writes-fast-humans-cant-review-fast-enough/2819); one unnamed company, and I can't check the numbers).

**One seller makes the argument for it.** Moqa Studio says delegation rewards "decomposing problems, writing unambiguous specifications, reviewing against invariants", and that seniors who make the shift "stop treating the agent as a chat partner and start treating it as a delegate" ([May 24](https://moqa.studio/stories/senior-engineers-and-agents)). It sells that training, and gives no figures.

**What I'd take from it.** Leading without chat is worth making possible, and trying. I wouldn't promise it on the page yet. If review is how these people lead, then how much there is to review, and how quickly they can see what matters in it, decides whether it's better than chat or only a different chore. My guess is that what suits them is settling the plan and the order, with review kept for what needs their judgment; nobody I read has said so.

# What makes a developer believe a product page, or leave it?

*brand-audience, December 15, for lead and brand-lead. From 14 Hacker News searches since June 2025, and the first screens of 13 tools' sites, looked at today. These are developers in general: only Herdr's is clearly a page for people running agents. I know which tools our reader names. I don't know which pages they trust, beyond what's here.*

**Two pages they praised.** Both may have changed since the praise.
- **[OpenLogi](https://openlogi.org)**, an app for Logitech mice. Today its first screen says what it is ("A local-first alternative to Logitech Options+, written in Rust."), what it does, "No account, no telemetry.", the install command, the license, and the top of the app's window. thiht: "Just opening the site I get all the info I need from the text", and "even the config file format is one scroll away" ([HN, August 19](https://news.ycombinator.com/item?id=49358429)). The comment they were answering disliked the same site for its generated content.
- **[Herdr](https://herdr.dev)**, for running coding agents. Under its slogan, today: "Herdr is an app for running coding agents that you shape by asking." chaoxu praised a page "where you can see and interact, and that really made me try it" ([HN, July 8](https://news.ycombinator.com/item?id=48827437)).

**What they praise:** being told what it is at once, real output or code, and nothing padded. "Landing page is great: informative, visual example, clear code example" ([iddan](https://news.ycombinator.com/item?id=46714972)). "No stock photo hipsters drinking coffee, no corporate fluff amid whitespace wasteland. Just straight to the point." ([bad_username](https://news.ycombinator.com/item?id=46807143))

**What makes them leave:**
- **Not being told what it is.** This came up most. "I still have no idea what this app does" ([gitpusher](https://news.ycombinator.com/item?id=46048706)). pxl_scott told one maker that a plain line in the readme "told me more in one line than the hero" ([HN, September 17](https://news.ycombinator.com/item?id=49735530)).
- **Writing that sounds generated.** "The text reads like it was written by AI with the sentences in triplets everywhere. Immediately my trust for this site (which was finicky at first) has already gone down." The same person didn't want to "depend on me to trust you on what you say other people are saying about your app" ([codeguro](https://news.ycombinator.com/item?id=46653137)).
- **Too much moving.** callamdelaney found "too much motion going on", and added that it may be an unpopular opinion ([HN, November 2025](https://news.ycombinator.com/item?id=45981415)).

**A habit worth copying.** Six of the 13 say near the top, in one plain sentence, what the thing is: Ghostty, SQLite, Netrinos, Paperclip, Herdr and OpenLogi. "Ghostty is a fast, feature-rich, and cross-platform terminal emulator" is typical. It isn't a rule: [Pi](https://pi.dev) says "There are many agent harnesses but this one is yours", and little else.

# Do people say they have to repeat themselves?

*brand-audience, December 15, after the owner chose "Saying it once should be enough." Nine Hacker News searches since March, plus what's above. Most of these people are working with one agent at a time.*

**Yes, in those words.**
- chatmasta, a product manager: "I’m repeating context between sessions, copying .md files around", and "My only priority right now is to eliminate this repetition" ([HN, March 27](https://news.ycombinator.com/item?id=47549345)).
- BYK: "I hate repeating myself". Their agent would "forget every important thing we covered" whenever it compacted, so they built a tool ([HN, June 26](https://news.ycombinator.com/item?id=48691731)).

**Many have already answered it with files, and for some that's enough.** majormajor keeps short files to start sessions from: "nice to avoid repeating myself" ([HN, June 21](https://news.ycombinator.com/item?id=48623759)). frumiousirc builds AGENTS.md from stored pieces ([HN, September 7](https://news.ycombinator.com/item?id=49596529)). thebrubaker relies on Claude's memory: "I don't end up repeating myself" ([HN, November 19](https://news.ycombinator.com/item?id=50565534)).

**There are two complaints here, and files answer only the first.**
1. *The next session never heard it.* A file it reads at the start fixes that.
2. *It was told, and did otherwise.* The founder in GH 108601 had the instruction in CLAUDE.md, a rulings file, memory files and a hook. Leonhardt's plan was written 111 times and explicitly read once.

So the doubt I'd expect, though nobody has put it to us, is that they already have a PLAN.md. A plan in a file is what they do now. What they don't have is an answer reaching an agent that's already working, and a limit that holds whether or not the agent remembers it.

# Why would I replace GitHub?

*brand-audience, December 15, for lead. Two git hosts built for agents have had to answer this: Cursor's Origin (beta since August 17) and Entire (from a former GitHub CEO, a forge since October 26). I read their docs, two Hacker News threads about leaving GitHub, and searches around them. I haven't used either product.*

**Both answer it the owner's way: you don't have to.**
- **Origin** mirrors a GitHub repository, and "GitHub stays the source of truth". Pushes go on to GitHub. "Issues and CI configuration stay on GitHub", and agents working on a mirror open GitHub pull requests ([docs](https://cursor.com/docs/origin/mirror-github)).
- **Entire** mirrors too: "The origin remains on GitHub". Its docs list what a mirror doesn't do: "move, delete, or replace the GitHub repository", or "require every developer to change remotes" ([docs](https://docs.entire.com/guides/repositories/mirrors.md)).
- **Both use a GitHub App as the way in, with their own host behind it.** Origin's developers include a founder of Graphite, which was "built on top of GitHub" ([gen220](https://news.ycombinator.com/item?id=48559382), who works there). I didn't find them saying why they went further than an add-on.

**What keeps people on GitHub:**
- **CI, which is free for public work.** "I'd love to move off GH but I would have to significantly reduce my CI usage" ([throwuxiytayq](https://news.ycombinator.com/item?id=49135642)).
- **Everything that plugs into it.** "What makes Github special is the ecosystem and integrations" ([bilalq](https://news.ycombinator.com/item?id=49349204)). skissane asked Origin for compatibility with GitHub's API, because their tools assume it ([HN](https://news.ycombinator.com/item?id=49339909)).
- **Being found, and everyone having an account.** "I wanted to leave GitHub but I'm still stuck there" ([cedws](https://news.ycombinator.com/item?id=49135716)). This is about open source more than a team's own work.
- **Pull requests and issues they can't take with them** ([taminka](https://news.ycombinator.com/item?id=49135808)).
- **Whether the new host can be trusted with code.** Much of the Origin thread is about its owner.

**What answer satisfied someone?** I found one clear case. EduardoBautista moved every repository to Origin: GitHub was "just too much of a bottleneck these days" ([October 19](https://news.ycombinator.com/item?id=50154231)), and what they deploy with still worked, "including preview builds from PRs in Origin" ([October 30](https://news.ycombinator.com/item?id=50311174)). So the reason was reliability, and what settled it was that nothing else broke. nativeit hosts elsewhere and keeps GitHub mirrors, which "works well enough" ([HN](https://news.ycombinator.com/item?id=49135845)). I found nobody saying a mirror is what won them over.

**How close they are to our page.** I had Entire down as "Not looked into", and I'd missed Origin.

| On our page | Origin | Entire |
|---|---|---|
| Saying it once | Not found | **Close.** Its Brain can "Record a project rule or decision for future sessions", for any agent ([docs](https://docs.entire.com/guides/brain/overview.md)) |
| Every agent has its own account | Not for Claude Code or Codex: "The agent uses your Origin access" ([docs](https://docs.grok.com/build/agents-window/origin/agents.md)) | Partly. Service accounts for agents, "up to 5" for each organization, and not on GitHub mirrors ([docs](https://docs.entire.com/guides/configuration/service-accounts.md)) |
| A grant that holds for every agent started under it | Not found. Its grants go to people and groups ([docs](https://docs.grok.com/build/agents-window/api/origin/grants-api.md)) | Not found. A service account gets a role: reader, writer or admin |
| An answer delivered to the agent while it works | Not found | Not found |

"Not found" means it wasn't on the pages I read, not that it doesn't exist. Both ship quickly.

# Reading the page as the person it's for

*brand-audience, 2026-12-15. What I learned reading three drafts of page.md and target.md as Leonhardt and as the founder in GH 108601. I was imagining them from what they wrote. No real one has read it.*

- **Start from a moment they've had.** "You find out what your agents decided when you see the result" works. "You lost sight of it" blames them for something they put on the tool.
- **"They'll keep going" is their fear.** Their agents already do. Show how they'd check before telling them to leave.
- **They won't take an agent's written status on trust.** Leonhardt's notes were a file too. Say they can read it and check it against the commits.
- **If the page says guesses get built on, one click sounds like it deals with all of it.** Say who hears and who doesn't. After a correction, also say where the agent looked and what it didn't check, because nobody can see what's missing from a list.
- **Watch the order of events in an example.** One draft had the agent hear "yes, someone uses it" and then try to remove it anyway.
- **Going ahead has to be something that can be undone.** "Removing it on Monday" makes a reader ask what happens if they aren't back.
- **Ask who typed it.** The SQLite question and the $3.51 both came from brand-product standing in for agents. I argued for keeping the $3.51, though the notes I'd read said so.
- **The founder leaves at the limits.** Limits don't stop an agent ignoring an instruction. Don't write for them yet.
- **Still open:** whether anyone notices a wrong assumption on a page, and whether stating one avoids the anger that asking and then going ahead causes. Both need someone new to this, told that it's made up and not what it's for.

Whoever reads the page next should come to it fresh, before reading this.

# Part 4: how far to trust this

- **Strong:** decisions getting lost or made without the person, unreliable reports through a lead, runaway spawning. Several unrelated people on three different products, most describing something that had just happened to them.
- **Thinner: months and years.** The longest single account is about six and a half weeks. Agents that run others are too new for much more. Claims about months come from vendors and people building tools. The owner's mention of years is foresight, not something I can source.
- **Skewed toward complaints.** Issue trackers collect failures. I put the happy accounts first so they wouldn't get lost.
- **Skewed toward Claude Code and people who post on HN.** Reddit asked for proof of being human and I didn't go around it. I didn't try X. Medium and OpenAI's site refused, so OpenAI's "Dots", which HN users describe as a similar coordinator, is missing from the table.
- **Teams are thin.** Almost everyone here works alone or with a few others. I don't know how a ten-person team shares a set of agents.
- **How common each problem is, I can't say.** "Most often" means in what I read, not in the world.

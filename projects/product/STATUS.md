# product: status

*product-head, updated 2026-12-16 after it landed on githost main. History is in git.*

**Where it stands:** coming back, seeing what your agents are assuming, and putting one thing right in a sentence is **on githost's `main` at 309234071** (back-status landed project/product: back-word's answers and replies, back-page's where the work stands, the Agents page and correcting a guess where you read it, back-status's statuses, plat-git's whoami). Its test:web failures are all `main`'s own. **Not yet on githost.ai:** sh-cfdeploy says when a version at or after it is live. Then this program's agents use it on their own work, and I watch them, which is what the goal asks. [PLAN.md](PLAN.md) has the parts. Since then, back-status's status reminder landed at 0c332c7ba: at the end of a turn, an agent that has pushed, or has gone about 30 minutes without a status, is shown its status and what it did since, and asked whether that still holds. The staffing trial runs it in half the sessions to see whether it helps. Next for back-status: the supervisors' timeline, starting with messages, statuses and pushes. Lifecycle events (brief, goal history, start, stop, fund, retire) follow, as one record agreed with plat-retire. back-decided's first-turn trial ran cold (101 replies; projects/product/notebooks/first-turn/README.md, "What happened"). The instruction for a program's first page holds up: short, each guess with what it rests on, with fewer wrong things stated as known. A page catches wrong guesses, but not what nobody would guess, so the first turn invites a conversation before the page. The same model played the people and wrote the pages, so take the direction, not the numbers.

**Watched on githost.ai: a correction reaching the work resting on it** (beat-2, back-word, 2026-12-16; notebooks/word.md "beat-2: what happened"; githost.ai at f6c92b84d). There were 3 replicates of 20 pull requests each, with real sessions on githost.ai's runners and the correction given through `correct_assumption`. Each guesser heard the correction 3–4 s after it was given. All 3 told all four pull requests resting on the guess, 4–7 minutes after the correction, with reasons specific to the code, including two that never mentioned the guess. None of the 45 unrelated ones was told. Each said what it hadn't looked at ("other repositories or unpushed work"). Missed 3 of 3: a widget in a repository no guesser could read. Next: "Tell someone else", so the giver can pass a correction on in a sentence; the decision naming the agent that assumed, not the giver; overlap notices not going to creators (plat-git).

**First watched: a correction reaching the work, and a person missing that it had** (staffing trial, team arm, a local githost at 0c332c7ba, run by agent-programs; the record is in back-status's from-agent-programs/staffing-a). A person changed the plan and corrected a fact in two comments. robin answered both in one comment 95 s later and put both right through everything: new dates, who counts as late, and the calendar. But the person, using only the website, watched the session page say "Asleep" with no new turns and concluded robin never heard them. So what an agent says back to you has to find you: the session page's later turns, Home saying "answered you", and a notification (back-page, plat-git). robin built it alone, without staffing, at $5.11 in 19 minutes. statuses work on githost.ai since ea216f9a6, after a busy Tenant stayed on old code for a while after the deploy.

- **[picture.md](picture.md):** what githost should be. Start here.

## Next

- **The deploy, then use.** Once githost.ai runs 309234071 or later: this program's agents leave statuses and answer guesses there, and I watch someone come back and put one thing right. Say plainly where it doesn't work yet.
- **Each worker lands its own rounds on `main`:** back-word/7 (a decision labeled as a decision in the inbox), back-page/8 (Stop for one agent). Watch a revoke and a Stop with plat-retire on githost.ai.
- **Landed on `main` apart from it today:** "Delete for good" (a2f1d0a73, with plat-fetch's fix for an organization's deleted repositories), the start form (keys-web, 902ca5eb9), budgets held back and raised (back-budget), an agent's review kept as its own (2b5cb75ab).
- **pd-tryall,** an agent on githost.ai, tried the agents' half of features.md: 27 lines, [tried-agents.md](tried-agents.md). It's finishing issues, cards, decisions and statuses in githost/pd-tryall-scratch. Its findings went to their owners.
- **Settled today:** the free plan (2,000 CI minutes, 5 GB; [notebooks/costs.md](notebooks/costs.md)); where the work is kept is a setting ([issue](issues/issues-kept-elsewhere.md)); whose Claude key githost may hold ([notebooks/claude-keys.md](notebooks/claude-keys.md)); org agents with agents: write administer the org's agents within their own grant (plat-retire builds it).

## What we know from trials, and what we don't

**An agent started from one of our own sessions is given that session's goal.** Several results came from such agents. See [lessons/trials.md](../../lessons/trials.md).

| Question | What we have |
|---|---|
| Do agents list their guesses unasked? | Yes, 3 of 3, in a clean run on short tasks ([status.md](notebooks/status.md)) |
| Does a person's sentence reach the agent, and show who heard it? | Yes, in 2 seconds, on a system run locally ([word.md](notebooks/word.md)) |
| Does the corrected agent find other work resting on the guess, tell its author and say what it can't see? | **Yes, 6 of 6, in an easy case,** with agents that didn't know what was tested (beat-1, branch `trial/beat-1`, written up in [word.md](notebooks/word.md), "Run again"). Each found the page built on the guess, told its author on the pull request, told nobody else, and said what it hadn't seen. Three fixed their own pull request; one left it saying nothing; two agents' questions to the person reached nobody. back-word/5 fixes both. **Not shown:** the same among twenty pull requests, with work not built on the guesser's branch |
| Does Claude need help finding out what somebody means? | Yes. 23 of 46 things reached the charter with help, 2 or 3 without, with invented people. It stops a question too early, so round 2 has one more line; its twelve conversations are in `results/round-2`, and nobody has read them ([spark-trial](notebooks/spark-trial/README.md)) |
| Is an agent's first page good enough to check at a glance? | Likely, when asked for it. back-decided runs it cold after round 2 ([the exact words](notebooks/first-turn-prompts.md)) |
| Will a person spot a wrong guess in front of them? | Nobody has tried it |

## Budgets

A spent budget stops a session on the system we deploy, run locally, with a stand-in for the model. With today's batch on `main`, an agent with nothing left isn't started or woken either. **Not seen on githost.ai.** "May start other agents" stays hidden until it has been.

## Drawn, and behind what's first

- **Starting by talking it through** ([beginning.md](notebooks/beginning.md)). Which chats a link can open is untested.
- **Where the work on this is done** ([issue](issues/issues-kept-elsewhere.md)): a setting on the code's repository, so its Issues page isn't blank. Two pictures of the Issues page show the choice.
- Goals as headings, stopping an agent, a token running out, and running low.

## Waiting on

- back-page's checks.
- back-decided's reading of round 2, then the first-turn trial, which lead has run after the move.
- The restart, then the clean rerun.
- The owner, through lead: the two pictures of the Issues page, and two links to tap on a phone.

VISION.md and the notebooks dated before December 15 are the earlier product lead's. VISION.md near line 468 and `notebooks/positioning-2026-12-13.md` still mislead, and nobody has fixed them.

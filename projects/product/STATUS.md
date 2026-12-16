# product: status

*product-head, updated 2026-12-16 after /15 landed on the shared branch. History is in git.*

**Where it stands:** coming back, seeing what your agents are assuming, and putting one thing right in a sentence is built, on branches. It isn't on githost's `main`, so it isn't on githost.ai and this program's agents aren't using it. What's left before `main` is taking four branches in order and merging today's large batch. [PLAN.md](PLAN.md) has the parts and the order.

- **[picture.md](picture.md):** what githost should be. Start here.

## Taking the branches, in this order

githost's `project/product` is at 8936dd7f5: back-word/2, back-page/4 and back-word/4, brought together with `main` at 1ba0c6636 by back-status/15. Every suite ran on GitHub, and each failure was compared by name with `main`'s own run: nothing new. Home makes 12 calls, which grows with what happened while you were away, by design (back-page/5 sets its ceiling to 20 with the reason). The revoke page makes 14, or 16 with more data; `main` makes 16. back-status is tracing which calls they are.

1. **back-status/16:** 8936dd7f5, plus back-page/5 (085a4e4e3: Home's ceiling, the organization page's own agents' words, the Agents page's headings lined up) and back-word/5 (fb700dc85: a reply reaches whoever gave the answer, with its questions first, and you can tell your own pull request). The same suites, by name.
2. **`proposal/plat-git/whoami-1`:** plat-git merges again and adds `answered`.

Then one request to `main`, and the deploy. Agent containers and keys-web's pages come on at that deploy (lead, 2026-12-16: what we build is switched on and used).

Apart from the branch: "Delete for good" (back-page/6, 39edce6be) went to lead for `main` by itself. An organization's owner gets a 404 restoring or purging that organization's deleted repository, on `main` today. plat-fetch is fixing it.
After those: "Delete for good…", then the New agent form (back-page), and "Tell someone else" on an answer's page (back-word).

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

- **Starting by talking it through** ([beginning.md](notebooks/beginning.md)). The owner loves the two buttons. Which chats a link can open is untested.
- **Where the work on this is done** ([issue](issues/issues-kept-elsewhere.md)): a setting on the code's repository, so its Issues page isn't blank. The owner leans toward a setting, and is being shown two pictures.
- Goals as headings, stopping an agent, a token running out, and running low.

## Waiting on

- back-page's checks.
- back-decided's reading of round 2, then the first-turn trial, which lead has run after the move.
- The restart, then the clean rerun.
- The owner, through lead: the two pictures of the Issues page, and two links to tap on a phone.

VISION.md and the notebooks dated before December 15 are the earlier product lead's. VISION.md near line 468 and `notebooks/positioning-2026-12-13.md` still mislead, and nobody has fixed them.

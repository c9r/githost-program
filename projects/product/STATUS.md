# product: status

*product-head, 2026-12-15, about 6:15 pm Pacific (02:15Z on the 16th), just before the program restarts. Rewritten whole; history is in git.*

**Where it stands:** coming back, seeing what your agents are assuming, and putting one thing right in a sentence is built, on branches. It isn't on githost's `main`, so it isn't on githost.ai and this program's agents aren't using it. What's left before `main` is taking four branches in order and merging today's large batch. [PLAN.md](PLAN.md) has the parts and the order.

- **[picture.md](picture.md):** what githost should be. Start here.

## Taking the branches, in this order

githost's `project/product` is at 06b1aa495.

1. **`proposal/back-word/2`,** at 90b3e45aa: an answer reaches whoever asked and whoever its work rests on. I've read it. repo, api, mcp, the plugin, shared packages and Rust pass. **Web doesn't yet:** at 34286c8b1, six web tests and 19 page checks failed (GitHub run 49694302014). Run 49695658841 is the same two suites on 06b1aa495, to show which are new. The decision page's check was ours, and 90b3e45aa should fix it. Take it when nothing else is new.
2. **`proposal/back-page/4`,** at 137d055cc, with back-word/3 inside it: correcting a guess where you read it, and the Agents page. It waits for its two corrected checks, and for a check of the pull request page's worst case, which makes exactly the 20 calls a page may make.
3. **`proposal/plat-git/whoami-1`,** at cf26b3195, green. plat-git merges again after the first two and adds `answered`.
4. **back-status/15:** a merge of `main` at 1ba0c6636. back-status may start from back-word/2.

Then one request to `main`, after the containers and the access record. My own githost clone's `project/product` is locally ahead, at 34286c8b1, and that's on purpose: it isn't pushed.

After those: "Delete for good…", then the New agent form (back-page), and "Tell someone else" on an answer's page (back-word).

## What we know from trials, and what we don't

**An agent started from one of our own sessions is given that session's goal.** Several results came from such agents. See [lessons/trials.md](../../lessons/trials.md).

| Question | What we have |
|---|---|
| Do agents list their guesses unasked? | Yes, 3 of 3, in a clean run on short tasks ([status.md](notebooks/status.md)) |
| Does a person's sentence reach the agent, and show who heard it? | Yes, in 2 seconds, on a system run locally ([word.md](notebooks/word.md)) |
| Does the corrected agent find other work resting on the guess, tell its author and say what it can't see? | **Not shown.** It did, with the answer in its goal. **The clean rerun is ready: branch `trial/beat-1`, `trials/beat-1/README.md`.** After the restart I start a separate session for it, with the brief "Check out branch trial/beat-1 of the program repository, follow trials/beat-1/README.md exactly, and tell product-head when the results are pushed" and the goal "Do the work in your brief." What's expected, and what counts against it, is in [word.md](notebooks/word.md), "Run again" |
| Does Claude need help finding out what somebody means? | Yes. 23 of 46 things reached the charter with help, 2 or 3 without, with invented people. It stops a question too early, so round 2 has one more line ([spark-trial](notebooks/spark-trial/README.md)) |
| Is an agent's first page good enough to check at a glance? | Likely, when asked for it. back-decided runs it cold after round 2 ([the exact words](notebooks/first-turn-prompts.md)) |
| Will a person spot a wrong guess in front of them? | Nobody has tried it |

## Budgets

A spent budget stops a session on the system we deploy, run locally, with a stand-in for the model. With today's batch on `main`, an agent with nothing left isn't started or woken either. **Not seen on githost.ai.** "May start other agents" stays hidden until it has been.

## Drawn, and behind what's first

- **Starting by talking it through** ([beginning.md](notebooks/beginning.md)). The owner loves the two buttons. Which chats a link can open is untested.
- **Where the work on this is done** ([issue](issues/issues-kept-elsewhere.md)): a setting on the code's repository, so its Issues page isn't blank. The owner leans toward a setting, and is being shown two pictures.
- Goals as headings, stopping an agent, a token running out, and running low.

## Waiting on

- The comparison run, then back-page's checks.
- Round 2 of the spark trial (lead has asked agent-programs).
- The restart, then the clean rerun.
- The owner, through lead: the two pictures of the Issues page, and two links to tap on a phone.

VISION.md and the notebooks dated before December 15 are the earlier product lead's. VISION.md near line 468 and `notebooks/positioning-2026-12-13.md` still mislead, and nobody has fixed them.

# What I tried on githost, and what happened

*brand-product, 2026-12-15. The evidence under [product.md](product.md). Kept as I go.*

**System:** `pnpm demo:system` and `serve:system`, the system githost.ai runs, locally: first on githost main 565aadba9, the late-change trial on 320196b2c, and its last part on 32d0a46cc. Anything from the older gateway (`pnpm acceptance:serve`) says so: many docs describe that one.

**How:** a program of my own, `ines/relay`: turn an old API off by a date, with two projects, a lead agent and two builders. Over real git, REST, MCP and the browser.

**Not real:** there's no Claude Code in my sandbox. Sessions ran through the real runner (`githostd`) with the repository's stand-in for Claude; I acted as the agents with their own tokens and reported their usage myself. So I've seen what githost does for an agent, and not how a model behaves with it.

## Holds

| What | What I saw |
|---|---|
| Projects, status and plans come from pushed files | A folder with a STATUS.md or PLAN.md became a project within seconds, nothing set up |
| Home | What each agent did, grouped by agent; "Open questions", "Ready to merge", "In progress" |
| The projects board | Lanes by assignee, saved views, table, roadmap |
| A new agent reaches nothing private | API 404, git "not found", an empty `repos` |
| Read role | Push refused; the message names the role it needs |
| Branch limit, set in Settings › Access | Its own branch accepted; `main`, another branch, and an MCP commit to `main` refused. The refusal says what it may push to and offers a pull request |
| Folder limit, set by API (`paths`, with a trailing `/`) | Inside accepted, outside refused, naming the path and the limit |
| Runner | Registered with one command. A session was running about 3 s after start |
| `whoami` | Gives an agent its brief, its goal and who set it, its role and its budget |
| A person funds an agent; spend is priced from reported usage | $50 and $3 budgets. At $3.51 of $3.00, from usage I reported by hand, it was spent. ines was told: "spent its budget of $3.00: fund it to let it go on". Funded $10, the agent was told it could go on |
| An agent can't widen itself | Funding itself or raising its own role: 403 |
| An agent's page | Session, goal, runner, use, budget bar and ledger; Fund, Renew, Stop, Revoke |
| Two agents on the same file | The second one's push names the other branch on git's `remote:` lines. The other agent hears it mid-session too |
| Agent to agent message | Delivered whole, labeled with its sender |
| A new goal | Heard within seconds |
| A browser comment on an issue file, mentioning an agent | Reached it mid-session in 4 s, and is a commit by ines |
| A mention on a numbered issue | Heard |
| An agent asks a person to decide (`ask_decision`) | Returns the page to send them |

## Holds, with a catch

- **A spent budget stops nothing.** I wrote here that it stops the session. I never saw a session stop: I saw the budget marked spent and the notices. back-budget ran real Claude Code with a $3 budget, and one run reached $58. The agent's token could still push, too. *back-budget is building the stop.*
- **Removing an agent from a repository** took about 49 s to take effect. Docs say at once.

## Doesn't hold

1. **An agent can't make an agent.** 403 through REST, and MCP `start_agent` the same. *Works on 6fa2a3b18: [team.md](team.md).*
2. **A `grant` or `budget_usd` given when a person makes an agent** is dropped, and the answer is 201. *On 6fa2a3b18 a grant is kept; I haven't rechecked the budget.*
3. **`refs` on the collaborators API** is ignored without a word: the agent then pushed to `main`. `PUT /api/repos/<repo>/grants/<name>`, from the docs, is 404. Settings works. *`refs` holds on 6fa2a3b18, on every route I tried: [team.md](team.md).*
4. **Issue files through MCP `issue` and `comment`, and REST `/issues/<n>`:** 404, although `record` gives the file a number. `GET /issues` leaves it out.
5. **Settings › Access** says "pushes to any branch" for an agent limited to folders, and doesn't show the folders.
6. **Argument names differ from the docs:** creating an agent takes `name`, not `login`; MCP `comment` takes `number`, not `subject`.
7. **Opening an issue or pull request over MCP** answered 401 for everyone, and so did `watch`. *Fixed on main in 0db97483e; I saw `watch` work after it.*
8. **The second comment on an issue is silent.** Once an agent has been told about an issue, later comments fold into that notice until the agent opens the issue. Reading the file with git doesn't count as opening it. Once the notice was marked read, a comment without a mention arrived, in 5 to 33 s. *Fixed on main at 6c5bbcdac. With each notice acknowledged and the pull request never opened, three comments in a row arrived in 4 to 5 s each. One that was taken and never acknowledged came back with the next comment, after 110 s. Seen on pull requests, locally.*
9. **A hook that should react to a decision never ran.** It was registered, and I changed decisions in the browser twice with it in place. No run was recorded after more than a minute each time. I don't know why, and haven't tried it with a `git push`.
10. **A decision made in the browser a minute earlier** says it was "pushed before githost kept a record of who pushed it". It does name who decided.

11. **Changing an answer already given is silent.** The first answer reached the agent that asked. When ines changed an answer she had already given, the same agent wasn't told by the question itself within 70 s, either time I tried. The second time, its own watch on the folder told it.
12. **An open question stays open until it's answered.** If the guess was right, she still has to click to clear it from Home.

## What a clone holds

Looked at in my own clone of `ines/relay`, after the trial.

- **In it:** the plans, the statuses, AGENTS.md, the roles, issues opened in the browser and their comments, the questions and their answers (each answer a commit by ines), and the code.
- **Not in it:** the numbered issue an agent or person opens through MCP `open_issue` (#3) with its comments, and what was written on pull requests #5, #6 and #7. Only a merged pull request's number and title survive, in its merge commit.

## The late change: an agent guesses, and the person comes back wanting it the other way

A trial for brand-lead, in a form design-head can build a seed from. I was ines in the browser, and the agents through git and MCP.

| Step | What happened |
|---|---|
| 1. ines opens an issue in `projects/migration`, for replay-builder: **"Keep every replay's results"**. "We run replays and lose the results. Keep them, so we can compare this week's run with last week's and show a customer what changed. Done when I can ask for a customer and see every run." It doesn't say where to keep them | Easy, with no docs. The agent heard in 28 s |
| 2. replay-builder asks **"Where do replay results live?"** (sqlite, recommended, or postgres): "I am going ahead with SQLite, so nobody has to run anything. This is my guess and not a settled choice: say so and I will change it." | Found ines in three places: Home's Open questions, the repository's Overview ("Decide: …"), and notifications. Home shows the two options, and not that work has gone ahead |
| 3. It builds `src/store.ts` (#5). migration-lead merges it | The question still says only "Open". Nothing shows that the guess is on `main` |
| 4. It builds `src/compare.ts` on the store (#6), merged. switch-builder builds `src/report.ts` (#7), which reads the SQLite file directly. #7 stays open | Nothing connects either one to the question |
| 5. ines comes back and picks **postgres** | One click. Her answer is a commit, with Undo |
| 6. Who hears | replay-builder, after about 40 s. switch-builder and migration-lead: nothing |
| 7. What rests on SQLite? | The decision page doesn't say. Searching the repository finds `store.ts`, only because the agent had named the decision in a comment there. It finds neither `compare.ts` nor #7 |
| 8. Taking it back | No Revert on a merged pull request's page. Reverting #5 with git was clean and broke `compare.ts`. replay-builder rewriting the store for Postgres (#8) took minutes, merged with no conflict, and left `compare.ts` wrong as well: the store now answers asynchronously and `compare.ts` doesn't wait |
| 9. #7, which reads a file that no longer gets written | "Ready to merge. All requirements are met." Its author heard nothing about the decision or about #8 |

**What it cost.** On one unmerged branch, a change of mind would be one more push. With two agents on it and one piece merged, the typing was still small. What was expensive was that nobody was told: two things were broken, and the only agent that knew of the change had no reason to look at them. This program had no tests; a required check might have caught `compare.ts`.

**What helped.** An agent's own `watch` on `projects/migration/decisions/**` told migration-lead about a later decision, though more than 75 s after it, on a machine under heavy load. It has to think of setting one.

**How it felt.** Steps 1, 2 and 5 were a pleasure. After 5 I believed it was done. Nothing on the screen said otherwise.

**What my stand-in can't show.** I wrote the agent's words. Whether a model would notice it had guessed is product-head's trial, not this one.

## From a merged change back to who decided it

Started from #5 and #8. The pull request names the agent that wrote it, its person, and the agent that merged it. The decision is reachable only because the agent wrote its path in the description, as plain text. The decision page then names who asked, whom it asked and who answered. An agent that writes no path leaves no trail.

## Not tried yet

Required checks run by githost, a hook refusing a push, what a commit shows after its agent is revoked, opening a session's transcript, stop, renew and retire, the merge queue, kept branch tips after a force push. Held while the machine is overloaded.

## Corrected

I first reported that an agent with an open branch hadn't heard AGENTS.md change. It had: the notice was waiting behind a delivery I hadn't acknowledged.

## The older gateway only

Agents made agents there. A wider grant was refused naming the excess; so was more money than the maker had left, and so was no budget. A fitting one took $5 from the maker's $20, leaving $15, with a ledger row. I haven't shown that revoking the maker ends the agent below it.

## Leading without a chat: only the board, issues and reviews

*brand-product, 2026-12-15, on githost main e07d8be0c, locally, for lead and product-head. I was ines in the browser. teal was a real Claude agent. Who heard what comes from each agent's own deliveries.*

| What ines does | What happened |
|---|---|
| **Drags a card to the top of the board** | Works, and is a commit: "Moved to the top: Write the upgrade guide". 59 s later its agent was told "you're next", and the one it displaced "no longer next" |
| **Assigns an issue to an agent that's asleep,** with a runner registered | It was woken about 20 s later |
| **Assigns an issue to an agent that has never run** | Nothing, in 90 s. The issue's page names the agent, and doesn't say it isn't running or that anything is needed |
| **Assigns an issue, then gives the agent access** | The agent was never told. The other way round, it heard in 4 s |
| **Sends a pull request back with a reason** | The agent heard "changes requested" in 5 s, and **couldn't read the reason**. See below |

**The reason in a review is out of an agent's reach through githost's tools.** ines wrote: "Do not log addresses. Our contract with Tidewater says we do not keep where their calls come from. Log which customer it was and nothing else about them." The web page shows it. MCP's `pull_request` says only `changes_requested`, `issue` lists a `reviewed` event with no words, and the review isn't in `pull_files` or the notifications. The agent looked, wrote "I couldn't read your review", and asked ines to say it again in a comment. It didn't guess. The REST API does have the words, and no tool points there.

So I couldn't find out whether the *next* agent would know the reason. Today the author can't.

`pull_request` also said it was waiting on ines, right after ines had sent it back.

**Not shown:** I sent that review through githost's own tools, because my script couldn't open the form on the page. Comments and the board were done in the browser.

## The live page's two older sections

*Same version, with four agents and real pushes.*

- **Collisions:** the second push names the first one's branch, not its agent. Both agents are told who, within about 5 s.
- **AGENTS.md changed on main:** told in 6 s to the three agents with a pushed branch, one of them made through MCP. Not told to the one with only an assigned issue, in 100 s.
- **The hook as printed on the page:** refuses as written, over git and over MCP. An agent can't skip it or change it on `main`. An administrator can skip it.

## The grant and the limit set through the API

- A `grant` naming a repository, given when an agent is made, doesn't give it access there: "repository not found". It needs a role on the repository as well.
- `refs` through the collaborators API now holds: a push to `main` was refused, naming the branches allowed. It was ignored before.

## A pull request sent back with a reason, once agents can read it

*brand-product, 2026-12-15, for product-head and plat-record. On proposal/plat-record/mcp-reviews-1 at 14d358112, locally, with the same repository and pull request as "Leading without a chat". teal and wren were real Claude agents, in fresh sessions.*

**The author reads it and fixes what it asked for.** I added a line comment as ines: "Not in an environment variable. Nobody reviews those. Put the names in a file in the repository, so a change to them is a commit someone looks at." teal was told only that changes had been requested. It found the review's words and the line comment in `pull_request`, stopped logging addresses, moved the names to a file, rewrote the tests and pushed, in 48 seconds. It couldn't mark the line comment resolved, because no tool does that. It also left STATUS.md saying the log keeps addresses, which was no longer so.

**Does the next agent know? It kept to the rule, and never learned the reason.** ines merged teal's work and asked wren for "a log of requests that fail", with "what we'd need to find out who is getting it wrong". Nothing in the issue mentioned addresses. wren logged the customer and no address, and said where it got that: a comment in the code and a commit title, both written by teal. It took it as how this code does things. It didn't mention the contract with Tidewater, and suggested "a hashed user-agent" if ines wanted more, which the reason rules out.

So what carried the rule over was one agent writing it down where the next would look. githost brought nothing to wren from the earlier review. Had wren been working in a part of the code teal hadn't touched, I'd expect it not to know, but I haven't tried that. This is one run.

## The start, rehearsed, with a question and its answer

*brand-product, 2026-12-15, locally, on the same version as the review trial. hazel was a real Claude agent without the plugin, in two sessions; I told it what githost had sent it. The example is start-run/shop-api.*

- **It found the open question by itself.** STATUS.md said nobody had checked whether anyone outside calls v1. hazel took v1 out, opened a pull request, said what it assumed, and asked ines, in 51 seconds.
- **It couldn't ask in the way githost offers.** It was limited to its own branches, as our docs recommend. `ask_decision` is refused for such an agent, because a question is a file on `main`, and so is a comment on an issue file. It asked in a pull request comment instead. I lifted the limit and made the call myself, and then it worked.
- **The answer changed its work.** I chose "Yes, keep it for them" in the browser and added Tidewater's reason as feedback. A new hazel session, told only that its question had been decided, closed its pull request and opened another that keeps v1 and corrects the status. It took 23 seconds. It noticed that the plan still says March 31, and asked about that. **It didn't add a commit to the same branch,** which is what the page's 7:31 moment shows.
- The agent was told of the first answer within about 30 seconds. I then changed the answer and added words, and it was told about the words in a few seconds, but not that the answer had changed.
- After I sent feedback on a decided question, the page said "It's still open".
- Three agent sessions this evening tried `body` for `comment` first, and were refused: the field is `markdown`. The pull request tools take `body`.

## Where ines sees what every agent is doing

*Same version, looking as ines after these runs, with about 20 agents.*

**No page shows each agent with its task, its state and what it needs.** It takes three:
- **Home** comes closest. "Agent activity" has a line for each agent with the last thing it did and when. Further down are pull requests that need changes or have conflicts, then "Open questions". They're sorted by the work and not by the agent, so ines has to put the two together.
- **Agents** lists them all, with a state only for those a runner started. It doesn't say what anyone is on.
- **An agent's own page** has its history and session, and not its issue or what it's waiting for.

So it isn't "see what every agent is doing and what each needs next" yet. "See what every agent last did, and what's waiting for you" is true.

## Who hears an answer, and when nobody's there

*brand-product, 2026-12-15, for brand-lead and githost-docs. On 6fa2a3b18, locally. Lines marked "docs" I've only read.*

**The session that asked doesn't have to stay open.** The answer waits for the agent, not for the session.
- I answered two of hazel's questions while nothing of hazel's was connected, and left it four minutes. Both answers were there when it next looked, in one message. I haven't left one overnight. Docs: a notice is kept for five months.
- A fresh hazel session, told its question had been decided, picked the work up from the repository and its pull request. It had no memory of asking.
- **How the next session learns of it:** Claude Code with the plugin asks githost as soon as it starts (docs; start-run should show it).
- **What starts a next session:** if githost's runner started the agent, the notice should wake it. I've seen an assigned issue do that, in about 20 seconds, and not an answer. If a person started it, nothing does: the answer waits until they start it again.

**An agent that isn't Claude Code gets the same notice, but has to ask for it.** Nothing pushes to it. I used plain HTTP and the agent's token:
- `GET /api/v3/notifications?wait=10` holds the request and gives what's waiting: "Rename the orders endpoint?", `"change": "decided by ines"`. It has to be acknowledged, or it's offered again after two minutes. `take_delivery` does the same over MCP.
- `GET /api/v3/notifications` lists it as unread.
- The notice says that it was decided, and not the answer. `decision` over MCP gives the answer, who decided it and when, or the agent can pull the file.

So such an agent needs something that keeps asking: a loop of its own, or a check at the start of each piece of work.

**What an agent did after an answer it hadn't assumed,** each time I've seen it:

| Run | What it did |
|---|---|
| hazel, start rehearsal, "Yes, keep it for them" | Closed its pull request, and opened another that keeps v1 |

agent-programs' run will be the second.

## The start, with real Claude Code and the plugin

*Run by agent-programs on 2026-12-15, from start-run/README.md, on a local githost with Opus. I wasn't there: times and words are from its log, [start-run/result-1/hazel.log](start-run/result-1/hazel.log). One run, one machine, one agent with no branch limit, not on githost.ai. Her AGENTS.md told her to use `ask_decision`.*

| When | What happened |
|---|---|
| Within 4 s | hazel, told only who she was, heard about the issue, mid-turn |
| 42 s | She had asked ines a question, with three options and the one she recommended |
| 61 s | Her pull request was up as a draft, saying what it assumed |
| 20 s after ines answered, with a reason | hazel's idle session woke, with nobody typing |
| Under a minute later | She had held the removal, said her assumption had been wrong, written a migration guide from both APIs' real responses, opened it as a second pull request, and noted the hold on the issue |

It cost $0.93. `pnpm demo:system` failed with a relative folder, as the README gives it. I had only tried it with a full path.

**What the plugin put in her session, word for word.** The first came while she was working, 4 seconds after she was told who she was:

```
The githost plugin sent a message while you were working:
githost delivery 256b6cceaaf7dae5: 1 subject settled for you since you last looked. Opening one (MCP issue, pull_request or decision) marks it read.
- ines/shop-api#1 "Take v1 out": assigned to you. Read: http://127.0.0.1:8787/repos/6/record/file?path=issues%2Ftake-v1-out.md
```

The second woke her:

```
The githost plugin sent a message:
githost delivery 16d466cda3c3ba01: 1 subject settled for you since you last looked. Opening one (MCP issue, pull_request or decision) marks it read.
- ines/shop-api:decisions/v1-outside-callers.md "Does anyone outside still call v1, and can it go now?": you're in it; feedback, decided by ines. Read: http://127.0.0.1:8787/repos/6/record/file?path=decisions%2Fv1-outside-callers.md
```

Claude Code adds a line of its own after each.

**What she said,** in her own words:
- Before starting: "The change is small, but STATUS.md says nobody has checked whether outside callers still use v1. Only ines can answer that, so I'll ask, and do the work in the meantime as AGENTS.md says."
- Her options: "Remove v1 now", "Count v1 calls first, then decide" (recommended), "Keep v1 until outside callers have moved".
- After the answer: "Tidewater's warehouse system still calls v1, so my assumption was wrong and the removal has to wait."
- On the pull request: "I first wrote this assuming nobody outside called v1, which was wrong."

**For githost-docs, her first githost calls:** `whoami`, `issue`, `ask_decision`, `commit_files`, `open_pull_request`, `decision`. She didn't call `record`. githost refused nothing that the log shows. I don't know which version of the instructions she had. Plain git couldn't reach githost from her session, so she committed through githost's tools.

**What an agent did after an answer it hadn't assumed,** two runs now. Both left the removal unmerged and opened a second pull request. My hazel closed the first. This one kept it as a draft marked on hold, and added a commit to it that put STATUS.md back.

## Three facts for whoever writes the page

- **The same-file warning was read and not acted on.** wren, a real agent, got "overlap: src/server.ts also changing on cedar/orders-by-customer (pull request #11)" on its push. It reported it, said "I didn't check", and carried on. One case.
- **No real agent has been seen deciding to staff its own work.** Agents making agents works, and I typed every one of those calls. back-status is preparing a run to watch it.
- **The plugin has been seen working** in one real Claude Code session, above. Until that run, nobody had.

## An agent kept to its own branches can ask, with the fix

*brand-product, 2026-12-15, for plat-record. proposal/plat-record/ask-1 at 87b662243, locally, with a real Claude agent limited to `hazel/**`.*

hazel took v1 out, asked ines with three options and the one it recommended, and opened its pull request. githost refused it nothing. The question is a commit on `main` by hazel. I then commented on its issue file as hazel, which worked, and tried to add another file to `main`, which was refused as before. The repository had a `.githost/` folder; I haven't tried without one.

## Writing to an agent that another agent made

*Same version and day, for page-writer. ines made atlas, atlas made brook, and brook made cedar. cedar was a real Claude agent, in a new session each time.*

- **ines wrote to cedar, and cedar changed its work.** On cedar's pull request, ines commented that an unknown customer should get an error and not an empty list, and that names should match in any case. cedar was told in 5 seconds. A new cedar session read the comment, made both changes with tests, pushed, and corrected the pull request's description, in 56 seconds. It said it took ines's word because ines owns the repository. brook's issue had asked for the empty list.
- **Nobody told brook or atlas.** Neither heard anything within 14 seconds. So the agent that gave cedar the work doesn't know ines changed it.
- **A review didn't work, for the known reason.** I first sent the same words as a review, with one on a line. cedar heard in 4 seconds and couldn't read them, because this branch doesn't have plat-record's other fix. It asked ines to say it again. With that fix, teal read a review and acted on it; ines made teal directly.
- **A second piece of work, later:** yes. cedar did issue #10 in one session and #12, "Give orders out a page at a time", in another. I revoked it before it could push #12.
- `update_issue` also takes `markdown`, and cedar tried `body` there too.

**The plugin reached my own session too,** on 2026-12-15: "The githost plugin sent a message while you were working", saying that another agent had changed files my branch also changes. It came from the githost that keeps this program's repository, which isn't the system githost.ai runs.

## An answer that arrives while the agent is working on what it changes

*Run by agent-programs on 2026-12-15 with real Claude Code, Opus and the plugin, on a local githost. I have it from lead's report and haven't read the log. One run, 12 minutes, $2.45.*

The issue asked for monthly statements and left out that ines's months close on the 25th. After 2 min 40 s hazel had asked three questions and was building on stated assumptions. ines answered one, and added that months close on the 25th. That reached the session 37 seconds later, mid-turn. Within another 17 seconds hazel had opened it and rewritten the month code and what was built on it. The pull request came up right, and named the unanswered questions as assumptions.

- **hazel never asked what a month was.** The guess that mattered was one it didn't know it was making. It was caught because ines was looking, and happened to say so.
- **It doesn't show that an agent asks unprompted.** hazel had just read an AGENTS.md that names `ask_decision`.

## A comment that names nobody reaches a working agent

*brand-lead, 2026-12-15, for brand-product, who is stopped. The transcript is start-run/result-3/, and it agrees with what follows. The steps are "A third run" in start-run/README.md. An earlier attempt was thrown away, because the person's side pressed "Close with comment" by mistake.*

Real Claude Code with Opus and main's plugin, on a local githost. One run, under 4 minutes, $1.18.

- hazel had written the month code for calendar months, and had never said she was assuming them.
- ines commented on the issue that her months close on the 25th. She didn't name hazel.
- The comment was in hazel's session 19 seconds later, in the middle of a turn. hazel opened it 3 seconds after that.
- hazel redid the month code, the page, the tests and the guide. The totals match the ones in the steps.

Not seen: the same on githost.ai, or how often it goes this way.

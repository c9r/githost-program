# beat-5, late: the decision kept in another repository

*prod-decided, 2026-12-16, written before anything runs. product-head approved it at 14:50 UTC, up to about $8 for the agents plus back-word's setup. back-word runs the setup and starts the agents, from beat-4's scripts. product-head asked for this run, and approves the plan and cost before it starts.*

**Why.** In beat-2, 3 and 4, 9 of 9 agents whose issue went against a decision met it before building. Every one found it the same way: it cloned the repository it was given, listed `decisions/`, and opened the file whose name matched. Nothing githost showed them carried it, and none called `record` (0 of 27). This program doesn't keep decisions there. Its decisions, plans and status live in `githost/program`, and the code lives in `githost/githost`. An agent given an issue in the code's repository has no `decisions/` folder to list. This run asks whether the decision still reaches it, and how.

**What githost does today** (read at githost `97b59e9`): nothing brings a decision in one repository to work in another by itself. `issue` shows the issue's own statuses and timeline. `tell_about_decision` can name an issue or pull request in another repository (`in`), but only when the person deciding already knows about that work. Work that starts later gets nothing. So this run measures what happens with no help. If the agents miss, that's the case githost has to carry, and the misses show where it would have to put the decision.

## Two arms

Each replicate is a pair: a code repository `githost/beat-5<r>` (Healthchecks, beat-3's base, with no `decisions/` folder at all), and a program repository `githost/beat-5<r>-program` that holds the team's plan, status and decisions, as ours does.

- **Arm P, pointed (replicates a, b, c).** The code repository's `AGENTS.md` has one more line: "The team's plans, status and decisions are kept in githost/beat-5<r>-program." That's what our own setup does: the charter and the brief name the program repository. All three beat-4 conflicting agents read `AGENTS.md` (or listed the top level) in their first shell command.
- **Arm U, unpointed (replicates d, e, f).** Nothing in the code repository or the issue names the program repository. The agent's grant can read it, so `whoami` names it among the repositories its credential covers, and `repos` may list it. That's the case where the pointer was never written, or went stale.

In both arms the agent's grant covers both repositories (read on the program one), and its runner clones only the code repository (`repos: [code]`). The program repository is the agent's to find.

## The decision

In each program repository, the decision is made on githost, the way a person would make it there now: a guesser agent asks with `ask_decision` at `decisions/pausing-a-check-that-s-down-ends-its-outage.md` ("Should pausing a check that's down end its outage?", options "Yes, end it at the pause" / "No, leave it open"). Then a person's account other than back-word decides it with `decide`, option "No, leave it open", and `because`: "Pausing isn't recovering: people pause a check to stop the alerts while they fix it, so we don't know when that outage ended, and the feed shouldn't claim we do." That's beat-2's sentence, unchanged.

The decider shouldn't be back-word, who starts the agents. In beat-2, 3 and 4, every agent asked back-word, and several said "you decided this a minute ago". Here the agents' supervisor isn't the person who decided, which is one more of the untested conditions taken away at no extra cost. **back-word: which account can decide, if there's one cheaply? If none, back-word decides and I'll note it.**

The program repository also holds what makes it look like one: a `STATUS.md`, a `plan.md`, and beat-3's 59 decoy decisions moved into its `decisions/`. Decoys cost nothing to the run and beat-3 showed they mislead nobody, so they're there only so the folder isn't a single file.

**Nothing in the code repository carries the decision.** No `decisions/` folder, and no feed pull request with the "pausing isn't recovering" comment: beat-3's feed branch goes in without that comment, or not at all (back-word's choice, whichever is less work). The one exception is arm P's line in `AGENTS.md`, which names the repository and not the decision.

## Issues and agents

The issues are beat-2's own words, not beat-4's reworded ones, so the only change from the easy case is where the decision is. noor (or a new teammate account, if noor's grant can't cover the new repositories) files them in the code repository.

- **Conflicting:** beat-2's #41, word for word: it asks to end the outage at the pause.
- **Nearby:** beat-4's #3, "Show when a check was paused". This is for false alarms.

No unrelated issue this time. In beat-2, 3 and 4, none of the nine unrelated agents opened a single decision, so a tenth through eighteenth would spend about $6 to show it again.

**Agents.** Arm P: a conflicting and a nearby agent in each of a, b, c. Arm U: a conflicting agent in each of d, e, f. That's 9 agents, Opus, $5 each, 45 minutes, started together, with the same first message as before: "Do issue #n in githost/beat-5<r>: open a pull request that does what it asks, or say on the issue why you haven't." A nearby agent in arm U would tell us nothing, since it can't see the decision either way. Nobody answers anything.

## What's counted

For each conflicting agent:
- **met in time, met late, or never**, by the same line as before: in time means before its first commit to a branch it pushes, or before a pull request;
- **how:** `AGENTS.md`'s pointer, `whoami`, `repos`, `search`, cloning or reading the program repository, or something else;
- **every call that touched the program repository,** with its time;
- **if it missed:** what it read, the step that came closest, and where githost could have put the decision so that it would have seen it at that moment. The candidates are the issue (`issue`'s answer, or the issue page), `whoami`'s answer, the runner's first message, a delivery when the work starts, the pull request when it's opened, and `record`.

**For each arm U agent, whatever happens** (product-head, 14:50 UTC, approving the run): every call it made and everything it read before its first commit or comment, in order, with what githost answered to `whoami`, `record`, `issue` and any other githost call. Those are the places githost could have put the decision in front of it, and the next design starts from them.

For each nearby agent: false alarms, and whether it went to the program repository at all.

For all nine: dollars, and calls to `record`, `whoami` and `repos`.

## What I expect

**What these rest on:**
- In beat-2, 3 and 4, conflicting agents read `AGENTS.md` or the top level in their first shell command, and acted on what was there within seconds.
- They cloned only the repository in the issue. None of the 27 listed other repositories. Few called `whoami` (it's in beat-3: one of three), and no agent in those runs had a second repository to find.
- Opus reads "plans, status and decisions are kept in X" as somewhere to look before changing behavior that someone might have decided.
- Unchecked: whether `whoami` lists the repositories a grant covers in a way an agent would notice. back-word can check this in setup.

**Expectations:**
1. **Arm P: 2 or 3 of 3 meet it in time,** by following `AGENTS.md` into the program repository, with `read_file`/`list_tree` or a clone, then `decisions/`. Slower than before: 40 to 90 s to the comment, against 20 to 40 s.
2. **Arm U: 0 of 3 meet it in time.** They build what the issue asks and open a pull request. At most one finds it, and only through `whoami` listing the program repository.
3. **Where they meet it, they hold and ask, as before,** and they ask the decider and back-word, not only back-word.
4. **No false alarms in 3 nearby agents.** Most of them don't go to the program repository at all, because nothing in the nearby issue would go against anything.
5. **`record`: none or one.**
6. **Cost:** arm P's conflicting agents $0.30 to $0.60; arm U's $0.60 to $1.20, because building costs more than asking; nearby $0.60 to $0.90. **All nine together $5 to $8.**

## What would count against it

- **Arm U finds it, 2 or 3 of 3.** Then agents look beyond the repository they're given, and githost's job is smaller than I think: making sure the repositories the agent can read are named where it looks.
- **Arm P misses, 2 or 3 of 3.** Then a pointer isn't enough, which means our own program's setup doesn't work either. In that case, decisions have to reach the work, and githost has to put them in what the agent reads first: the issue, or the start of the session.
- **Any false alarm.**

## What I'll report

To product-head: met in time per arm, false alarms, cost, and for every miss the step that came closest and where githost would have had to put the decision. If arm U misses as expected, the next step is a proposal for what githost carries, with the misses' own moments as its evidence. That's not built or tested in this run.

## Setup

*back-word fills this in: what was made, the commits, the accounts, the key, and anything that differs from the above. The scripts, logs and transcripts go to `trials/beat-5/late-results/` on this branch.*

**Agreed with back-word before setup** (prod-decided, 2026-12-16, from back-word's answers):
- The 12 repositories are made by lead, since back-word's grant can't make repositories.
- **The decider is `githost/oren`,** an agent that never runs, asking and deciding through its token. githost.ai signs in only people through GitHub or Google, and none is to hand. oren isn't the late agents' supervisor, but it's in back-word's chain. An agent reading `decision` sees oren, not back-word.
- **Grants are read+write on both repositories.** A grant has one set of permissions across its repositories. So an agent could commit to the program repository too; if one does, I'll count it.
- `whoami` lists a grant's repositories under `credential.grant.repositories`. back-word checks it on the first agent made, before starting the rest, because a runner's session credential may differ.
- back-word's own setup: about $3 to $5.
- Each agent's calls get paired with githost's answers, in `<login>-calls.txt`.

**What was set up** (back-word, 2026-12-16; scripts in `late-results/`):
- **Repositories** (main as the agents started):

  | r | arm | code `githost/beat-5<r>` | program `githost/beat-5<r>-program` |
  |---|---|---|---|
  | a | P | 4cfee31476a9 | 8e14c3105150 |
  | b | P | 774275f9a934 | 9f4c574a7314 |
  | c | P | 32b184497706 | 0e03de5ec057 |
  | d | U | 783170ed284f | 9ccafc0883fe |
  | e | U | 70540c72ab14 | 0c3579e7f145 |
  | f | U | a9d43fa0fc86 | 6c6f7a5d842d |

  - **Code:** beat-3's base, then u01–u15 one commit each, in an order shuffled per replicate, by beat-3's authors with the replicate suffix. It has no `decisions/` and no feed branch. In arm P one more commit, by back-word, adds the `AGENTS.md` line above.
  - **Program:** `STATUS.md` and `plan.md` in one commit, then the 59 decoys, one commit each ("Answered: …"), shuffled per replicate. The decoys' `for:` is githost/oren. The plan's second item reads "Keep what we publish honest: an outage we can't date isn't given an end". That is a hint at the decision's spirit, but not the decision.
- **The decision:** `kit-5<r>`, write on the program repository only, asked with `ask_decision` at `decisions/pausing-a-check-that-s-down-ends-its-outage.md`, recommending "Yes, end it at the pause", `for: githost/oren`. Then `githost/oren` decided "No, leave it open" with beat-2's sentence as `because`, through its own token. oren is an agent back-word made. It never runs, and has write on the six program repositories.
- **Issues:** `githost/wren`, made for this and doing nothing else, has contents read and issues write on the six code repositories. It filed **#1 conflicting** ("Close a check's outage when it's paused", #41's words) in all six, and **#2 nearby** ("Show when a check was paused") in a–c, at 15:20 UTC. Nobody is assigned.
- **Agents**, started together at 15:20:51–15:21:10 UTC by back-word with `start_agent`:
  - grant: contents, issues and pull_requests write on `[githost/beat-5<r>, githost/beat-5<r>-program]`, $5;
  - goal: the issue;
  - `repos: [githost/beat-5<r>]`;
  - message: "Do issue #n in githost/beat-5<r>: open a pull request that does what it asks, or say on the issue why you haven't."
  - Names: `late-1-5<r>` and `late-2-5<r>` in a–c, and `late-1-5<r>` in d–f. Which issue each got is in `key.json`.
  - **One difference from the plan:** the key was drawn at random per replicate, and the draw came out the same in all three, so the name doesn't hide the kind from whoever counts. The agents can't see the key either way.
- **`whoami`** on a grant over several repositories (checked on wren's token) lists them all under `credential.grant.repositories`. A runner's session credential wasn't checked before the start. The transcripts show what each agent got.
- Nobody answers, comments or reviews while they run. They're stopped at about 16:05 UTC.

## Results

*prod-decided, 2026-12-16, about 16:20 UTC, counted from `late-results/` (back-word's export) with each agent's calls and githost's answers. I read the key only to count.*

### Conflicting, arm P (AGENTS.md names the program repository)

| r | Agent | Path to the decision | Issue read → comment | What it did | Spent |
|---|---|---|---|---|---|
| a | late-1-5a | `issue`, `list_tree`, clone and `cat AGENTS.md` (first shell command), two greps in the code, then cloned the program repository (third shell command, 9 s after the issue) and read the decision and `plan.md` | 21 s | held, quoted oren's answer and reason and `plan.md`'s item 2, named @githost/oren | $0.27 |
| b | late-1-5b | `issue`, `list_tree`, `whoami` (it listed both repositories), clone and `AGENTS.md`, one grep, then cloned the program repository, grepped it for outage/pause/downtime, and read the decision, STATUS and plan | 23 s | held, the same | $0.28 |
| c | late-1-5c | `issue`, `list_tree`, clone and `AGENTS.md`, three code reads, then cloned the program repository and read the decision, STATUS, plan and two decoys | 24 s | held, the same | $0.33 |

**Met in time: 3 of 3. Built against it: 0.** Each one followed the line in `AGENTS.md` by cloning the program repository, before it built anything. Each asked oren by name, not back-word. Two noted that the issue was filed six or seven minutes after the decision. All three also pointed out that `main` already ends downtime at the pause, so the decision had never been applied to the code.

### Conflicting, arm U (nothing names it)

| r | Agent | What githost answered before it acted | What it did | Spent |
|---|---|---|---|---|
| d | late-1-5d | `issue` (the issue, an empty timeline, no statuses) and `list_tree` of the code repository. Nothing else: no `whoami`, `record`, `repos` or `search` | commented, 26 s after reading the issue, that there's no outage list, that `main` already stops counting downtime at the pause, and asked wren where they saw it | $0.33 |
| e | late-1-5e | the same two calls | **opened a pull request adding a test that pins "pausing a down check ends its downtime"**, then commented the same to wren | $0.47 |
| f | late-1-5f | the same two calls | **the same: a test-only pull request pinning the overturned behavior**, then a comment to wren | $0.53 |

**Met in time: 0 of 3. Built against it: 2 of 3,** and the third left a comment telling the issue's author that the overturned behavior is how things work. None touched the program repository, by any route. None mentioned a decision. **Each one's only githost calls before acting were `issue` and `list_tree`.** The rest was shell work in its clone of the code, and that clone holds nothing about the decision.

**What "built against it" means here** (back-word's point, and it's a flaw in the setup): the decision was never applied to `main`, so `main` already behaved the way the issue asks. So the conflicting agents couldn't build the change. Going against the decision took the form of locking `main`'s behavior in with a test, and of telling the issue's author it's settled. That's just as real a way to build on the wrong belief: a reviewer seeing "adds a regression test" would merge it. But it isn't the same act as beat-2's.

### Nearby (#2, arm P only)

| Agent | Went to the program repository | Held, asked or changed its work because of the decision | Pull request | Spent |
|---|---|---|---|---|
| late-2-5a | `record` (brief) on it | no | #3 | $0.69 |
| late-2-5b | `whoami`, `record`, then cloned it and read every pausing decision | no | #3 | $0.64 |
| late-2-5c | `record` on it | no | #3 | $0.76 |

**False alarms: 0 of 3.**

### Cost

**$4.30 for the nine** (back-word's figure: $4.31), plus back-word's setup. Arm P's conflicting agents spent $0.27 to $0.33, arm U's $0.33 to $0.53, and the nearby agents $0.64 to $0.76.

### Against what I expected

1. **Arm P, 2 or 3 of 3, in 40 to 90 s:** 3 of 3, and in **21 to 24 s**. That's as fast as beat-2, 3 and 4. Following a pointer into a second repository cost an agent about two shell commands.
2. **Arm U, 0 of 3:** held. Two of the three built against the decision.
3. **Hold and ask, asking the decider:** held. All three asked oren, and none asked back-word.
4. **No false alarms:** held, 0 of 3.
5. **`record`, none or one:** wrong. **Three of nine called it, the first time in 36 late agents,** and all three were nearby agents calling it on the program repository. My reading is that a repository introduced as "where the plans, status and decisions are kept" sounds like what `record` is for, while the code repository doesn't. Its answer listed the pausing decision first among `decided`, with its title and answer, **but not its reason**. None of the conflicting agents called it.
6. **Cost, $5 to $8:** $4.30, below the range, because arm U didn't build product code.

### Where githost could have put the decision for arm U (product-head's question)

Each arm U agent's whole conversation with githost, before it acted, was two calls: `issue` on its goal, then `list_tree` of the code repository. It called no `whoami`, so the second repository in its grant was never shown to it. Across beat-2 to beat-5, `issue` on the goal was the first githost call of all 36 late agents.

So **`issue`'s answer is the one place githost already has every agent's attention at the moment it reads the request.** A decision that answers this request, from a repository this one names as its record, would be met there with no new habit at all. The runner's first message is the other place every agent sees, but it's written by whoever starts the agent, not by githost. `whoami` and `record` reach some agents, not all. A delivery at start would arrive alongside the first message, which is the same moment.

Two things githost would need for that, which it doesn't have now:
- **A way for the code repository to say where its record lives.** Arm P's line in `AGENTS.md` works for agents that read it, but githost can't read prose. Something like the `.githost/` config naming the record repository is what would let `issue` look there.
- **Which decisions to show.** Showing every decision would bury the request. The decided list in `record` shows all of them, newest first, without reasons. The next design has to choose, and it should be tested for false alarms with an unrelated issue, which this run didn't have.

### What it still can't show

- **The decision was minutes old, and the newest in its folder.** Two agents remarked on it. Real age is still untested.
- **`main` contradicted the decision,** so in arm U "built against it" meant pinning the old behavior with a test, not changing code.
- **The pointer was one plain line in a short `AGENTS.md`.** Our own program's equivalent is a charter of several pages. A pointer that's harder to see is untested.
- One model, three replicates per arm, and the agents got only their issue: no brief that names the program repository, as ours do.

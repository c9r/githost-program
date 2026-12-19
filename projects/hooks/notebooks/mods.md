# Mods: a file in the repository starts an agent

*Words, as product-head has them: a **mod** is code githost runs itself when something happens, and it needs no machine. A **workflow** is a file of steps in `.github/workflows/`. This notebook was called workflows.md until December 15, and the code's comments may still say so.*

*(hooks-lead, 2026-12-15. The design for the goal set today. What I read is marked.)*

Mods are there to drive workflows, to start agents when something happens, and to let agents write workflows of their
own without registering a webhook. Refusing a push is the least of it.

```ts
// .githost/register.ts
export function register(on) {
  on("issues.labeled", { start: "fixer" }, ($, e) => {
    if (e.label.name === "bug") $.start({ goal: e.issue, message: "Find the cause and open a pull request." });
  });
}
```

The shape to aim for: ten lines, and nothing in them to explain. Issue events that notify and comment are written, and starting an agent isn't (below, "Where it stands").

## A mod is code in the repository

*(hooks-lead, December 15. This wins over anything below that disagrees, items 3 and 4 above all. The gate's
removal is being built; the rest isn't. A separate place for each author, and an expiry, were considered today and dropped: nobody would guess them.)*

How would an anonymous, ephemeral session set up a webhook? It can't: no address, no server, no admin, and gone by the time
the call comes. A mod is for that session. It commits a file and pushes, and that's all. **We had put an admin's permission in front of it, the
gate mods exist to remove.** The test for each answer (lead): would somebody who knows only "it's code in the repo" have guessed it?

1. **If you may push a file to a branch, you may push this one.** What protects `main` is what protects everything else on `main`.
2. **The copy on a branch is live for what happens on that branch:** pushes to it, builds of it, and changes to issues kept there as files. An issue event from a commit uses the copy on the branch that commit
   landed on. What belongs to no branch, such as a numbered issue, uses the default branch's copy. One event is heard by one branch's copy, so copies on other branches never run twice, and cost doesn't grow with the
   number of branches. *(Settled December 15, after product-head decided issues stay as files on `main`: projects/product/notebooks/where-issues-live.md. Until each branch's copy is live, the default branch's hears everything.)*
   - githost will join new comments to a push with a merge commit (projects-ux). A mod hears and judges what the person pushed, once, and not the comments joined to it.
3. **A push is judged by the copy already on the branch it goes to,** never by the one it brings. A rule on `main` holds for whatever lands on `main`.
4. **It ends when the file does:** deleted from the branch, or the branch deleted. Merged, it's on `main`.
5. **It does what whoever landed it may do, in the sandbox, within their grant and budget.** Items 3, 5 and 6 below keep their rules for who that is, for a
   landing on any branch.
6. **A mod's refusal holds for changes to its own file too,** so a rule can protect itself (rev-authority). An admin's push to a mod file always gets through, so nobody
   is locked out. A hook that breaks, rather than refuses, shouldn't block a repair by any writer, if that's simple to tell apart (hooks-build decides). A mod on an
   unprotected branch binds only people who leave it alone, and the docs say so.
7. **An agent's own mod may start that agent again** (changes item 4; conditions from rev-authority): it has a budget with some left; nobody above it and no admin
   stopped it; never from its own act or its own mod's writes; one session at a time. "Do this when it happens, and leave" needs it.

**What has to go in with the gate's removal.** Today a `pushed` hook's comments are written **as whoever pushed**, with their authority
(pushhooks-actor.ts). Once any writer can add one, a writer's code would speak, and commit to issue files, as the admin who pushes next. It has to act as whoever landed it, as
`issues` hooks do in hooks-build/3.

**Still hooks-build's to answer:** which copy judges a push that creates a branch, or a tag; and the 100 registrations a day, which are counted for the whole repository, so one busy
writer could use up everybody's.

## So that nobody needs a webhook

*(hooks-lead, December 15. The measure: **whatever githost can tell a webhook, it can tell a mod.** From reading main and
hooks-build/3 at 8d07bf369. Nothing in this section is built.)*

**What webhooks send** (`shapedOf`, apps/repo/src/webhooks/webhooks-body.ts), 17 events: `push`, `create`, `delete`, `issues`, `issue_comment`, `pull_request`, `pull_request_review`,
`pull_request_review_comment`, `pull_request_review_thread`, `release`, `workflow_run`, `workflow_job`, `check_suite`, `check_run`, `status`, `fork`, `repository`.
**What a mod hears:** pushes, on main; `issues` too with /3. Fifteen are missing.

**They can come all at once.** Every event already passes one place (events/record.ts), one function says what it is on GitHub (`githubEvents`), and one builds its payload
(`eventBody`), which /3 already calls. What keeps a mod to issues is a filter on the subject and a number in the message. Using the webhooks' own list means a new webhook event reaches
mods the day it's added. A test that every event on the list reaches a mod would keep it so.

**What needs a decision on the way:**
- **Builds have no actor,** and item 13 says a CI job sets nothing off, so a mod couldn't hear a build finish. Leaning: it hears it, as the act of whoever's push or request began the run.
  What a mod writes still sets nothing off. If an agent it starts pushes and builds again, the agent's budget ends that.
- **Which branch's copy:** a build, the branch it built; a pull request and its reviews, the branch it would merge into; the rest, the default branch's. Until
  each branch's copy is live, the default branch's hears everything.
- **The name `push`** means "may refuse" in a mod and "a push landed" in a webhook. Leaning: `push` is the webhook's, and refusing gets another name.

**What a webhook's handler does that a mod can't yet,** in the order I'd take them:
1. **Change things on githost:** label, close, assign, open an issue, request a review, set a status, merge, start a build, commit a file. A mod can only comment and notify.
   Leaning: not a function for each, but githost's own API, called as whoever landed the mod, with a small fixed number of calls. Whoever has used Octokit already knows it. Untried.
2. **Start an agent.** It's one of those calls too. Waits for back-budget's stop.
3. **Read more than the payload:** a file, another issue, a diff. The same API gives it.
4. **Call somewhere else:** chat, a deploy, another service, with a secret. The sandbox has no network. It's the biggest reason someone would still keep a server, and the riskiest to open to
   strangers, so it needs rev-authority and a design of its own.
5. **Run on a schedule, or later.** Nothing does that yet.
6. **Work longer** than 50 ms of CPU and 5 seconds, or remember something between events. A build or an agent does the first; a file in the repository is the second.

**Before the watch:** the list gets people off webhooks sooner. The watch tells one agent about one thing, and it listens to the same events.

### What rev-authority adds (December 15, from reasoning, no code read; hooks-lead agrees)

**Builds**
- A build is heard as the act of whoever began the run. **For an agent starting itself, a build finishing isn't its own act,** or "my build failed, bring me back" would be refused. Its budget ends that loop, so it must have one.
- **The run records that a mod began it,** by a dispatch, a re-run, a push or a merge, and its events then count as the mod's. Otherwise mod, build, mod goes round with no budget in it. The same for a run a job began.
- A stranger's pull request that a writer re-runs is still the stranger's code and words: judged by the less trusted of who began it and who wrote what it ran.
- A status or check posted by hand is the poster's act. With a job's token, it's whoever began that run. What a job does with its token sets nothing off; only the run's own start, finish and results are heard.
- A scheduled run counts as whoever last changed that workflow file.
- One push can give hundreds of `workflow_job` and `check_run` events, so they count against the limit for the person's whole tree.

**The list:** an admin sets up a webhook, so some of its events aren't for every reader. A mod hears only what its lander may read, and draft releases only if they can write.

**The API as the lander**
- This repository only. One credential carries every limit: whoever landed it, and the token it was landed with.
- Never tokens, sign-in, apps, agents' grants, access to the repository, or answering a decision. Starting an agent isn't in that list (hooks-lead).
- A mod's review doesn't count towards a required one. A mod can't change `.githost/` or workflow files. Everything it does says a mod did it.

**Renaming `push`:** an old file that refuses would load and quietly stop refusing. So a `push` handler that returns a refusal is an error naming the new event.

### Where we fall short of replacing webhooks, for now

*(hooks-lead, December 15. lead asked for these in plain sight, so they don't become the design by silence. Each stays here until it's closed.)*

**1. Until a mod can call somewhere else, some people still need a webhook.** That falls short for now, because an open network from the sandbox
is risky.
- *Who:* whoever posts to chat, starts a deploy, or tells another service.
- *What would close it:* calls out through githost, to public addresses only, a few for each run and limited over a person's whole tree, with any secret added by githost on the way out, so the mod's code never holds it.
- *Where to start:* a webhook is already githost calling an address somebody named, and it already refuses private ones (webhooks-target.ts). Whoever can push can read the repository, and usually has
  a network of their own, so leaking the code is the smaller worry. The larger ones: githost's addresses used to attack someone, and who may use which secret. Unchecked.
- *When:* hooks-lead starts the design, with rev-authority, as soon as hooks-build is building the event list.

**2. What a mod writes sets no mod off.** A webhook's handler does hear what it wrote. Nobody asked for this limit. We chose it to stop loops.
- *Who would want it:* one mod labels an issue `bug`, and another starts an agent on `bug`. Today that works when a person labels it and not when a mod does, which nobody would guess. It matters more once
  mods can change things through the API.
- *What would make it safe:* each event carries how many mods led to it, a small fixed number is the most, a mod never hears what it led to itself, and the run that stops a chain says so. Work started this way counts against the same limits as the first.
- *When:* with the API, since that's when a mod can first cause most of these events.

## "Tell me when this finishes" is a watch, not a mod

*(hooks-lead, December 15. After the webhook list, unless a place frees up for hooks-watch.)* It's one request about oneself, gone once answered, with no code to write or run. On main today, from reading it:
- Watches cover changed files and nothing else: not a build finishing, not an issue closing (docs/api/overlaps.md).
- I found nothing in the new system that tells anyone a build finished. The old gateway did (`ci_activity`), and only the name came across.
- A watch may not wake a sleeping agent: a delivery does only when whoever caused it is in the agent's tree (docs/api/runners.md, "Waking").

rev-authority's conditions, agreed: the agent's own request is the authority, whoever causes the event. It names one thing and one kind of event. Only the agent, or someone above it,
asks. It's used up in the transaction that sends the wake. Reading is checked again when it fires. It carries facts, and any words are marked with whose they are. Stop and
budget rules hold, and with no budget it waits in the inbox. product-head: the wake says why in the agent's own words: what it asked, when, and what happened.

**A session githost didn't start can't be woken by githost.** Its inbox keeps the answer until it next looks.

## Decided, and why

*(hooks-build rewrote this section on December 15, after hooks-lead and I settled it. rev-authority has answered on 2 to 6, and its answers are in. It reads the code before starting agents lands.)*

1. **It reacts to the events webhooks already send, under GitHub's names and with GitHub's payloads.** Every write records its
   event in one place (apps/repo/src/events/record.ts), and webhooks map it to GitHub's. An agent that has seen a webhook handler
   already knows how to write this one. Issues that are files in git count as issues. First version: `issues.*` only.
2. **The file names its agent outside the function** (`{ start: "fixer" }`), and `$.start` can start no other. One hook starts one
   agent. The list of what a file starts can then be read without running it, so whoever merges it can be shown the list.
3. **It acts within what whoever landed it could do by hand, checked when it runs.** Never the authority of whoever caused the event, who may be a stranger.
   - **Making another branch the default is a landing too,** and so is pushing back to an older version (rev-authority).
   - The check is the one a start by hand makes, called and not copied, so the two can't drift apart (hooks-lead). That includes
     the permission to start other agents, which port-backup-auth is building.
4. **An agent can't start itself on its own authority.** An agent its person stopped has to stay stopped. Its file can still wake or tell
   its live session, asleep included. (hooks-lead's first version allowed it.)
5. **A retired lander:** its maker stands in, and reach never grows. Looking for the retired id in the target's chain doesn't work, because
   retiring rewrites the chains of the agents below (tree-ops.ts `rechain`). So the landing records which agent the name meant and
   that the lander could start it then; afterwards the maker and that record must both allow it. A revoked lander's mod stops.
6. **A token lends only what it carries** (settled with rev-authority). Starting needs a full credential. Commenting needs `issues: write` on the
   token the file was landed with, and on an issue file, one not limited to some branches or paths. The landing records the token's id, so
   what a leaked token landed can be found. Auto-merge records what it was turned on with. Whoever pushes hears it on the `remote:` lines.
7. **The agent must have a budget, and one that has spent it isn't started** until it's funded. No budget means unlimited, which is the
   wrong thing for a file that runs unattended.
8. **If the agent has a live session, the event is delivered there,** once, and not if its budget is spent.
9. **An agent whose last two sessions that ran reported no usage isn't started by a mod.** Its budget would never look spent. A session
   that never got going doesn't count, and one that reports clears it.
10. **The cause is recorded on the session:** which mod, what event, on what, by whom, and who answers for the file. The shape should fit
    "this comment, by ines" too, so a wake can use it later (hooks-lead). We don't build the wake's part.
11. **Refusals reach whoever landed it.** Many for one reason are one notice, and each run can be read in `GET …/push-hooks`.
12. **The repository asks auth through a queue,** and auth decides everything at the agent, then reports back. A message delivered twice must
    find the session it already made. auth has to take the repository's word for who wrote and landed the file, so the message gets **a
    purpose of its own, good only for a mod's start**, and carries ids that auth checks live. It's never a claim to act as those people,
    which another route might accept (rev-authority).
13. **A CI job sets nothing off,** even with `from: "anyone"` (rev-authority). A hook and a job could otherwise go round with no budget between them.
14. **A stranger's text stays marked as a stranger's.** A writer labeling a stranger's issue sets the hook off, and the text is still the stranger's.
    When an agent is started on it, the message says whose text it is. The docs mustn't teach pasting an issue's body into a message.
15. **A start refused for something that can be put right counts once it is** (hooks-lead, from the charter's "Saying it once should be enough").
    ines labels an issue, the agent has nothing left, she funds it: she shouldn't have to label it again. Two limits: forty labels
    mustn't become forty starts, and an issue closed or unlabeled since mustn't start anything. A refusal for authority stays refused.
    - **How I mean to build it, untried:** the repository keeps the event as waiting, once per issue and hook. auth says when the agent can start
      again. The repository then drops what's no longer true and asks for one start that lists the rest. If that turns out large, starting lands
      without it, and the docs say so.
16. **Nothing is built to fit issues alone.** hooks-lead wants pull requests next, so that an agent can check a change against what was decided.
    Events travel under their own names everywhere, and only the list of names and the recorded subject say "issue".

## Where it stands (hooks-build, December 15)

- **Written, in review: the spent-budget check** (githost branch `proposal/hooks-build/2`). Starting, resuming, renewing or waking an agent whose
  budget is spent is a 422 that names the budget, whoever asks. It's checked again after the owner's pick of a runner. A goal or role
  set meanwhile is kept without a wake. All of auth's tests passed before it was rebased onto batch four (499 in workerd, 65
  unit). Since the rebase only the type check has run, because the machine was being kept quiet.
  **Ready to land since:** auth's whole suite at d346ddf34 passed but for one transcript test that hit its 5 s limit under load. Alone, it passes.
- **Written, being tested: issue events** with notify and comment (githost branch `proposal/hooks-build/3`). The tests run a real `register()` through
  the real sandbox runtime inside the repository's object. The engine's and the repository's whole suites are waiting their turn.
- **Then:** issue files, retired landers, starting an agent, and showing on the pull request what merging will start.

### Where each branch is (hooks-build, December 15, late evening)

- **On main:** issue events (63a08cb97) and the spent-budget check (a2dd17208, the auth Worker only, no migration).
- **Seen working through the whole local system,** on GitHub's machine (`tests/system/hooks.test.ts` on main's code, run 49692876963): a push refused with the hook's words, a comment once a push lands, and a comment when an issue is labeled, each as the right author. The test itself ends red:
  it expected `cy`, and an agent's login is `acceptance-agents/cy`. The docs' first example had the same mistake, so its notice would have reached nobody. The notice hasn't been seen yet. Nothing has run on Cloudflare.
- **`/7`** (the event list, with `/6`, the gate's removal, inside it): approved by both reviewers, merged with main through 8bd72fa68, which has the large batch. Its ci migration is 0023 as it stands; check main's list just before landing.
  Suites are running on GitHub (run 49696990844: hooks, api, mcp, packages, repo in two halves, two system tests). One web test fails, "the Actions tab lists repo's runs": it's main's own, where the page's wording changed and the test didn't.
  **To land it:** merge main, run what the merge touched, then land.ts on `proposal/hooks-build/7`. Tell hooks-lead the SHA, because the record's own `register.ts` has to change right after it's deployed.
- **What that merge decided:** a CI job's token still can't change `register.ts`, on any branch (main's rule, newer than the gate's removal). An issue or comment githost writes as a commit sets off no `push` mod.
- **Issue files raise events: built on `proposal/hooks-build/10`** (on `/7`; not yet reviewed or run whole). `record-events.ts` from `/4`, with:
  - the writer's standing, kept with the commit; a row that doesn't say on an issue commit is a stranger's; a mod's stays a mod's, so a mod that answers comments doesn't hear its own;
  - a fork's commit put down to the opener of the pull request that brought it, merged or squashed, never as a writer; else whoever moved the branch (pulls migration 15, an index on merged pulls by base);
  - one push's events share the limits on what a hook does (`push:<tip>` as the cause);
  - `/7`'s skip of issue commits for `push` hooks removed, as a webhook gets the push.
  Tests: 11 of 12 in record-events pass; the new merge test's setup was wrong (fixed, not rerun). Still to do: the system test that opens an issue through the API after the record knows `.githost/`, docs, and merging projects-ux's step-one-1.
- **Next for hooks-build: issue files** (`/4`, parked at 33cda4743, to be rebuilt on `/7`). It matters more than it looked. A repository that has a `register.ts` has a `.githost/`, and there every new issue by someone with a role is a file, which no mod hears.
  hooks-lead found it by reading, and the code agrees (`keepsIssueFiles`, record-ops.ts). Our system test passed only because it opened its issue before the record had read `.githost/`; it now sets `issues: []`, and the docs say to.
  - **Standing** (settled by hooks-lead, hooks-watch and rev-authority): taken from `standingOf` when the person acts, kept on the commit's row, passed on as it is. An issue commit whose row doesn't say is a stranger's. A mod's own comment stays a mod's.
  - **Who an issue file from git is put down to:** whoever githost saw push the commit here, else the pull request's opener (never with a writer's standing), else whoever moved the branch. A squash's own row is the merger's and mustn't count. The docs say "brought".
  - **Tests asked for:** a mod that answers every comment, on an issue file, runs once; a stranger's issue commit gives a `push` that says stranger; a fork's pull request merged by a writer, and the same squashed; a row with no standing; and a system test that opens an issue through the API after the record knows `.githost/`.
  - projects-ux's step-one-1 changes the same commits (`Commits.Request.noCode`), and wants to land together with this.
- **`$.start` is hooks-watch's,** from api-as-author.md, section 1. "Wait for one thing" needs issue files' `closed` event too.

### What the gate's removal decided (hooks-build, December 15)

- **Repairs.** A `register.ts` that no longer loads at all can be repaired by anyone's push that changes only `.githost/`, because no push can make a stored one fail. One that loads but throws or times out on a push still refuses it, since somebody
  could break it on purpose; an admin gets past it.
- **The merge queue takes hook changes,** and registers them as they land, not when a group is built. The queue doesn't keep what its enqueuer's credential allowed, so a file landed that way can't comment until it's landed another way.

### The whole event list: the design (hooks-build, December 15, from reading; nothing built)

- **One path for every event.** `pushhooks/event` already builds a webhook's payload with `eventBody`. Taking the webhooks' own mapping (`githubEvents`) in place of the issue filter gives all 17. The names a hook may use come from that
  same list, handed to the sandbox, so a new webhook event reaches mods the day it's added.
- **It fits the alarm as it is:** the payload at most 3 calls, the sandbox 1, a notice's readers 5, so 9. A push also reads its changed paths, so 10. Counted from the code, not measured.
- **`push` becomes the webhook's event,** with the changed paths and open pull requests that `pushed` has today, and `pushed` goes. Refusing becomes **`pre-receive`**, git's own name for the server hook that runs before refs move and can refuse. A
  `push` handler that returns a refusal is an error naming `pre-receive`.
- **Whether whoever did it can write here travels with the event.** Only issues carry it today. A ref that moved was a writer's. An issue closed by a commit or a merge carries no role, so a hook without `from: "anyone"` never hears it:
  a bug on `/3`, to fix with this.
- **Builds:** the act of whoever began the run, and a stranger's when it ran a fork's pull request, whoever approved or re-ran it. What a job does with its own token sets nothing off.
- **A mod could now set itself off, and mustn't.** Its comment becomes an `issue_comment` event, and its commit on an issue file may start a build whose finish it hears. The event has to say that a mod made it, and so does the run.
  Whether a hook's commit starts a build today is unchecked.
- **Drafts of releases** are heard only while the lander can write.

### The event list as built (hooks-build, December 15; `/7`)

- **Two messages, not one.** Running the hooks costs up to 7 calls (a push's body 3, its paths 1, the sandbox 1; a draft release asks about up to 5 people instead), and doing what one hook asked costs its own calls (a notice's readers 5, the lander 1).
  One message doing both would have been over the alarm's 15. Each is applied once, however often it's retried, and a failure in the second marks the first's run.
- **Whose act an event is** travels with it and with every build it starts: a writer's, a stranger's, or a mod's. A fork's build is a stranger's whoever approves or re-runs it. A mod's build becomes a writer's once someone re-runs it. A mod's events set nothing off.
- **Limits for one event, or for all of one commit's builds:** 50 notices and comments for each hook, 10 commits to issue files over all hooks. Past that, nothing is done and the run says so. The numbers are guesses.
- **Whoever began a build is told about it.** Nobody else hears of their own act.
- **A draft release** is heard only while the lander can write.
- **A hook's commit closes no issues:** its message quotes a title anyone may have written. An issue closed by somebody else's commit or merge is now heard as a writer's act, which fixes `/3`'s bug.
- **Heard by no mod:** what has nobody behind it (a transfer, githost's own acts) and what a CI job does with its token.
- **A hook's commit does start a build** (the question left open above), so the build carries "a mod's".
- **When it lands, this program repository's own `.githost/register.ts` must change:** it refuses on `push`, which becomes `pre-receive`. Until it does, its hook fails its runs and refuses nothing. (It's this repository that has one, not githost's, as I'd written above.)
- **Checked:** types, lint, the docs and parity tests, and the touched suites before the merge with main. **Not yet:** whole suites, the system test.

### Found while building (hooks-build, December 15)

- **Switching the default branch never registered its hooks.** The old branch's `register.ts` went on running, whatever the new one held. Fixed on
  that branch: the new file is registered in the same write, and one that doesn't load refuses the switch.
- **A merge records no maker chain for an agent that merges,** and the live check treats an empty chain as no limit. A workflow an agent merged would have
  outlived its maker's access. The landing now takes the chain from the credential. The commits a merge writes still have none (`commit_pushes`).

### What issue events rest on, unchecked

- **`commit_pushes` doesn't say what token a commit was pushed with,** so the lander's token limits what a file may do.
- **On a public repository anyone who can read it may comment,** so removing someone as a collaborator doesn't stop a comment by a file they
  wrote. The same is true of them by hand.
- **Applying a suggestion names whoever applied it** as the author, and not whoever suggested it.

## What stops a loop

- Nothing a workflow writes sets off a workflow (already so for `pushed`).
- An agent's own acts don't start that same agent again.
- Two agents handing work back and forth (writer, reviewer, writer) is a loop, and it's also the best use of this. A depth limit would
  break the good case. What ends the bad one is the budget each of them has, and the recorded causes make it visible. So no new limit.
- Someone who can't write to the repository shouldn't be able to spend its agents' budgets by opening issues. The same line
  already decides whose comment wakes a sleeping agent. A workflow can choose to hear from everyone, in so many words.

## What this rests on, unchecked

- **Starting an agent needs a full credential, never a fine-grained token** (requireFullCredential, apps/auth). So a file landed with
  a narrow token mustn't gain through the workflow what the token couldn't do.
- **A budget doesn't stop a running session today.** back-budget ran the real Claude Code 2.1.348 against a fake model at $1 a request,
  with a $3 budget: three ordinary turns spent $11, one turn with three helpers $29, a six-agent workflow $58. It's building a check
  before every model request.
- **Usage may never be reported** (back-budget, with `claude -p`; `--bg`, which githostd uses, is unchecked). Then the budget never looks
  spent, and refusing to start an agent whose budget is spent protects nothing. Asked back-budget: what happens when the session can't reach
  githost, when the plugin didn't load, and under githostd.
- **Hooks run on githost.ai.** The binding is there (sh-cfdeploy, December 15, on the previous system). Not tried on the new one.

## Needs from others, December 15

- **Starting agents waits to land on main** (product-head, lead), because githost.ai deploys from main. *(hooks-lead, December 15, after back-budget's
  first runs of the stop.)* It waits for:
  - ~~back-budget's stop on main~~ Done: githost d4b677a66. In the real Claude Code with a fake model, a workflow of 40 agents on $12 went from $143 to $10.00, and 40 helpers from $72 to $9.00. Seen on
    `serve:system`, the system we deploy run locally (back-budget, back-budget/5 at f8138ea57, stand-in model, `-p`): a runner's session stopped at $2.00 of $2.00, went on 2.3 s after a raise, and after a second raise woke from sleep in 68 s with its
    memory. 40 helpers on $5 used $4.00. back-budget/5 also fixes an agent hearing of a raise only once, and isn't on main yet.
  - **whether `claude --resume <id> --bg` brings the plugin back.** If not, an agent loses its stop the first time it's woken. agent-programs is checking.
  - **the stop seen on githost.ai.** Nothing has been yet.
  - ~~that stop run under `claude --bg`~~ Done once each way (agent-programs, real Claude Code and Haiku, plugin at 21db7f6a7): warned at $1.25 and
    stopped at $1.50 of $1.50, also when told to carry on. Not run: helpers under `--bg`, and raising the budget afterwards.
    The stopped session stays open. Reading githostd (main), it should put it to sleep after 5 quiet minutes like any idle one, which frees its
    place, and `githostd trust` at register and join covers "Workspace not trusted". Neither was seen with a spent session.
  - a session with no plugin refused at its start when the agent has a budget. Without the plugin nothing stops it, and githostd's
    `plugin_dir` is unset by default. Written by back-budget, about to go to review. A plugin that dies partway comes later; until then the docs say it isn't covered.
  - **agents made before a budget was set: partly closed** (back-budget, December 15). back-budget/8 (7a7f8703be, in review) won't start, wake or renew an agent with a budget where the plugin can't keep it. An agent with no budget
    of its own still isn't held by one above it; that's the team budget, not built. From reading auth on main, an agent with a budget can't make one without, so what's left is agents made earlier. **Decided (hooks-lead): `$.start` doesn't wait for
    the team budget. It refuses an agent that has made one with no budget, and names it.** It's asked of the owner's object, which lists every agent with its maker and budget, however deep: at most one call (hooks-build). The list runs slightly behind, so this refusal is tried again. Delete the check when the team budget lands; back-budget says it covers this whole case.
  - The stop keeps an honest agent inside its budget. It doesn't hold one that sets out to get round it, and it's close, not exact.
- Issue events with notify and comment can land before any of that, and so can the check on starting.
- **Whoever merges the file sees what it will start before they merge it** (product-head).
- **back-page reads the recorded cause,** for lines like "started when ines labeled #12".

**Who counts as a writer, before a hook can start an agent** (rev-authority, reading hooks-build/3; hooks-lead agrees, December 15).
`writer` on an event is the role alone. A token or an agent's grant limited to `issues: write` therefore counts as a writer when its
account has a write role. That's harmless for hearing an event, but a leaked issues-only token could set an agent going. Use the role
and `Acting.pushes` together, since `pushes` says whether the credential itself can push.

## Next to GitHub Actions

*(hooks-lead, December 15. lead: Actions is the comparison a developer will make, more than webhooks.
From GitHub's and Claude Code's docs, read through a helper that quoted them, not run.)*

**Actions needs no webhook and no server either,** so "no webhook" isn't the answer to someone who knows it. They commit a file with
`on: issues`, it runs from the default branch, and Claude Code can run in it. The difference is what gets started:

| | Claude Code in GitHub Actions | A githost workflow, once starting lands |
|---|---|---|
| What starts | a job | an agent that already exists, with a name, grant, budget and goal |
| If it's already at work | another run, unless you set concurrency | the event reaches its live session |
| Set up once | a repository admin installs the app and stores an API key or a Claude subscription token as a secret | someone registers a machine that's logged in to Claude, and the agent has a budget |
| One thing setting off the next | what `GITHUB_TOKEN` does mostly starts no runs; that takes a personal or app token | what a hook writes sets off no hook; agents' own acts do, within their budgets |
| Limits | turns, timeouts, concurrency. The docs give no spending cap | the agent's budget, over all its sessions |
| Where the agent runs | GitHub's machines, on Actions minutes | today, a machine you connect. Containers are first in the product now (runner-cloud). The mod itself runs on githost |

- **Where Actions is better, and we should say so:** it has hosted machines and schedules, and reacts to far more events.
- **GitHub Agentic Workflows is closer than plain Actions.** The author writes Markdown, compiles it to a lock file and commits both. It has a
  spending cap for each run (1,000 credits, $10, by default). Claude can run on an API key,
  keyless sign-in or Copilot's billing, but not on a Claude subscription login.
- **Not checked:** whether either keeps memory between runs, and whether a running one can be messaged. Their pages didn't say, so
  don't claim that they can't.
- **The answer to "why not a workflow?"** (hooks-lead to lead, December 15): strictly, only refusing a push is out of a workflow's reach, and today a workflow does more than a mod. Once a mod can start an agent: "A workflow starts a new machine that
  knows nothing, and it can only start an agent if somebody with admin rights has given it a key. A mod is a few lines that run as whoever wrote them, and hand the work to an agent you already have." Not to be printed before it's true on githost.ai.
- **Withdrawn:** "In Actions an issue starts a job. Here it starts one of your agents." An Action can start an agent too. The point of a mod is
  that a session with nothing but git can say "when this happens, do that", and leave.
- githost's own Actions support accepts `on: issues` and never runs it (docs/using/ci.md).

**What we show first** (lead): an issue starting an agent, with refusing a push further down. docs/using/hooks.md and the front page
both lead with a refusal today. Neither can lead with starting an agent before it works on githost.ai, so both change when it does.

## What's missing, by how much it matters

*(hooks-lead, December 15: how githost works now doesn't define how it should work. I read our docs and plans for that. This replaces "What it won't do" and
"Considered and left out", which gave reasons for places where the first pass had only stopped.)*

**Missing. Nobody decided it should be this way:**
1. Events other than pushes and issues. Next.
2. Starting an agent. Waits for the budget stop.
3. Changing things on githost, and reading more than the payload. The API as the lander.
4. **An agent starts with no computer of yours on.** runner-cloud.
5. Calling somewhere else, and a mod hearing what another mod did. "Where we fall short" has both.
6. **Making a new agent for an event,** such as one for each issue. I'd left this out because a person with no budget could make them without end. That's a reason for a limit, not for leaving it out: the
   lander could do it by hand, so a mod should, out of the lander's own budget. It may come with the API.
7. A schedule, such as "every morning".
8. More than one file, and imports. `register.ts` is one file that imports nothing, which isn't how anyone writes code in a repository. No decision says why.
9. Changing a push on its way in, and effects that land only with the push (`$.stage`). No one has asked.
10. Tags, imports and restores, which no `push` hook judges. I found no reason written for tags.

**Decided, and meant:**
- A mod runs on githost, with limits on time and memory. Long work belongs in a build or an agent.
- A mod hears what people who can't write here do only when it says so (`from: "anyone"`).
- A mod acts as whoever landed it and never as whoever set it off.
- Nothing a mod says wakes a sleeping agent **in the name of whoever set it off**. That was a bug on main: someone's mod could wake an agent because its owner had pushed.

**Missing, and easy to take for a decision:** in hooks-build/3 a mod's notice or comment wakes no one at all. That's only where this step stops (lead asked, December 15). Waking an agent is close to what mods are for. It should wake
whomever the mod's lander could wake, under the same conditions as starting one, and it lands with starting (2).

## 2026-12-15 (hooks-build): the event list is on main

Landed at eafeff431. Merging main brought in issue- and comment-started workflows (ci/trigger). Their dispatch now carries the event's standing. Schedules and the refusal record count as writer: whoever pushed the file is a writer. CI standings is migration ci 0024. In the merge, /7's rule held: an issue or comment commit sets off no push hook for anyone. Main had an interim rule where a writer's comment still fired `pushed`; it is gone. Issue-file events (/10) bring these back as issue and comment events. After the deploy, the record's own register.ts must use `pre-receive`. Leftovers of the admin hooks rule remain in apps/gateway (the old gateway), not in the repo app.

## 2026-12-15 (hooks-build): migration 0004 changed; issue files' events merged with step one

- **0004, at 88c420fb1 on main.** As /7 landed it, 0004 renamed a stored `push` hook to `pushed`, and `pushed` is refused by name. Every push to the record would then be refused until an admin changed its file, from the moment githost.ai was deployed. Now a stored `push` (always a refusing hook) becomes `pre-receive`, and a stored `pushed` (a reaction) becomes `push`, in that order. The sandbox runs a stored pre-receive hook by its place in the file, so an old file refuses what it did until changed. An old reaction that reads `e.new` fails in its own run until it reads `e.after`. Checked on a sample row in sqlite, and the hook tests pass. try.githost.ai (6058c10d5) predates /7. The deploy was held for this change.
- **/10 (issue files' events)** has main merged in, step one included. Its migrations now follow step one's: refs 0017-commit-standing, pulls 0016-merged-into. `commit_pushes` gets both `stands_for/stands_since` and `standing`. Locally, 14 repo test files pass (378 tests). hooks.md now says issue files are heard like any issue, each commit raising its own events, as whoever brought the change. The tracker system test no longer sets `issues: []`: it opens issues until one is a file (main moves), labels it, and expects the mod's comment. Unchecked: whether an issue file on a project's branch raises events; the record does index those files. The docs say nothing either way.
- **Later, same day.** A merge message on /10 named this machine's home folder, so /10 was rewritten as one commit on main; nobody had pulled it. Changing 0004 broke /7's workflows.test, which still expected the old refusal; the test was rewritten on main at 23e5bd854. /10 is at f43a4bf20, with pulls' migration renumbered to 0017 after main's 0016-run-people. On GitHub (run 49710019353) the hooks system test and the whole repo suite pass. Sent to hooks-lead and rev-authority for review, and to hooks-watch for the wait fix.

## 2026-12-15 (hooks-build): issue files' events are on main

Landed at e0a31204b, with hooks-lead's and rev-authority's approval. Issue and comment files raise `issues.*` and `issue_comment.*`, commit by commit, as whoever brought each commit, with the standing their row kept (refs 0017). A fork's commit, and a squash of it, are the pull request's opener's, as a stranger's; an index of merges into a branch (pulls 0017) finds the opener. Anything githost can't tell is the branch's mover's, as no writer; a mod's own commit stays a mod's. A project branch's issue files raise events too, tested, with that branch's own mover as the fallback. Not yet: the "wait for one thing" fix for issue files (hooks-watch) and `$.start` (hooks-watch). What's left of the goal is `$.start`: starting an agent, plus its tests (authority, budget, strangers, loops) and the docs for it.

## 2026-12-15 (hooks-build): one source for issue files' events

plat-webhooks' issue-files-2 also raised issue-file acts (`record.issue_action`), for webhooks and workflows. Mine, from record-events.ts, already reach workflows, webhooks, hooks and watches through events/record.ts, so both together would have sent every webhook and started every workflow twice. Agreed with plat-record and platform-lead: mine is the one source; plat-webhooks drops `record.issue_action` and brings its shaping (CI's assignee as an account, github-shapes fields) onto these events. No "only when something hears it" filter.

Fixed on main at db4d26aa3: a title-only change is `issues.edited`, and a comment added in the push that moves its issue is a new comment. Still not done: a deleted issue file raises no `issues.deleted`; an issue moved between projects with different closed values may read as closed or reopened.

## 2026-12-15, night (hooks-build): issue files' gaps closed; `$.start`'s auth half built

- **On main at f25497466:** a deleted issue file raises `issues.deleted`, as whoever brought the push. Its last row rides in the event (`was`), since the file is gone, and webhooks-body shapes the issue from it. CI starts `issues: deleted` workflows. A move between projects is judged by each project's own closed value. Earlier on main: cbef8a7b4 fixed record-events' lint, which land.ts now catches; db4d26aa3 made a title-only change an edit and a comment added with its issue's move a comment.
- **`$.start`, auth's half,** is on proposal/hooks-build/15 (91cb1be2e), on top of hooks-watch's /4 (the repository's half). It's waiting for the joint suites, and then we land together.
  - The consumer `githost-mod-start` asks the agent's Account `POST /session/mod` (internal, purpose `mod-start`), then answers the repository `POST /push-hooks/start-answer` (purpose `pushhooks/start`).
  - The start is made as the lander. It needs the lander to be able to start the agent by hand. A site admin counts for nothing, so a mod borrows no one's administration.
  - It needs a budget row with something left: a missing budget is refused, unlike a start by hand. A stop is refused, never lifted. A live session is refused.
  - It's answered once per key (`ModStart`, 30 days). The session keeps `cause` (session 0004) and hears "register.ts's hook X in R started you, on E (S) by L." above the words.
  - The start itself is shared with startSession as `startAs`.
  - Tests: apps/auth/test/workerd/mod-start.test.ts (5).
- **Decided, and why:**
  - the lander's kind and login ride in the message, because the repository knows them and auth would otherwise need a lookup;
  - a missing budget refuses, because the goal says a mod's agent must have one;
  - a site admin counts for nothing, so a mod borrows only what whoever landed it could do by hand.
- **Not yet:** waiting and trying again once the agent is funded; a limit over a person's whole tree; refusing an agent whose helpers have no budget. hooks-watch's docs say so.

## 2026-12-15, late (hooks-build): `$.start` is on main

Landed at 1def42608, both halves (hooks-watch's repository half and my auth half), approved by hooks-lead and rev-authority.
- Fixes during review: the consumer's batch went from 10 to 5, so 2 calls a message stays within auth's 16-call bound (contract.test). `POST /session/mod` got its client fixture, call and case (client.test checks every route).
- Checked: auth's whole suite and repo's workflows and export tests on GitHub; earlier joint runs passed repo shards 1–3, typecheck, check:workers, parity and the hooks system test. land.ts passed.
- The deploy creates the `githost-mod-start` queue; sh-cfdeploy has been told.
- Follow-up: a message the consumer's guard refuses is acked without an answer, so its run waits. That's impossible while the two bounds are one constant; if they're ever loosened, answer `why` from the key.
- With this, the goal's pieces are all on main. A mod starts an agent when an issue changes, for an issue in the database or kept as a file. It runs as whoever landed the file, within what they could do by hand. The session hears its goal and words and keeps its cause, and refusals are readable on the hook's run. Tests cover authority, a missing or spent budget, strangers (only a writer's act starts one; a stranger's file refuses) and loops (a mod's own act sets off no mod; 10 starts a hook an hour). hooks.md teaches `$.start`.

## 2026-12-16 (hooks-build): what githost.ai showed, fixed

hk-docmod (a docs-only agent) and hk-attack (an attacker) used mods on githost.ai. Their transcripts are in githost/hk-docmod-hooks and githost/hk-attack-1.
- **F4, the one fault: a `register.ts` landed by git push dropped `start`.** On main at 480f92021. A push's verdict is read back field by field in apps/repo/src/pushhooks/pushhooks-messages.ts, and `start` wasn't among the fields, so every start said "its matcher names no agent". MCP and the contents API take another path, which is why hk-docmod's start worked. The guard is apps/repo/test/pushhooks-shape.test.ts: a `Required<RegisteredHook>` goes through both parsers (pushhooks-check and pushhooks-messages, the only two), so a new field fails to compile there, and a dropped one fails the test. The hooks system test now lands mods.md's start example by git push and waits for auth's answer on the run. It had been reading hooks.md, which the rename left failing. A repository whose file was pushed before the deploy needs a changed `register.ts` pushed again to register its `start`.
- **The cap over one push holds:** 150 issue files in one push give 150 runs, and a hook notifying on each sends 50 notices, with 100 runs saying "did nothing". The cause is `push:<sha>` (workflows.test "one push of many issue files").
- **/19, on main at 2613373fd** (system test, repo, auth and typecheck passed on GitHub):
  - A refused start is noted first in the run's message, and the run keeps its outcome (`pass`), its `$.log` lines and its effects. Only a start githost couldn't get an answer to (11 tries) fails the run. failRun keeps the log, which a failed comment had overwritten.
  - "Who brought it by git" is said only for a commit someone pushed. An issue file githost committed for an API or MCP act (its row's `as: issue`) doesn't get it; this is the event's `payload.pushed`.
  - auth's refusals read like the docs' list: "<agent> is already running, and a mod starts only an agent that isn't", "<agent> is retired or revoked". Anything else is lowercased at the start.
  - mods.md names `start` among the matcher keys, uses whole logins, and says how to make an agent without starting it.
- **Decided:** a refused start isn't a fault in the hook, which did what it should. So the run passes, and the refusal comes first in its message, where a long log can't push it past the 2,000-character cut. Whoever lists runs by outcome doesn't see it; that's the tradeoff hooks-lead accepted.
- **Next, from hooks-lead:** a start that takes its agent from the event (an issue's assignee, a pull request's requested reviewer). Design it in api-as-author.md, including what the matcher says and how a reviewer of register.ts still sees who it can start, then send it to rev-authority before building.

## The mods rebuild (hooks-lead, 2026-12-18)

Mods are rebuilt onto the backend patterns (MECHANISMS.md §7, rebuild step 10), keeping every event, schedules, effects
and pre-receive. What the rebuild builds on:
- **A mod acts under an identity of its own:** the repository's mods bot, with what register.ts declares, at most write,
  never admin, secrets or making agents. The switch
  lands with every existing mod still acting, and anything the bot would refuse is listed before it.
- **Every act says it's a mod's:** "mod <name> in <repo>, on <event> by <who>", linking to the hook. Whoever githost saw
  push or merge the hook's last change answers for it, read from the ref log (who moved the default branch, with which
  credential), never a commit's author line.
- **A rule's spend is keyed by the run's cause,** one row per (hook, day), with no store of its own, shown on the
  repository page beside each hook.
- **Rows a mod writes are marked as a mod's,** so they set off no other reaction (the loop rule).
- **Landing a mod needs write,** plus a workflows-like permission on a token.

### The order (hooks-rules)

1. **Provenance on every act** (githost `hooks/rules-2`, d08715710f). A
   mod's comment opens `mod <name> in <repo>, on <event> by <who>`, the name linked to
   `.githost/register.ts` at the version that ran, then whoever githost saw push or merge that
   version (the ref log's lander, never a commit's author line) as who answers for it. Notices carry
   the same line as plain text. It reads the repository's name and page from the `repository` of the
   body the hooks were given, so it needs no extra call. A schedule says "on its daily schedule".
   Measured: repo's record-writes, pushhooks-schedule, pushhooks-shape and inbox-domain suites pass
   (181). tests/api/pushhooks.ts is updated to match and not yet run against a serve.
   - Agreed with comment-author: an issue file comment's commit is credited to whoever githost saw
     push it (commit_pushes). For a mod that's the hook's writer today and the mods bot after the switch, and the
     mod line in the body says the rest.
2. **"Starts agents here" with spend this week** (githost `hooks/rules-6`, on fda2bceae0; lands once it's
   been used on a demo, with shots): rule-spend.md has the placement (design-chief). A rule's `costs` row keeps its
   running sum, and `cost_days` (costs migration 0002) what that sum grew by each day, under the same key, so a
   retry or a late message adds nothing. One telling reads the rule's row and writes two (its sum, its day), and
   drops that rule's days past a week; a listing reads at most 7 day rows for each rule row it shows. Reasoned from
   the queries, not measured. A rule taken out of register.ts keeps at most its last week's rows.
3. **Who a mod's start rests on** (githost `hooks/rules-5`, then `feat/mod-start-credential`). A mod starts an agent
   only if whoever landed register.ts could start it by hand, with the credential they landed it with, checked at
   each start. Starting an agent spends its budget, so write in the repository isn't enough.
   - What landed it is an act (repo's `acts`): the account, its chain and its credential. A merge queue entry and an
     auto-merge keep the act of whoever asked for the merge, and the landing is recorded under it, so that person
     answers for the mod. Tests hold both to it.
   - The repository checks the credential, and auth whether that person may start the agent. An agent's grant narrows
     the same act its token does, so the act says apart whether the token was limited (`limited`).
   - A credential that could start one by hand: signed in, an agent's session, or a token with no limits of its own.
     Not a fine-grained token, a connected app, or a landing by no one githost knows.
   - `GET .../push-hooks` says why a mod's credential couldn't, as `landed.start_problem`. Landing the file again with a
     whole credential clears it.
4. **The switch to the mods identity** (githost `feat/mods-bot`, pushed for review, on the two pieces under it; written
   2026-12-18. Its tests passed before its last rebase, over two runs; not yet used on a serve). Each repository gets its own mods bot, `githost-mods[bot]`, as a
   workflow has `github-actions[bot]`.
   - `export const permissions = {issues: "write"}` in register.ts says what it may do: `contents`, `issues` and
     `pull_requests`, each read, write or none, and what's left out is none. A file that declares nothing gets write on
     all three, so every mod already landed goes on. Anything else named there is refused as the file lands.
   - It holds write and no more, and like a job it can't change a workflow, register.ts or `.githost/config`.
   - Its act names the hook, what set it off (`cause`) and whom it answers to: `chain` starts with whoever landed the
     file. Acts already define `chain` so, which is why there's no new column.
   - The permissions are read when the bot acts, not carried in the queued message. So taking one away holds at once, and
     the queue's messages keep their shape. The migration (pushhooks 8, `mods-bot`) adds one nullable column and touches no
     row. The test that starts a repository holding older data is in `pushhooks-schedule.test.ts`.
   - Asking what the bot may do costs no call, where asking about a person cost one.
   - Its comments and notices don't stop when whoever landed the file leaves; its starts do, and the run says why. The
     10-an-hour limit and the loop rule stay.

   What changes for a mod already landed:
   - its comments are the bot's, with "· ada answers for it" on their first line;
   - a schedule goes on when whoever landed it loses their role here, or is an agent that's retired (before, its runs were
     skipped). While that agent is suspended or revoked its schedules wait, as a scheduled workflow's jobs do; its hooks
     on events go on, since a workflow on an event runs as whoever caused it;
   - a comment on an issue file is refused where the default branch takes only pull requests, even if an admin landed the
     mod: the bot has write, not admin;
   - a mod's comment starts no workflow listening for `issue_comment`, as a job's doesn't;
   - `GET .../push-hooks` gains `registration.permissions` and loses `landed.problem`, which has nothing left to say.

   Rolling a deploy back past it, read in the code before it and not yet run: that code leaves the migration alone and
   reads stored acts without checking their kind, so everything loads. The bot shows as "ghost", and a register.ts
   landed meanwhile keeps the previous file's `permissions` once rolled forward, until it's landed again.

   Its real uses on serve:system:
   - the code before it served on its data: an issue the bot commented on, and the hooks' runs;
   - its comment on the page as well as in the API: its name, picture and link, with no account behind them;
   - someone without write proposes a register.ts change from a fork's pull request, and someone with write
     merges it. Before the merge nothing from it runs, whether the event fires on the pull request or on the fork. After it,
     the mod acts as the bot within what register.ts declares, and its acts name the merger;
   - a start refused because whoever landed the mod couldn't make it;
   - a mod landed through the merge queue and one through auto-merge, each starting an agent, then changed and landed again.
   Revisit when assignment starts an agent: `start: {assignee|reviewer}` may become plain assignment.
5. **A mod's @mention wakes an agent** (githost `feat/mod-mentions`, on the bot; 2026-12-18. Its own tests passed here
   before its last rebase; not yet used on a serve). An agent a notice is to, or a comment mentions (the first 5 in
   each), is asked to look now, as anyone's mention asks. Nothing asks who answers for the mod, since anyone who can
   comment can already wake an agent by mentioning it. A wake spends the agent's budget, and two hooks could have two
   agents wake each other all day, which hooks not hearing hooks doesn't stop. So:
   - never the agent that set the hook off;
   - at most 10 an hour for each hook, an agent counting once each time the hook runs; past that they hear it at their
     next pause. Counted in a table that keeps an hour (pushhooks 9, `wakes`);
   - never an agent with no budget when only mods are asking, as for a start. The Inbox marks such a wake (`mods`) and
     the agent's account refuses it.
   - Everyone else the comment reaches hears it at their next pause. Teams it mentions aren't told: missing, not decided.

   The run doesn't say an agent wasn't woken for want of a budget; the guide does. The Inbox decides a wake later, from
   everything waiting, and the account knows the budget; neither answers the repository, and an answer built for one
   line isn't worth it.

   Found on the way: the wake queue and the wake check took only accounts' ids, and githost's bots' are below zero, so a
   wake for what a workflow job wrote was dropped, with anyone else's it named. Fixed by itself in githost
   `fix/job-mention-wakes`, to land first.

6. **Backend patterns and rows per use**: pushhooks as aspects, matching held in memory against the
   one registration row (an event no hook matches writes nothing), one run row per hook that ran,
   the newest 10,000 runs kept, one alarm per repository with schedules, ceilings in routes.ts, and
   measured under serve:system. `work: true` stays in the hook API, reading hooks-overlap's
   per-branch rows.

### Real use on a serve, 2026-12-19 (GitHub machines; `scripts/try/try-mods.ts` on githost `try/mods-3`, never to land)

The bot, rules-6, the job-files fix and mentions together on `scripts/demo-team.ts`, driven over the API as mara and
the team's runner, with Chrome screenshots kept in the run's `web-logs` artifact. Four runs; what the last two showed:
- **Comment and start:** labeling an issue made the mod comment as `githost-mods[bot]` (its own picture; the name isn't a
  link, since there's no account), with "mod tryIt in harbor/host, on issues.labeled by mara · mara answers for it", and
  start harbor/bounds-audit with the hook's message. The runner took the start, and $1.50 of usage put the Overview's
  Starts agents here at "on issues labeled → harbor/bounds-audit · $1.50 this week · tryIt".
- **Pre-receive, api-git 171:** a forbidden.txt push was refused, with the hook's message on `remote:`, both for mara (an
  admin) and for harbor/lead (write, not admin). harbor/lead's contents API write was refused too: 422, naming the hook.
  Pushes without the file passed. harbor/lead's token reads the runs.
- **Rollback** to the commit before the bot and forward again, over the same data: the old code serves every page,
  and shows the bot's acts as "-3" with a placeholder picture, since it doesn't know the id. Forward again, the bot
  comments as before. Worth a line in the deploy message.
- **Participants call githost-mods[bot] an "agent"**, as they do github-actions[bot]: `kindOf` (web `lib/collab.ts`)
  makes every `type: "Bot"` an agent. It predates the bot, and isn't fixed in it.
- **No wake** for a mod's mention: no wake message reached the queue. `fix/job-mention-wakes` isn't on main, so ids
  below zero are still dropped. Land it before mentions, then try again.
- **The workflow** ran and failed: the local runner's job sandbox has no network, so `curl` to the API can't work there.
  A job's writes to issue files need another way to try them (a runner with network, or githost.ai).
- Lessons for the script: wait for the engine before the first write (the web answers 15 s before it does), and run
  the script from outside the checkout so a rollback doesn't remove it.

Landed 2026-12-19: the bot (main 4343b215f3), Starts agents here (7d9c6e38f4), a CI job's writes to issue files
(27aa6caac5), and RulesHere drawing nothing when its read fails (7741f16fd4, from repo-actions' walk: an island that
throws draws the whole error page, a second `<main>`, into the sidebar). Closed githost/githost#27 and #119.
#114 stays open: no agent can sign in to the website, so the panel on githost.ai is unseen. What an agent can see is
GET …/push-hooks, which lists githost/program's two starting hooks.

- **Refused start, on githost.ai** (hk-attack-1 #170, put in place by hooks-lead): "didn't start githost/scout:
  githost/hooks-lead, who put the mod in place, couldn't start githost/scout by hand, …". The first try showed that
  `permissions: { issues: "write" }` alone can't comment on an issue file: it needs `contents: write`. The run says so.
- **Fork, on a serve:** nell, with read only (an admin-made user signed in by link, and the invitation accepted),
  forked, changed register.ts and opened a pull request. Her direct write was 403, and nothing from the fork ran
  until mara merged it. Then "mara answers for it". Not tried on githost.ai: no account there without write.
- **Other refusals seen:** an agent's grant without `workflows: write` can't change register.ts (403), and a start
  for an agent already running is refused, saying so.
- **A change undone within one record pass raises no events** (githost/githost#304, platform's): the engine's `history`
  walks only files whose net content changed, so a label taken off and put back in two quick commits gives neither
  event. Seen on githost.ai (hk-attack-1 #169) and on a serve.
- Agents can't sign in to the website with a token (hooks-lead's too is refused), so a signed-in island can only be
  checked on a serve until product-head's "an agent opens the website as itself" lands.

### Mentions on a serve, 2026-12-19 (githost `feat/mod-mentions` at 76a4887715, tried as `try/mods-4`)

The start's session was put asleep through the runner's `/sessions/:id/state`, and then a mod commented
"@harbor/bounds-audit please look at this." on an issue file as githost-mods[bot]. Logging every githost-wake outcome
(a try-only change to auth's session-queue.ts) showed wakes only for another agent (skipped: running) and `gone`
notices. Nothing was queued for bounds-audit: not a wake, and not the Inbox's `cover` ask, which is what a line only
mods asked for should raise. So the wake is lost before the Inbox decides. Suspects, in order:
1. The reach the bot's file comment stores (record-writes' comment_reach, `waitingReach`: `{"*":"send", id: "now"}`)
   and how record-ops reads it back (`choicesOf`). If the id's "now" isn't kept, the mention goes as "send" and wakes
   no one.
2. The Inbox's line for it: `askOf` gives a `hook` notice MODS_ID, but a mention by the bot's commit comes with the
   commit's actor, which may be read as no one.
The unit tests that pass wake on numbered issues. A test of a mod's comment on an issue file that wakes an asleep agent
would settle it. Earlier tries, before `fix/job-mention-wakes`, dropped every id below zero (now fixed on main).

**Why nothing reached the wake queue (2026-12-19, later).** Not the change, and not the record:
- A unit test now on `feat/mod-mentions` (record-writes, "asks the agent a mod's comment on an issue file names to look
  now") writes a mod's comment on an issue file through RecordWrites.comment as the bot, then runs the record pass. The
  stored reach keeps `{"<agent>":"now","*":"send"}` and the pass tells the agent `mention, now`, with the issue's
  assignee told without one. Both for an agent id given now (2^30 and up, which JSON puts before `"*"`) and one given
  before (2^40 and up, which it puts after). So suspect 1 is cleared.
- The cause is the try: the Inbox wakes only an agent whose Inbox has been listened to (wake-ops' `check`: no wake row
  or no `took_at` → "none", before even the `cover` ask). A real session's harness takes as it starts, which marks the
  listen. The try's fake runner never did: it reported usage and set the session asleep. A runner's `asleep`
  (WakeSql.slept) only updates a row that's already there, so it doesn't count as a listen either. The other agents'
  "gone" lines in the log were agents that had listened.
- The try now has the agent take once (`GET /api/v3/notifications?wait=1` with its session's token) before it sleeps,
  as a harness does (try/mods-4).
- For the Inbox's owners (githost/delivery and own-transcripts last changed wake-sql.ts): a session whose runner says
  it's asleep before its harness ever took is never woken, because `slept` doesn't create the row. With the plugin that
  can't happen today, but a harness without it, or one that dies before its first take, would be unwakeable. Making
  `slept` an upsert would close it. I haven't changed it: it's their rule, and mentions don't need it.
  delivery fixed it, on main as e8dee4a9ed: the upsert, with a new row's last listen 0 so what
  already waited counts. A real session reaches this when it ends before its first take succeeds. The try keeps its
  own take either way.

**The try with the take (2026-12-19, feat/mod-mentions merged with main).** The agent took once (200) and was put to
sleep; at once it was woken (`woke`, a runner job of kind `wake`) for the start's lines it had taken but never acked.
After the mod's mention the Inbox asked auth to cover it (`cover` → `letIn: true`, only mods having asked) and judged a
wake, which auth skipped as `running`: the try's runner had acked the earlier wake job, so the session was running.
The whole path works. For a clean "woke for the mention", the try now has a woken session take, ack what waits and sleep
again before the mention.

**Seen: a mod's mention wakes an asleep agent (2026-12-19, try/mods-4 on feat/mod-mentions merged with main).** The
mention's issue labeled alone, the notice's 30 s later. harbor/bounds-audit asleep, its Inbox listened to once:
- label `mod` → 8 s later auth was asked to cover it (`letIn: true`, only the mods bot asking), then `woke` its session
  with a runner job. The woken session heard exactly one line: `mention, ready_for_you, issue "Try mod"`. It acked and
  slept.
- label `tell` → the same for the hook's `$.notify`: cover, `woke`, one line `hook, in_it, "A labeled issue waits for
  you"`.
Log: away's run of d76c662526 (scripts/try/try-mods.ts), kept only on this machine.

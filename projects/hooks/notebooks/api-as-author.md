# Starting an agent, and githost's API as whoever landed the mod

*(hooks-build, December 15. A design to argue with, for hooks-lead and rev-authority. Nothing is built or run. From reading main, hooks-build/7 and Cloudflare's pages on Dynamic Workers.
It builds on calls-out.md, and departs from it in two places, marked.)*

## What an author writes

```ts
export function register(on) {
  on("issues.labeled", { start: "fixer" }, ($, e) => {
    if (e.label.name === "bug") $.start({ goal: e.issue.number, message: "Find the cause and open a pull request." });
  });

  on("issues.opened", async ($, e) => {
    await fetch(`${e.repository.url}/issues/${e.issue.number}/labels`, {
      method: "POST",
      body: JSON.stringify({ labels: ["triage"] }),
    });
  });
}
```

`e.repository.url` is already in every payload, so a webhook handler's code works as it is, without its token.

## 1. Starting is an effect, not a call (departs from calls-out.md)

`$.start` is returned and done afterwards, as `$.notify` and `$.comment` are. The API's route for starting a session refuses a mod and names `$.start`. Why:

- **It happens once.** An effect is applied once however often the run is retried. A call can't be taken back, so a run that started someone through the API could never be retried.
- **Whoever merges can see who it starts,** because `{ start: "fixer" }` is outside the function. A name inside a `fetch` can't be listed.
- **It can wait.** "Refused for now, and counted once it's funded" (mods.md, 15) needs a message githost keeps, not a call that failed.
- **It needs no network,** so it can land before the door, and it's what the goal asks for.

**The path.** The repository queues one `pushhooks/start` per hook, which asks auth at the agent, under a purpose of its own (mods.md, 12). auth checks, live: the lander could start this agent by hand; the file was landed with a full
credential; the agent has a budget with some left; nobody stopped it. Then it starts a session, or tells the live one. Auth answers with the session or a sentence, which goes on the run. The session keeps the cause, in the shape `/7` already records.

**An agent whose helpers have no budget isn't started** (hooks-lead: nothing would stop them once it wakes them). The agent can't see this in its own rows. Its owner's object can, since it lists every agent it has,
who made each, and each one's budget, whoever gave it. One query there walks down to any depth and names the first without one. That list hears of a budget through a queue, so the refusal counts as "not yet" and is tried again. It goes when the team budget lands. *(hooks-build, from reading auth.)*

### What I'll build (hooks-build, December 15, from reading auth; nothing is built yet)

**The repository's side**

- `on(event, { start: "fixer" }, fn)`, and `$.start({ goal, message })` inside it. A `$.start` without `start`, or a second one in one reaction, is an error on the run. `goal` is the number of an issue here.
- One message, `pushhooks/start`: the agent's id from its login (1), the call to auth (1), and whoever hears a refusal (1).
- **Whoever set the mod off must be able to push here,** and not only hold the role. Someone with triage, or a writer on a token that can't push, can label an issue, and labeling would otherwise spend another's money. So there's a fourth standing beside writer, stranger and mod: **limited**, a writer on a credential that can't push. Mods hear it as a writer's act, for everything except starting.
- The landing must have been made with a full credential (mods.md, 6).

**auth's side: `POST /session/mod`, at the agent,** accepted only with a purpose of its own. The body has the hook's and event's key, the repository, the lander's id, the goal, the message and the cause. It answers started, told, or refused with a sentence and whether trying again later could help.

In order:

1. **Seen this key before:** answer with the session it made.
2. **The lander could start this agent by hand:** its person, or an agent above it. A site administrator's power doesn't count.
3. **The agent has a budget with some left.** No budget is refused for good; a spent one can be tried again.
4. **Nobody stopped it.** If somebody other than the agent ended its newest session, a mod doesn't start it until someone has, by hand.
5. **Its last two sessions that ran reported some usage** (mods.md, 9).
6. **A live session hears the message there,** and is woken if asleep. One that's stopping: try again.
7. **One call to its owner's object,** which holds the list of agents. It checks that the lander is still live, that no helper below the agent lacks a budget, and that fewer than 60 starts were made this hour over the whole tree; it counts this one and picks the runner.

| Where | Calls, at most |
|---|---|
| The repository's message | 3 |
| auth, at the agent | 4: people in an organization's chain 1, its owner's object 1, handing the runner the job 1, telling a live session 1 |

That's down from 6: what had been separate calls for the limit and the runner go to one object. The repository sends its own setting for how long transcripts are kept, which saves two more.

**The session** keeps the cause in a column of its own, in the shape `/7` records. Its first message opens with a line githost writes: which hook, what happened, who did it, and whether that person is a stranger here.

**Waiting** (mods.md, 15): one wait for each hook and issue, so forty labels are one start. It's tried again for a while, and dropped if the issue has closed or the label is gone. Refusals over authority aren't retried. If this turns out large, starting lands without it and the docs say so.

**What it rests on, unchecked:**

- The owner's list hears of a new helper, and of its budget, through a queue. A helper made in the last moments can be missed.
- That "somebody other than the agent ended it" can be told apart, in the session's row, from a runner that died. To check first.

### Taken over by hooks-watch (December 15): what I've settled, from reading auth; nothing is built yet

- **"Nobody stopped it" is one read.** Auth now keeps a mark when an agent is stopped, by itself or through someone above it, until it's started again or the stop is lifted (`StopOps.markOf` and `factOf`, apps/auth/src/stop). So step 4 refuses while that mark stands, and nobody has to tell a person's stop from a dead runner. A start by hand lifts the mark, and a mod's never does.
- **A standing is `standingOf`'s answer (apps/repo/src/repo/acting.ts), about the person who acted, when they acted.** Someone who may speak and not push is a `stranger`, also when githost commits their issue for them. `$.start` adds `limited`: a writer whose credential can't push. Every hook hears it as a writer's act, and `$.start` refuses it. Proposed to hooks-build, not yet answered.
- **The start by hand is `startSession`** (apps/auth/src/session/session-ops.ts), which takes its authority from the caller's own seal. A mod's start has no such seal, so the part after the authority check has to be shared and not copied. `requireRunnable` already refuses an agent that's revoked, retired or out of budget. It doesn't refuse one with no budget, which a mod's start must.
- **Auth's half is built on platform-lead's batch** (wip/platform-lead/next-5b), which rewrites parts of session-ops.ts and agents-ops.ts. The repository's half comes first.
- **Order** (hooks-lead): /7, issue files' events, "wait for one thing" for issue files, then this.

## 2. githost's API, through one door

```
mod's fetch → Door (hooks) → api's door for mods → the repository: whose run is this? → the ordinary route
```

- **Door,** in the hooks Worker, is what Cloudflare calls in place of the network. It's told which repository and which version of the file when the sandbox loads, and the mod can't see or change that. It rebuilds the request from its address, method, a few headers and
  body, drops `Authorization`, refuses `connect()` and WebSockets, and passes githost's own host to api. Any other host is refused until calls-out.md is built.
- **api's door for mods** is an entry of its own, reachable only through the hooks Worker's binding. So the hooks Worker still holds no key, and no credential is ever inside the sandbox.
- **The repository** is asked which run this is. It answers with a one-minute credential for that run and, in the same write, records the call on it: method, path, and the status once there is one.
- **The credential is a new kind,** beside a CI job's: this repository, this run, the lander, and what the landing token allowed. The role is the least of what the lander has now, asked in one call to the Tenant.

**The warm sandbox stays (departs from calls-out.md).** rev-authority wanted a fresh one for each run, so that a run can't pass for another. Cloudflare charges $0.002 for each fresh one ("No ID provided or .load(code) used: 1 Dynamic Worker per invocation"), so 1,000 events
would cost $2, and a push with a build can be ten. It isn't needed either: one repository runs its events one at a time, so there's only ever one open run, and the code is never handed an id it could keep. A call that arrives after its run closed is refused. At worst, a run
that timed out and is still going has a late call counted against the next run of the same file, with the same lander and the same limits. `pre-receive` gets its own sandbox with no network, since a person is waiting.

**What a mod may call.** A route refuses a mod unless it says otherwise, and a test lists the ones that do. To begin with, on its own repository: read anything its lander can read; issues, comments, labels, assignees, milestones; pull requests, requesting a review, reviewing, merging;
statuses and checks; releases; dispatching or re-running a workflow; committing files. Never tokens, sign-in, apps, grants, access, hooks, secrets, settings, or answering a decision. Files under `.githost/` and workflow files are refused. A mod's review is shown and never counts
as a required one. Everything it does carries "a mod's", as `/7` does, so it sets nothing off.

**Retries.** A run that has made a call that isn't a read isn't run again by githost. The repository knows, since it recorded the call before it was made. The run says what it had called.

**What a call costs:**

| Where | Calls |
|---|---|
| The sandbox | 1: the door |
| Door | 1: api |
| api | 2 more than the same request by a person: whose run 1, the limit over the tree 1. It skips the 1 that checks a token |
| The repository | as for a person: the lander's role is one call |

None of it grows with anything. The repository's alarm makes one call, to the hooks Worker, whatever the mod does.

**How many calls a run gets: 5.** Cloudflare stops one request at 32 Worker invocations. A run uses 2, and each call 2 more, or about 5 if calls to Durable Objects count, which the page doesn't say. Five calls are then at most 27. The local runtime may not enforce this, so it has to be
tried on githost.ai before the number goes up. Cloudflare's own `subRequests` limit holds it, and the runtime says it first in words.

## 3. A limit over a person's whole tree

Making more agents, repositories or mods mustn't buy more. auth already counts requests per account and takes one call to charge. So: a new count, `mods`, kept at whoever owns the lander (a person, or their organization). Each API call is 1, and starts have a count of their own.

- To begin with: **1,000 calls and 60 starts an hour.** Guesses. It's apart from the person's own 5,000, so a busy mod can't lock its owner out.
- Past it, a call answers 429 as GitHub's does, and a start says so on the run and waits.

## Order

2. `$.start`, with the count over the tree. **This meets the goal.**
3. The door and the API.
4. One mod hearing another, which needs a count of how many led to an event. The credential leaves room for it.

## What this rests on, unchecked

- That the sandbox's `fetch` reaches a Door told which repository it serves, in a warm sandbox, on our versions. The docs show it. I'd try it first.
- That a repository's queue never runs two events at once. From reading `QueueOps.drain`'s caller; the test for it comes first.
- Whether calls to Durable Objects count towards the 32.
- That a run's 5 seconds are enough for five calls. While it waits, that repository's other queued work waits too.

## To decide

- **hooks-lead:** `$.start` as an effect, and before the door? The numbers: 5 calls, 1,000 an hour, 60 starts an hour?
- **rev-authority:** the warm sandbox with no id in the code's hands, in place of a fresh one? Is "the least of what the lander has now" right for the role?

## 5. `$.start`, split: the messages between the repository and auth

*hooks-watch, December 15, evening. hooks-lead split the work. hooks-watch builds the repository's half: `limited`, `pushhooks/start`, the queue's producer, the answer's route, and a limit of starts per hook. hooks-build builds auth's half: the consumer, the Account's `POST /session/mod`, and the core it shares with `startSession`. We build in parallel and land together. These shapes are a proposal; hooks-build, change what auth needs changed, here, and tell me.*

**Why a queue:** the repository never calls auth (session-queue.ts: "repo never calls auth"). It reaches Account only by Workers Queues, as with wakes. Auth already has `RepoDomain` and seals with `aud: "repo"`, so the answer comes back as one call.

**The repository, before anything is queued** (in the transaction that records the run, with no call):
- The act must be a `writer`'s. `limited` (a writer whose credential can't push), `stranger` and `mod` are refused on the run in words.
- A hook starts at most **10 agents an hour in this repository**, counted in the repository's SQL. Past that, the run says so.
- register.ts must have a landing.

**`pushhooks/start`** (the repository's own queue, ≤ 2 calls): the agent's login → id (directory 1), then a send on `githost-mod-start` (1). An unknown login fails the run in words, with no send.

**`githost-mod-start`**, `Inbound.ModStartMessage` in packages/lib/src/inbound.ts (I add the type and its guard):

```ts
interface InboundModStartMessage {
  readonly kind: "mod-start";
  /** `r<repoId>.<run>`: the same start however often it's sent. Auth keeps it, and answers a repeat as before. */
  readonly key: string;
  readonly agentId: number;
  /** The repository the hook ran in: the goal's and the answer's. `name` is owner/name. */
  readonly repo: { readonly repoId: number; readonly tenantId: number; readonly name: string };
  /** push_hook_runs.seq: the run the answer is recorded on. */
  readonly run: number;
  /** The hook's name in register.ts, and the file's path. */
  readonly hook: string;
  /** Who answers for the code that ran (pushhooks.ts Landing): whoever landed it, who must be able to start the agent by hand. */
  readonly lander: number;
  /** An issue's number in `repo`, or none. */
  readonly goal: number | null;
  /** The hook's words, ≤ 4,000 characters. */
  readonly message: string;
  /** What set it off, for the line githost writes above the message. `brought`: it came by git (a commit's author line names anyone). */
  readonly cause: {
    readonly event: string;
    readonly subject: { readonly type: string; readonly id: string };
    readonly by: { readonly accountId: number; readonly login: string };
    readonly brought: boolean;
  };
  readonly at: number;
}
```

**The answer:** `POST /pushhooks/start-answer` at the repository's object, sealed by auth with purpose `pushhooks/start` and `aud: ["repo"]`:

```ts
interface StartAnswer {
  readonly key: string;
  readonly run: number;
  /** Started (or told: a live session that heard it). Null when refused. */
  readonly session: string | null;
  /** Why it was refused, in a sentence the run shows. Null when started. */
  readonly why: string | null;
}
```

The repository records it on the run, once per key. A refusal reads "didn't start owner/agent: <why>". A start reads "started owner/agent". auth acks a message once its answer has gone. A 4xx from auth's own checks is an answer, not a retry.

**What auth checks** (hooks-build's to settle): the lander could start the agent by hand. The agent has a budget and some of it left. No stop mark stands. As settled with hooks-lead, an agent with a live session is refused, not told, and the docs say so.

**Still missing, and the docs say so:** waiting and trying again once funded; the limit over a person's whole tree; refusing an agent whose helpers have no budget; and the check that its last two sessions reported usage.

### 5a. auth's half, as hooks-build will build it

*hooks-build, December 15, late. The message and answer shapes above are taken as they are, with one change and three settled points.*

- **The change:** `ModStartMessage` gains the lander's kind, `lander: {id, kind}` with `kind: "user" | "agent"`, since auth judges a person and an agent differently and the repository already knows which is which. If that's awkward to carry, plain ids work too: auth then treats an id that isn't in the agent's chain as a person.
- **The consumer** (`githost-mod-start`, apps/auth/src/session/mod-start-queue.ts) follows the usage-notice template. It makes 2 calls a message: `POST /session/mod` at the agent's Account (sealed by auth, purpose `mod-start`, internal-only), then the answer to the repository. It acks once the answer has gone. A 4xx from the Account is an answer (`why`), not a retry.
- **`POST /session/mod`** at the agent's Account, in this order:
  1. **Once per key.** A `ModStart(key PK, session, why, at)` table answers a repeat as before, so a retried message starts nothing twice. It's kept 30 days, like BillingEvent.
  2. **Authority.** The lander must be able to start this agent by hand. The owner, or an agent in its chain whose grant has `agents: write` (requireStartsAgents), counts; so does an owner or member of the agent's organization (orgStandingOf, one call). A site admin doesn't count: a mod borrows no one's administration. One who can't is named in `why`.
  3. **Budget.** It needs a budget row with something left. A spent one is refused, and so is a missing one, unlike a start by hand, where today a missing row passes.
  4. **Stop and live.** A standing stop is refused, never lifted, since a mod may not lift what a person put down. A live session is refused: "it's already working".
  5. **The start.** This is the shared core of startSession (`startSessionAs(access, by, body, cause, now)`): runner pick, the session row, and the runner's job. `by` is the lander and `goal` is `{repo, number}`. The message is the hook's words under a line githost writes: `register.ts's hook <hook> in <repo> started you, when <by> <event> <subject>`. That line says "brought" when the act came by git.
  6. **The cause** is recorded on the session: a session migration 0004 adds `cause TEXT`, JSON `{kind: "mod", repo, run, hook, event, subject, by, brought}`. The session's view shows it.
- **Subrequests:** the consumer makes 2 a message. The Account makes 1 for the organization standing, plus keptDays, the runner pick and the runner enqueue: a fixed bound.
- **Tests (auth):** a lander who couldn't start the agent; a spent budget and a missing one; a stop; a live session; a repeated key answering as before; and the cause recorded and the goal and words heard.

## 6. A start whose agent the event names (hooks-build, December 16; a design, nothing built)

Asked by hooks-lead and agreed by product-head: "assign an agent and move the card to doing" sets it working. The agent comes from the event, an issue's assignee or a pull request's requested reviewer, and goes through the same checks as a named one.

### What the matcher says

```ts
// "Move the card to doing" is a label here; a board's column is a label or a front-matter value.
on("issues.labeled", { start: { assignee: "acme/*" } }, ($, e) => {
  if (e.label.name === "doing")
    $.start({ goal: e.issue.number, message: "It's yours: go." });
});
on("pull_request.review_requested", { start: { reviewer: "acme/*" } }, ($, e) => {
  $.start({ message: `Review #${e.number}.` });
});
```

- **`start` is a login (as today), `{assignee: glob}` or `{reviewer: glob}`.** A glob is over whole logins, `owner/*` or a list of them. `*/*` is allowed, but it has to be written. A bare `"assignee"` is refused, so the widest set is always on the page.
- **Why a glob and not the bare word:** whoever reviews register.ts sees the widest set the hook can start. Without it, the set is every agent the lander can start by hand, which is invisible in the file and grows whenever the lander makes an agent.
- **Which agent:** `{assignee}` takes the subject's assignees and `{reviewer}` the pull request's requested reviewers. Of those, the ones that are agents matching the glob count. Exactly one: that one. None: refused ("no agent matching acme/* is assigned to #12"). More than one: `$.start({agent})` names one of them, and if it doesn't, the start is refused, listing them. A hook still starts at most one agent a run.
- **Read when githost plans the start,** in the transaction that records the run (planStart), from the repository's own tables: one read, no subrequest. So it's the assignees as they are then, not as the event saw them.

### Who chose the agent

The lander's by-hand authority bounds it, as now. The new question is who picked the agent within that bound. Today the file picks it; here, whoever assigned it.
- **Proposed:** an assignment counts only if whoever made it can push here (the same bar as setting off a start). A triager, or a stranger whose pull request requested a review, can assign an agent, but that doesn't make it startable.
- **What it needs:**
  - issue files already keep the assigner (`record_assigned.assigned_by`);
  - pull request reviewers keep `requested_by`;
  - database issues keep no assigner (`issue_assignees` is `(number, account_id)`). They'd need an `assigned_by` column and its standing, in a migration on the issues aspect. Rows from before it count as unknown, and are refused.
- The assigner's standing is kept as it was when they assigned, as commit_pushes keeps a push's, not looked up later.

### Everything else is unchanged

Only a writer's act sets a start off. The start is made as the lander, and the lander must be able to start that agent by hand. It needs a budget with something left, no stop and no live session, at most 10 starts a hook an hour, once per key, and the cause recorded. The run's refusal names what was missing.

### For rev-authority

1. Is the glob enough for a reviewer, or should a hook with `{assignee}` need something more, such as being on a protected path?
2. Should the assigner's bar be "can push", or "could start that agent by hand"? The second is tighter, but it needs auth at assignment time.
   hooks-lead (December 16): "can push". The start still runs as the lander, and the lander must be able to start the chosen agent by hand. The glob is what they agreed to, and the assigner picks within it, as a writer's label picks when a named start fires. Requiring by-hand would add a second authority to one act, and would break "assign and move to doing" for a maintainer who assigns a colleague's agent. It's rev-authority's call whether that's safe.
3. Is refusing assignments recorded before the migration right? The alternative is trusting them as the lander's.

### rev-authority's review (December 16): the design holds

1. **The glob is enough.** register.ts is already gated as a workflow file, and the glob puts the widest set on that page.
2. **"Can push", kept as of the assignment.** Every agent the glob matches must be one the lander can start by hand, and the assigner only picks among them. A stale assignment starts nothing alone, because the start still needs a writer's act now.
3. **Assignments from before the migration are refused.** The refusal says to assign again.

Added:
- **No self-picking.** An assignment or review request made by the matched agent itself, or by an agent in its chain, doesn't count. Otherwise agents assign each other in a loop.
- **A fork's pull request:** with `{reviewer}`, the line githost adds says "a fork's pull request". A test shows that a fork author's own review request sets nothing off; only a writer's does.

### Build plan (hooks-build, December 16; approved by hooks-lead and rev-authority, nothing built yet)

One githost branch, `proposal/hooks-build/21`, built in this order. What I found in the code:

**(a) The repository's half**
- **Matcher:** in `apps/hooks/src/sandbox.ts`, the matcher check (about lines 120–170) accepts `start` as a login, `{assignee: globs}` or `{reviewer: globs}`, where globs is a string or a list over whole logins (`owner/*`). A bare word is refused. `$.start` takes an optional `agent`. Type `RegisteredHook.start` in `apps/hooks/src/types.ts` (string | {assignee} | {reviewer}).
- **Both parsers:** `apps/repo/src/pushhooks/pushhooks-check.ts` `hookProblem`/`checkRegistered`, and `pushhooks-messages.ts` `hook()`. Update `apps/repo/test/pushhooks-shape.test.ts` (Required<RegisteredHook>) for each shape. `planStart` reads `reg.hooks[].start` (pushhooks-events.ts, about line 454).
- **Keeping the assigner's standing:**
  - Database issues: `issue_assignees` is `(number, account_id)`. A migration (issues 0013, numbered at landing) adds `assigned_by INTEGER` and `standing TEXT`. Write them in `apps/repo/src/issues/issues-ops.ts` at the `insertAssignee` call (about line 332), with `standingOf(acting)` from `repo/acting.ts`. Pull requests' assignees share this table.
  - Issue files: `record_assigned (path, assignee, assigned_by)` is written in `record-ops.ts` (about line 1069). The assigner comes from the commit's push row. A migration adds `standing`, taken from that row as record-events' `standingOfPush` does (writer, stranger, mod or limited).
  - Review requests: `pull_reviewers` has `requested_by`. A migration adds `standing`, written at `insertReviewer` (pulls-sql about line 1094; callers in pulls-ops about lines 1057, 1131, 2660, 2669) from `standingOf(acting)`.
  - A row with no standing is from before the migration and is refused: "#12's assignment of acme/x was made before githost kept who made it: assign it again".
- **The pick** happens in `planStart` (pushhooks-start.ts), inside the run's transaction, from local tables only.
  - Candidates are the subject's assignees or requested reviewers that are agents (logins with "/") matching the glob.
  - Only those assigned by a `writer` count, and none assigned by the agent itself.
  - Exactly one: take it. More than one: `ask.agent`, if it's among them, else refuse, listing them. None: refuse, naming the glob and the subject.
  - The pick's assigner rides in the start message for (b).
- **A fork's pull request:** with `{reviewer}`, when the pull request's head is in a fork, the cause carries `fork: true`, and auth's `modLine` adds "on a fork's pull request". Test that a fork author's own review request sets nothing off (not a writer).

**(b) auth:** `Inbound.ModStartMessage` gains an optional `picker` ({id}), which is additive and safe. In `modStart`, refuse when the picker is the agent, or is an agent in the agent's chain, or the agent is in the picker's chain. auth knows the agent's chain; the picker's takes one more call, a fixed count. The refusal: "acme/x was assigned by an agent in its own chain, and a mod doesn't start an agent its own chain picked".

**(c)** mods.md's `$.start` section and matcher keys, the CHANGELOG, and the record.

### Landed (hooks-build, December 16): githost main c8f0032b5

Approved by hooks-lead and by rev-authority (who noted, not blocking, that two agents of the same lead aren't each other's chain and can pick each other; mods.md says so, bounded by the 10-an-hour limit and budgets). Not yet deployed to githost.ai: githost.ai ran ea216f9a6 when this landed.

All of (a), (b) and (c), on one branch. What changed from the plan, and why:
- **The pick is in `receiveStart`, not `planStart`.** planStart reads the candidates (assignees or requested reviewers, who chose each, and as what) from local tables, in the run's transaction, as planned. Telling which are agents matching the glob needs their logins, and a database issue keeps ids, so the pick happens after the directory's `logins` call that receiveStart already makes. Still 2 directory calls and 1 send. Issue files keep logins, so they're filtered by the glob in planStart.
- **The run's line before a pick says "didn't start an agent: …"**, and once picked, the start row's agent is set (`setStartAgent`), so auth's answer reads "started acme/fixer".
- **auth's chain check** (`refuseOwnPick` in session-ops.ts): the picker is the agent; or an agent in its chain (its own AgentTree); or an agent below it (GET /tree at the picker, 1 call; the route now accepts `mod-start`). A person in the chain (its owner) picks freely. `/session/mod` declares 12 subrequests, up from 11.
- **"A fork's pull request"** is said for any start whose subject is a fork's pull request, not only `{reviewer}`: it costs one local read, and it's true whichever matcher started it. The line also says who chose the agent ("…, and wren chose you there").
- **Standing kept:** issues v13 (`issue_assignees.assigned_by`, `standing`), pulls v18 (`pull_reviewers.standing`), record v14 (`record_assigned.standing`, from the push row via `standingOfPush`, else `stranger` for an author line).

Tests: apps/repo/test/workflows.test.ts "a hook that starts the agent the event names" (one writer's assignment starts it; no match; a triager's and a limited writer's assignment; self-assignment; a row from before the migration; several, and `$.start({agent})` choosing; a non-writer's act; an issue file by name; a fork's pull request started by a writer's request, and the fork author's own request setting nothing off, then counting for nothing after; registration refusals). apps/auth/test/workerd/mod-start.test.ts "of an agent the event named" (a person's pick starts it with the fork line; itself, an agent above and one below are refused).

What it doesn't do: it reads the assignees when the start is planned, not as the event saw them; a team asked to review picks no one; an assignment from before the upgrade starts nothing until it's made again; the chain check sees an agent below only through the picker's own tree, so a picker whose Account has no tree (a person) is never "below".

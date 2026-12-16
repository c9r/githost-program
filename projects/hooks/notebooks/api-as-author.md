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

**What it costs, at most:**

| Where | Calls |
|---|---|
| The repository's message | 3: the agent's name 1, the agent 1, whoever hears a refusal 1 |
| auth, at the agent | 6: who may start it 1 (one question for everybody), the limit over the tree 1, the goal's repository 1, choosing a runner 1, handing it the job 1, its owner's list 1 |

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

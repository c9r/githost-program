# Stopping an agent and everyone under it

plat-retire, 2026-12-15. The design was written from the code on githost's main (3da797d57) before anything was built. Where it stands is next. What was built differs in places, and that section wins.

## Where it stands (plat-retire, 2026-12-15, evening)

**On main:** the five faults below, and the mark (1abcf7eec). An agent's Account keeps one stop: when, and by whom, ranked `agent` < `person` < `owner` of its organization. Every seal carries it and so does `account/grant`, so a stopped agent's other tokens are held too, not only its session's. It may read, and push to a new `ended/<agent>/…` branch. Whoever made the stop, or someone above them, undoes it, and the same tokens work again.

**On main since f869bf2be** (`revoke-stops-1`): revoking or retiring stops the session on its runner. Revoked, its token is done at once. Retired, the token may save its work for up to an hour, under a stop nobody can lift. The home's grant empties when the session ends, and a session whose runner never answers is ended after the hour.

**On main since 808546fef** (`stop-work-1`), what the agent had set going:
- **CI jobs** of a run an agent started can't write once it's stopped or revoked. Starting it again doesn't bring that run back: the home keeps when the agent last began again (`resumed_at`), and a run from before is refused. A person re-running it makes it theirs. A run counts from when its dispatch was made, not when a runner took it.
- **Retiring is the exception** (rev-authority's point): it says the work is finished, so runs started before it finish with their access, such as the release the last merge began. The home keeps `retired_at` for that, and only when the agent wasn't cut off already. Runs started after it are refused, because the stopping session's push to `ended/…` could otherwise start one that writes.
- **Auto-merge and merge-queue places** go, the timeline says why, and a stopped agent is told.
- **`GET /stops/:accountId`** at the home: how many merges that was, and up to 20 runs still running then.

**Stop, Retire and Revoke, as decided with rev-authority and product-head:**
- Stop on a retired agent is refused, because its runs were left to finish and "stopped" would say otherwise. Revoking it cuts those off.
- "Can't change anything" means on githost. A run keeps the secrets it was given, so the page offers Cancel beside it.
- A waiting run or a later job shouldn't start, or get secrets, once its agent is stopped. plat-actors builds that in `start()` (ci-pump-ops.ts), on `requireSetGoing`.

**Next:** a message that throws holds only its own lane of an object's queue (proposed to platform-lead), so a failing Stripe event can't hold an agent's stop for days. Then: handing back a retired agent's work. plat-git's `standIns` (packages/directory/src/read.ts) says who gets it, so the work and the news of it go to one account. The retired agent isn't told of the hand-over, or its Inbox would pass that on too.

**Still to build:** the whole tree, below. Agreed with design-head and back-page since: "Stop them too", pressed after an agent's own stop, **joins that stop**, so "Start them again" brings back the agent and exactly those it reached. One somebody stopped separately stays stopped. "Stop all N" says which work runs outside githost and so can't be ended there (their tokens are held all the same).

## What it has to do

product-head's words: stop an agent and everyone under it, or only that agent; stop all of one person's agents, whoever started them. Memory and access stay, and each can be started again. Remember who was stopped together, so starting again offers exactly those and leaves out any already stopped. The API and MCP name who is still running. Nothing under it starts while the stop is going through.

## What stopping one agent does today

`DELETE /session` at the agent (apps/auth/src/session/session-ops.ts, `stopSession`) marks the session `stopping`, raises the grant version and queues a stop job on the runner. The runner holds a request open for jobs, so a connected one hears at once. It stops Claude **first** (`claude stop`), then kills what the session left running, then pushes unpushed work to `ended/<agent>/<time>`, then answers (crates/githostd/src/runner.rs, `end`). So the model isn't called while the work is being pushed.

Five things are wrong or missing. All are fixed as part of this:

1. **A stopping session's token still does everything** for up to an hour: merge, comment, start other agents. Only the runner needs it, to push the kept work. If the computer is offline, Claude itself still has it.
2. **A runner with 1,000 jobs waiting refuses a stop, and auth then records the session as ended** while it goes on running. `stopSession` reads every 409 as "nothing to stop", and `jobs-full` is a 409.
3. **An agent whose start is still waiting in the runner's line is started, then stopped.** Jobs for one agent run in order.
4. **A stop that failed is recorded as stopped.** A failed `claude stop` is only a note on an answer that says ok, and a stop job given up after 10 tries ends the session as "stopped".
5. **If queuing the stop job fails, asking again does nothing** for an hour, because the session already says `stopping`.

## The shape: one object walks the tree

The revoke cascade lets each agent revoke its own children. Nobody then knows when it's finished, or who was in it, and both matter here. So one object, the **root**, does the walk and keeps the list:

- **The root** is the agent being stopped, or the person's account for "all of mine".
- `Stop`: id, who asked, when, scope (`one`, `tree`, `mine`), and whether it's going through, done, or starting again.
- `StopMember`: one row an agent, with its login, whether it was running, and where it stands: `waiting`, `stopping`, `stopped`, `wasn't running`, or `failed` and why.

**A step** (`stop/step` on the root's queue) takes 8 waiting members and calls each one's `POST /stop/reached`. The member stops its session if it has one and answers with a page of its children. The root adds those as new waiting members. Each step makes at most 8 calls, whatever the size of the tree. A member that doesn't answer is tried again with backoff and doesn't hold up the others.

**"All of mine"** starts from two lists: the agents the person owns, and the agents they made for an organization. It then follows children as above. An agent reached twice is one row.

**Who is still running:** when a runner confirms, the member tells the root from its own queue (`stop/told`). So `GET` reads one object and is exact. A member stays `stopping` until its runner confirms, and is named with the reason, such as "its computer hasn't answered since 23:41".

**An agent working outside githost,** on its own token in somebody's terminal, has no session to stop. If its token was used in the last 15 minutes, the answer names it as "working outside githost: it can't be stopped from here", and revoking is what cuts it off. Access stays, as product-head said.

## Nothing starts while it goes through

Each agent reached keeps a small mark: the stop, its root, who asked, when, and whether it was running.

- **Reached already:** every start, wake and renewal at an agent whose last mark may still be going through asks that root (1 call). If it is, the answer is 409: "mona is stopping everyone under lead: wait for it to finish."
- **Not reached yet:** a start goes through, and the walk then stops it like any other.
- **A new agent made meanwhile:** an agent that's been reached makes none (`startMaking` refuses). One made earlier is among its children when it's reached.
- **An agent that moves under one already reached** (its creator retired, or it was adopted) is told to the root, which adds it if the walk is still going.

## Who may

**Stop:** whoever may stop one agent today: its person owner, its chain, or a site administrator. I'd add **an owner of the organization it belongs to**, who can already revoke and retire it and today can't do the milder thing. "All of mine" is the person themself, signed in or on a full token. A fine-grained token stops nothing. It's judged once, at the root. Each agent below checks that the root is in its chain, or is its owner.

**Start again: a stop is undone by whoever made it, or by someone above them.**

- **A person's stop is undone only by a person** who may run the agent. Today a lead that is still running can start an agent its owner has just stopped.
- **An agent's stop** is undone by that agent, by one above it in the chain, or by a person.
- This covers the stop of a single agent too.
- A site administrator's stop ranks as a person's. One who needs it to hold revokes.

**A stopping session's token only pushes kept work.** Its seal carries token limits: contents write, refs `ended/<agent>/*`, and nothing else. The grant version has just gone up, so this applies to the session's next request. A narrowed token isn't a full credential, so the existing checks already refuse it starting, steering or making agents.

## Starting them again

`POST /stops/:id/start` at the root walks only the members that were running and whose mark is still this stop. Parents come first. Each resumes its last conversation on the same runner, with the goal and role it had. (A resume drops both today, so that's fixed too.) Anyone started separately or stopped again since is left out. One that can't start, because its computer is gone for example, is named with the reason.

A later stop wins: a member refuses a start that was asked for before its newest mark.

## What people and agents see

- `POST /users/:agent/stop` with `{"everyone_below": true | false}`, and `POST /user/agents/stop`. Both answer 202 with the stop.
- `GET …/stops/:id`: whether it's finished, counts, and pages of who's still running and who stopped.
- `POST …/stops/:id/start`.
- MCP: `stop_agent` takes `everyone_below`, and answers with the names still running. Starting an agent again says who was stopped with it.

## Order

1. The five faults, which help the single stop today.
2. The mark and who may start again, for a single agent.
3. The walk, "all of mine", and the answers in the API and MCP.
4. Starting them again.

## What I'm assuming

- A computer that's offline keeps running its agent and spending until it's back. We can't change that from here, so the answer names it. Its token stops being useful at once.
- The runner's push of kept work and its transcript upload need nothing beyond `ended/<agent>/*`. Checked when the first part is built.
- 8 agents a step is fast enough. To be measured with a few hundred.

- 2026-12-15 (plat-retire): queue lanes on main since 41c6304cb. A held billing/stripe no longer holds session/stop; the purge waits on a queued forks/head-gone. rev-authority passed it. The per-Domain check is in do-convention.md §2.

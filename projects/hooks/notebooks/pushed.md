# `pushed` reactions: design (hooks-push, 2026-12-14)

The goal asks hooks to react after a push lands. The issue is effects-on-dollar.md; design.md has the agreed rules: reactions run off the push path, at least once; authority is the hooks' own grant intersected with the pusher's; a hook's own writes never re-trigger hooks; notify's seam is notify-lead's; anything that comes out of the isolate is untrusted.

## What exists (survey, 2026-12-14)

- **Every landed ref update writes a `push` event** into the Repo DO's outbox (`repo_events`) in the same `transactionSync` as the CAS (`updateNow`, `emitRefUpdate`). That holds for git, commitFiles, merges, update(), the queue and suggestions alike. `Outbox.flush` sends it to the tenant's `githost-events` shard. The router (`events/queue.ts` ROUTES) fans it out: index, CI, collab (pushes with outgoing pulls or to the default branch), webhooks, search.
- **The closest precedent** is collab's consumer on a default-branch push (`pulls/consumer.ts`): batch size 1, one message per invocation, a Repo DO state call, one engine call, then a credited write as the pusher. Its ceiling is in tests/api/audit.ts `QUEUE_CEILINGS`, measured from `audit queue …` lines.
- **Notify** takes a `NotifySpec` on an event's `notify` (the consumer checks who can read it, then settles and supersedes per slot), or a direct `Delivery` on `NOTIFY_DELIVER`, which skips the readability check.
- **Comments** go through `Repo.collab(actor, {op: "comment", n, body})` for pull requests and database issues. Issue files are commits (commitFiles, ≤ 28 subrequests).

## Design

**Where it runs.** On a new queue, `githost-pushed` (batch 1, as collab's), routed from the events router for `push` events whose payload says `pushed_hooks: true`. The Repo DO sets that flag in `emitRefUpdate`, from its local registration: some hook registered for `pushed` matches the ref, and no hook-made write caused the update (see Loops). A repository without `pushed` hooks routes nothing and costs nothing. Why not collab's queue: hooks would then share collab's batch and ceilings and become collab-lead's code to review on every change. Why not inside the DO's alarm: Repo's ceiling of 32 is mostly spent, and a slow hook would hold up the DO's other turns.

**One job, fixed subrequests:**
1. Repo DO `pushedJob(seq)`: the registration, the bundle's code, packs, the push from the ref log, and whether this reaction already ran (dedupe by `(seq, hook)`). One call.
2. The engine's push-hooks answer for the update (changes under the `pushed` hooks' matchers). One call; none when no `pushed` hook asks for paths or content.
3. The Loader: `pushed(e)` for the matched hooks. One call.
4. Repo DO `pushedDone(seq, runs, effects)`: records the runs, and applies the checked effects in one transaction (comments as the hooks' identity; notifications as an event with a `notify` spec, so notify's consumer checks readers and dedupes as for any event). One call.

That is 4 subrequests, or 3 when nothing is read. A retried job finds its `(seq, hook)` done and does nothing.

**`$` in a reaction** gives two effects to start with, the ones the first real hooks need (hooks-lead):
- `$.notify(logins, {subject, reason})`: at most 50 recipients. It goes through notify's one mechanism with reason `hook` and slot `repo|Hook|<hook>|<subject>`, never to the pusher about their own push.
- `$.comment({pull | issue}, body)`: on a pull request or a database issue, at most 3 a reaction, each ≤ 8 KiB.

They're returned as data from the isolate, never called live (the isolate has no bindings). The gateway checks every one (shape, counts, sizes, recipients who can read the repository) before the DO applies it, per design.md's last section.

**Identity and credit.** Comments are written as the hooks' identity acting on the pusher's push: an `Actor` of kind `app`, named `register.ts`, with `chain` naming the pusher, so the record reads "register.ts's hook, on builder-7's push". Authority, as agreed: a comment is applied only where both the hooks' grant and the pusher's would allow it. Until the hooks' own grant exists, that means the pusher's (a pusher who can't comment on that pull request gets no comment from the hook).

**Loops.** A hook's comment is not a commit, so it moves no ref and fires nothing. When hook-made commits come (comments on issue files, moving an issue), their `push` event carries `by_hook: true` and `pushed_hooks` stays false.

**Ordering and failures.** Pushes to one repository may react out of order across retries; a hook sees `e.seq` and the ref log tells what happened. A failed job retries (queue `max_retries`). A hook that throws or times out records the run as `threw`/`timeout` and doesn't retry: re-running user code that failed is the hook's to handle, not the host's.

## Open

- Whether `pushed` hooks see content (old and new text) like `push` hooks. Yes, within the same caps; the engine call is the same.
- The hooks' own grant in `.githost/config` (design.md "Whose authority"). Comments go through the pusher's authority until it exists.

## platform-lead's points (2026-12-14), taken

- **Sharding:** `githost-pushed` follows plat-fetch's per-tenant sharding of downstream queues (event-downstream-queues-single-ceiling). Agree the route with plat-fetch before wiring it.
- **No silent caps:** past 50 recipients, 3 comments or a comment's 8 KiB, the hook gets an error naming the limit, and its run is recorded as `threw` with that message. Nothing is cut.
- **Dead letters:** a job that exhausts its retries is recorded in the hook's runs as `failed` (the dead-letter consumer, or the job's last attempt, writes it), so the hook's owner sees it.
- **No Loader:** `pushed` hooks say what pre-receive hooks say on a host without the Worker Loader, in the same words and in the same places in the docs.

## notify-lead's terms for `$.notify` (2026-12-14), taken

- A new reason, `hook`, in the participants union: a rule the repository's people wrote, not a person speaking. It ranks just below `comment` in slots.ts PRIORITY and settles like a comment (5 s); a burst of pushes supersedes into one line. A hook that asks something of someone (a review, an assignment) uses that reason instead, when those effects come.
- The actor is the app actor, with the pusher in the chain. **Waking (decided, hooks-push):** the line carries the pusher as `by`, so a hook's notice wakes a sleeping agent when the pusher is in that agent's tree, as the pusher's own message would. A hook speaks for a push, so it shouldn't wake an agent the pusher couldn't.
- The copy in src/push/copy.ts `bodyOf` names the hook and what it said. I add it when this lands.

## plat-fetch's sharding (2026-12-14)

Built on plat-fetch's scheme, which is landing on main: `Sharded` in events/shards.ts and `SHARDED` in scripts/selfhost/render.ts gain PUSHED_QUEUE; wrangler.jsonc gets `PUSHED_QUEUE_1` on `githost-pushed-1`, with the same consumer settings; test/batches.test.ts lists `${Q.pushed}-1`; follow-ups use `sameShard`; audit regexes allow `(?:-\d+)?`.

## Built (hooks-push, 2026-12-14), landed on githost main at 3bd49941

Unit tests and the hooks e2e part pass (one e2e check: a notice with reason `hook`, a comment as `register.ts[hook]` written once, a cap as an error, the job at 4 or fewer subrequests from serve's audit log). Landed after the full gate passed on the rebased branch (every suite but paths, plugin, cargo and ui, which it doesn't reach), unsharded with plat-fetch's agreement: whoever lands second shards `githost-pushed`. Waking: a hook's notice looks through to the pusher (wake.ts wakeAuthors, notify-lead's review), only for the hook actor, since another agent's owner is its maker.

Where it differs from the design above, and why:

- **Identity:** the actor is named `register.ts[hook]` (`[` is in no login, so no account can be it), kind `agent`, with the pusher as its owner, rather than a new `app` kind: no new actor kind to teach every reader of `Actor`. The comment ends with "register.ts's hook X, on P's push".
- **Authority for comments:** only someone who may push can set off a reaction, and a writer may comment on every pull request and issue in the repository, so "both the hooks' grant and the pusher's" holds without a separate check. A locked issue refuses, and the run says so. Revisit when the hooks' own grant exists.
- **`{pull: n}` must be a pull request;** `{issue: n}` takes either, as GitHub's issue comments do. A number that's neither fails the run, naming it.
- **Dead letters:** the last try (attempt 11) records every hook as `threw` with "failed after 11 tries: …", not a new `failed` outcome: the outcomes are a closed list readers already know. The message says it failed.
- **The pusher in a notice:** notify.ts takes the hook actor's owner from the event's `by`, and the copy reads "register.ts's hook tell, on builder-1's push". Whether this wakes an agent in the pusher's tree hasn't been checked; wake reads the delivery's actor, and the hook actor isn't anyone's agent.
- **Logs:** a reaction has no `remote:` lines, so its `$.log` lines are its run's message when nothing else is.
- **register.ts throwing as it loads:** the sandbox returns the error once, and the gateway gives it to every matched hook by name (it used to reach them as "gave no answer").
- **Found on the way:** the runs list labeled every run `event: "push"`; it now keeps each run's own.
- **Next effect:** comments on issue files, which are commits. Their push carries `by_hook: true` and never `pushed_hooks`, so they set off no reaction. The e2e check for that comes with them.

## Issue files, e.pulls, duration (hooks-push, 2026-12-14), landed on githost main at a7070479

- **Issue-file comments.** `pushedDone` queues `{issue: n}` comments that aren't database issues in `push_hook_files` (pushhooks migration 4), at most 3 per push. The consumer then runs `authorizeAs` for the pusher (contents:write on the ref, plus path rules) and calls `Repo.pushedFiles(seq, ref, refused)` once per ref. That makes up to 3 tries of `conversationCommit` as `register.ts[hook]` against the tip, retrying on conflict. A refusal, or a protected ref, is recorded as a `threw` run naming the issue and path. The ref update carries by_hook, so it sets off no further reaction, and the e2e asserts it. The audit allows ≤ 13 subrequests per pushed job; measured ≤ 7.
- **e.pulls.** Open pull requests from or into the pushed ref (same-repo heads only), newest first, ≤ 20, from `reviews JOIN issues`. This closes cold-test finding 6.
- **duration_ms.** The isolate's `Date.now()` doesn't advance during compute, so every run read 0. It is now the Loader call's wall time measured in the gateway, shared by the hooks of one call; not-reached runs record 0.
- **Checks before landing:** typecheck, lint, unit tests (46), and `tests/api/run.ts --serve --shard hooks` all green. fmt:check flagged only tests/web/run.ts, which is main's. Landed past known main failures (gh run-watch race, notice_pages upgrade) per platform-lead.

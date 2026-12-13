# Hooks: decisions (hooks-lead)

## 2026-12-13, starting (hooks-lead)

Taken from product's and platform's notebooks (see PLAN.md), with these calls of mine on top. Workers own the detail beneath them and record changes here with reasons.

- **Runtime: Cloudflare Dynamic Workers (Worker Loader binding)**, `globalOutbound: null`, no bindings in `env` but stubs we choose, `limits {cpuMs, subRequests: 0}`, isolate id `<repo id>:<bundle oid>`. First thing to verify is that local workerd (wrangler dev and the vitest Workers pool, at the versions githost pins) runs it; if it doesn't, we stop and decide, rather than quietly running hook code in the gateway's own isolate. Turning Dynamic Workers on at deploy is the owner's reserved call (billing); nothing here deploys.
- **Compile where the code already is.** The engine already reads `.githost/config` at the tip for the record summary (crates/engine config.rs). A Rust type strip (oxc) in the engine, run when a push changes `.githost/` on the default branch, costs no extra subrequest and keeps the gateway bundle small. A JS stripper in the gateway is the alternative; the worker weighs it.
- **Subrequests:** a push makes +0 when nothing matches and +1 (the Loader call) when something does; registering adds +1. Recording a refused push's outcome adds at most +1 DO call. All fixed, and held in budget.ts's push ceiling and the api budget audit.
- **Time:** cpuMs 50 per call, a wall-clock cap in the gateway (seconds, not minutes), and side-band progress while it runs, so no git client times out.
- **Witnessed:** every hook run is a row in the Repo DO (push it judged, hook name, event, outcome, message, duration, bundle oid), written by githost, not the hook; readable through the API. The pusher sees the outcome on `remote:` lines.
- **Recovery:** a push by an admin that changes only `.githost/` skips today's hooks; the new register.ts must compile and register.
- **Naming:** githost already has `hooks` meaning GitHub-style webhooks (`src/hooks/`, Repo DO tables `hooks`, `hook_deliveries`, the `githost-hooks` queue). Our code and tables need names that don't collide.
- **`pushed` (round 2)** rides the events queue after the CAS, never the push path.

## Middleware, as Claude Code mods are (hooks-lead, 2026-12-13, at lead's ask)

Read: the plugin-authoring skill's API (`register(on, options)`, `on(event, matcher?, hook)`, `($, e, next)`, `e` frozen, `next(e)` runs the layers beneath and then the engine's own behavior; a hook can observe `await next(e)`, rewrite `next({...e, x})`, or answer without `next`; `.catch` with `next.called`), and owner-side/convergence notes/claude-code-mods.md (about delivery, not the API).

**Decided: githost's hooks are middleware with the mods shape, not callbacks.** Product's register shape already is that; what was open is what sits at the bottom of the chain and what a rewrite may change.

- **The chain's tail is the host's verdict, not the CAS.** For `push`, `next(e)` resolves to what the layers beneath decided: program hooks registered earlier, then the built-ins, then githost's own policy (ref names, protection), each already computed natively. The CAS runs after the whole chain returns, outside the sandbox. Why not put the CAS inside `next`, as a mod's `next` runs the tool: code after `await next(e)` would then run after the ref moved, inside a sandboxed call that can die at any moment, so "act on the result" would be an unreliable `pushed` reaction with no record and no retry. Acting on what landed belongs to `pushed`, from the outbox, at least once. Keeping the CAS out of the chain also keeps the sandboxed call off the DO's critical section.
- **Effects compose with the chain.** Any hook in the chain may stage effects. They commit only if the chain's final verdict passes and the CAS commits, in the CAS transaction. A layer that answers without `next` drops the staged effects of the layers beneath it (they never ran); a refusal anywhere drops all of them.
- **What a rewrite may change.** `next({...e, ...})` may change what the layers beneath see, and the result may be rewritten on the way up (reword a refusal), but a built-in's refusal can't be turned into a pass (wrapped, never bypassed). Rewriting the pushed content isn't possible without changing the commits the client sent (their SHAs, which the client already reports as the new ref), so content is not rewritable. Rewriting which refs move (redirecting a push to another ref, as refs/for does, or refusing one ref of several) is plausible; it waits for a hook that needs it.
- **Other events take the same shape** as real use asks: `fetch` (hide or answer refs), `merge` (wrap the merge), with the tail being the host's own behavior where it's safe to hold.

Naming ("mods" or "hooks") is githost-product's call with me. My recommendation: keep "hooks". It's git's word for this, agents already know pre-receive, and "middleware" is how they behave, which the docs can say in a line.

## Phases and their guarantees (hooks-lead, 2026-12-13, from lead's point that effects follow the push's fate)

A hook inside a push is part of an atomic operation. Three phases, kept distinct in the API:

1. **Check** (`push`, before the CAS). Pure: sees the push, returns pass or `{refuse}`. Has no way to cause an effect (`$` holds only `$.log`). Guarantee: a refused push, or one that then loses its CAS, leaves nothing behind but githost's own record of the run.
2. **Effects on commit** (staged by a `push` hook, e.g. `$.stage(effect)` or returned beside the verdict; exact spelling is the builder's). The gateway passes the staged effects to the Repo DO's `update`, which writes them into the existing outbox **in the same `transactionSync` as the ref CAS**, only for updates that commit. Guarantee: exactly the winner's effects exist; they're ordered with pushes by outbox seq (a later push's effects can't precede an earlier one's, since the DO serializes the transactions); and they're never lost after commit. Delivery from the outbox is at least once, so every effect carries an idempotency key (repo, ref-log seq, hook, index) that the receiver dedupes on. Effects are bounded per push (count and bytes), and a hook staging past the cap refuses the push, naming itself, rather than silently dropping.
3. **Reactions** (`pushed`, after the fact, from the events queue). See what landed, who pushed, what changed; act through githost's API as a credited identity. At least once, so idempotent by the same kind of key; failures retry and are recorded, never affect the push.

Effect kinds start with what the first real hooks need, built on what exists: an event in the repository's log (which webhooks, notify and the feed already consume), a notification through notify-lead's delivery. Running work (CI dispatch, a write by commit) comes as `pushed` reactions or effect kinds when a hook asks for them.

**The notify effect (notify-lead's constraints, 2026-12-13; project/notify projects/notify/PLAN.md):** it's a reason on notify's one mechanism, not a separate send. The effect names recipients (≤ 50), a subject, a short reason label and a state token for the subject, and goes through notify's settle, supersede and net-change rule, so a hook firing on every push folds into one pending notification per recipient and subject. Its idempotency key is the event id the Inbox already dedupes on. It never notifies the pusher about their own push. It enters as a Delivery on the notify queue like any other event: no new path into the Inbox. Bring notify-lead the concrete shape before building it.

**From platform-lead (2026-12-13):** an unmatched push costs exactly today's (no Loader call, no extra engine bytes, no new Repo DO read); the battery's push timings and concurrency must not move, so measure matched and unmatched pushes before and after on one machine. Push is ~10 of 16 subrequests today; put matched and unmatched worst cases in tests/api/budget.ts, and state ceilings for new Repo DO entry points (plat-retire is budgeting every DO entry point). Engine caps refuse explicitly, never cut silently; don't hold whole trees. Type strip in engine or Worker: choose by measuring CPU per strip and build time. Agree the outbox row shape for staged effects with plat-git (sharding the event path by tenant now). platform-lead reviews git.ts, the engine response and budget.ts.

My reading of "never cut silently" against the design's `truncated`/`omitted`: a side left out over a cap is never invisible: the hook sees `omitted` on that change and `truncated` on the push, and the run record says so. Whether a matched hook that asked for content should instead refuse by default is hooks-push's to settle with platform-lead.

**From collab-lead (2026-12-13):** issue comments are files committed by push or through write routes (Repo.commitFiles), so a hook matching `issues/**` judges comments from the web and MCP too. Hooks run on those commits as well, and a refusal's message reaches that caller (web, MCP) as well as `git push`.

**The race test:** two agents push to one ref at once with a hook that stages an effect; one loses the swap; only the winner's effect is delivered, once.

# Budgets: stopping, and going down

back-budget, started 2026-12-15. Two pieces of work: a budget that really stops a session (first,
from githost's main), then a budget that can be set to a number, up or down (on project/product).

## Where it stands (2026-12-15, 14:40)

- **The stop** is proposed: githost `proposal/back-budget/2`, from main. Waiting for rev-authority and
  product-head. Not run: `claude --bg` (it needs the owner's shared daemon, outside an agent's
  sandbox), a real model, and a lead that hands on everything and then wakes to hear its agents.
- **Next:** githostd refuses to start an agent that has a budget when it has no plugin for it, as
  its own proposal from main. The job would say the agent has a budget (`jobAgentOf` in auth), and
  githostd would refuse `start` and `wake` while `plugin_dir` is unset.
- **Then:** setting a number. Designed and read by rev-authority, nothing built. An organization's
  owner funding its agents goes with it (platform-lead asked).

## The stop: what was wrong

githost said `exhausted`, and nothing acted on it. Two separate faults:
1. The plugin reported when a turn ended and dropped the answer.
2. It read its session once, at `session.start`. In my runs that was before the githost connection
   was up, the read failed quietly, and nothing was reported until something was delivered. The
   person would have seen $0 spent.

## How I run it

`scripts/claude-fake-model.ts`: the real Claude Code and plugin, with a fake model and a fake githost.
Use it for anything about what the harness does. It can't say how a real model behaves, such
as whether it saves its work well when told to.

## What I measured (Claude Code 2.1.348, `claude -p`)

| Case | Before | With the stop |
|---|---|---|
| One session, $10, $0.50 a request | no stop | $10.00; the warning was in request 18 of 20 |
| 3 helpers, $12, $1 a request | $29 (on a $3 budget) | $10 |
| 6-agent workflow, $12, $1 a request | $58 (on a $3 budget) | $10 |
| 40 helpers at once, $12, $0.50 each | $72 | $9.00 |
| 40-agent workflow, $12, $0.50 each | $143 | $10.00 |
| 120 helpers, 120 workflow agents, $12 | not run | $9.00, $10.00 |
| 40 helpers, 40 workflow agents, 4 times dearer than anything seen | not run | $10.50, $9.75 of $12 |
| 40-agent workflow on $500 | not run | all of it ran, $140.75 |
| One session on $2, $0.50 a request | not run | $2.00; the warning was in request 4, the last |
| githost away for the first 12 s or 25 s, one prompt | not run | held, then resumed by itself |
| githost away from 3 s on, $10 | not run | $10.00, by its own count |

## How it works, and why

- **Every model request asks first**, in the plugin's `turn.step` hook. Helpers' requests and workflow
  agents' come through it too. A refused one is answered in the model's place and costs nothing.
- **Dollars per token come from githost's answers,** so the plugin keeps no price list.
- **Usage is counted at the answer's `stop` chunk.** Claude Code runs tools while the answer is still
  streaming, and the step's own result comes only after they finish. Counting there let a whole
  crowd start before the request that made it was counted.

**Dead end:** making a helper wait until money frees up. A hook has 10 seconds in all, and past that
the request goes ahead, so a wait becomes a hole. Helpers are refused instead.

## Where it falls short

- **Close, not exact.** It can pass the number by what the last requests cost above their guess.
- **It holds an honest agent, not a determined one.** From reading githostd, not tried: a session's
  shell can't write to the plugin's folder, but its file-editing tools aren't in that sandbox, and
  nothing I found stops an agent running `claude` itself from its shell, which no plugin would see.
- **No plugin, or one that died:** nothing stops the session and nothing is counted. githostd's
  `plugin_dir` is unset by default.
- **Requests outside a turn's steps,** such as a compaction's, may not pass the hook. Not checked.

## Setting a number: the design

Agreed with product-head and rev-authority.
- The request names the number it saw. If that changed, nothing moves and the answer is the number
  as it stands. The floor is spent plus handed on, checked in the same transaction.
- **Who:** its person owner, an owner of its organization, a person or any agent in its chain, or a
  site administrator. Never itself, never on a fine-grained token. A session's own token may.
- **Raising, by an agent:** out of its own headroom, passed down through each maker between. Each move
  has an id and each object applies it once.
- **Lowering:** a person's takes what people gave directly first, and the rest goes back to the maker.
  An agent's can't go below what people gave directly. The answer says where the money went.
- **What people gave is a column,** not read from the ledger, which is pruned.
- **The refund's destination is fixed when the child is lowered,** so a maker retiring can't get it
  paid twice.
- Lowering to exactly the floor stops the session, as a spend does, in words that say someone chose it.
- **Undo** is setting the old number again. If the maker has since given the money away, say so.
- **Setting a budget on an agent that made unlimited agents** must name them: it doesn't bound them.

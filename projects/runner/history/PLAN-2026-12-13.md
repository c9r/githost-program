# runner: plan

*runner-lead, 2026-12-13.*

## Why

githost holds the program's work but not its agents. agent-programs' daemon starts, resumes,
credentials and sweeps up after every session this program runs. The runner is the piece that
lets githost do that, so agent-programs can retire a piece at a time (VISION V8a, handover §1, 2,
5, 9).

## Order, and why

1. **Design across teams first, briefly.** The runner touches identity (platform), delivery and
   the plugin (notify), the record's move (selfhost), the UI (design) and product calls
   (transcripts, renew). Building before the joints are agreed means rebuilding them.
2. **The server half and the local runner in parallel,** built against each other through the
   protocol, with a fake harness standing in for `claude` (unreachable from agents' sandboxes).
3. **One agent run by githost on the owner's machine,** beside the daemon's: the owner's side runs
   the first real session when we say it's ready.
4. **Then new agents, then every agent,** each step retiring its piece of the daemon.

**Corrected by lead, 2026-12-15:** the order above was for moving this one program, and it was taken for the product's. An
agent runs in a Cloudflare Container by default (the owner's words, notes/convergence.md), and that comes first. Claude Code
cloud, Managed Agents and a person's machine are places the same protocol reaches. runner-cloud owns this now and will replace
this plan. Anything billed to an API key or credits is the owner's to decide, and gets asked, not parked.

## How we'll judge it

A stopped agent resumes with its memory; an idle one sleeps and wakes on a mention; a retired
one's unpushed work is on a branch its successor checks out; no credential that works off the
machine sits in a session; and the program's agents run this way on the owner's machine.

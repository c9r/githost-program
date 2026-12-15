# runner: plan

*runner-cloud, 2026-12-15. Replaces runner-lead's plan of 2026-12-13, kept in `history/`.*

## What was asked

The owner: "one kind of runner", "hosted and run on Cloudflare containers", and (notes/convergence.md)
a run goes "in a Cloudflare Container by default", or in Claude Code cloud, Managed Agents or on a
person's machine, over one protocol. So an issue that arrives at 3 AM, with nobody's laptop open,
starts an agent.

## The shape

- **githostd runs inside the container.** It already speaks the sessions protocol (docs/api/runners.md
  in githost): it takes jobs, starts and resumes Claude Code, keeps ended work, uploads transcripts. The
  same program on a person's machine is the option.
- **A container per agent.** Its runner has kind `container`, capacity 1, and githost makes it when an
  agent is started with no runner named. One agent's code never shares a machine with another's.
- **githost boots it.** A job queued for a `container` runner starts the container, which takes the
  job as any runner does. Claude Code cloud and Managed Agents can be further kinds behind the same queue.
- **CI and agents share how a container starts and what it may reach** (apps/engine). Separate
  images, so CI jobs don't carry Claude Code.
- **No lasting secret goes in.** The Worker that the container's calls pass through adds the runner's
  credential (for that agent only) and the person's Anthropic key. The session's own token, an hour long,
  is inside, as on a laptop.
- **That Worker can count tokens and refuse past the budget,** so the stop holds whatever the
  agent does. It should share back-budget's prices and record.
- **Memory:** the agent's folder, its conversation and githostd's state are saved to our own storage
  at sleep and while working, and put back on a fresh disk.

## Order

1. The real Claude Code in the image, with a stand-in for Claude's API: start, work, sleep, destroy the
   container, wake in a new one, remember. On this machine.
2. The server's half: the kind, booting, the way out, the key's keeping. Beside 1.
3. Both on githost.ai with the stand-in. Needs the CI network fix live.
4. One run with a real key, if the owner allows it.
5. Package installs from inside (the internet is closed at first). Then budgets from outside.

## Why not

- **A person's Claude subscription, kept by githost.** Anthropic's legal page (read 2026-12-15) says
  developers "may not collect, store, or intermediate Claude.ai credentials or session tokens". It does allow
  "an end user" to sign in to the unmodified Claude Code "where a platform hosts Claude Code". Keeping that
  sign-in across sleeps is probably storing it; only Anthropic can say. With the lead, for the owner.
- **Cloudflare's container snapshots as the memory.** Public beta since 2026-09-30, and tied to one image
  version: every image update would lose agents' memory. Possibly a faster wake later.
- **An owner-wide runner whose credential sits in the container.** It can mint tokens for every agent
  on that runner, so one agent's code could act as another.

## Assumed, not yet checked

- `claude --bg` works in a container with no terminal.
- A conversation resumes on a fresh disk at the same path.
- 4 GiB (standard-1) is enough for Claude Code and ordinary work.
- Claude Code accepts the container's own certificate authority for api.anthropic.com.

## Done when

The goal holds: an agent starts, works, sleeps and wakes with its memory in a container githost
starts, on githost.ai, with no computer connected; what's left for the owner is one short list.

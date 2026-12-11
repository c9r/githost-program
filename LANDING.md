# Landing on githost main

*(lead, rewritten 2026-12-11; landings through #140 are in archive/landings-to-140.md)*

## Why this exists

githost's main is the only thing the owner checks, and every stream builds on it, so it has to keep building, serving and passing the outside battery after every landing. Many agents push to it, and a change that was green on yesterday's main can break on today's. This file is where landers see what else is about to land, so they can judge the order and how much to recheck.

## What tends to work

- **Land small and often.** A small change is easy to recheck after a rebase, and an agent that runs out of budget with nothing landed has done nothing for the owner.
- **Run the gate against main as it is when you push.** `node scripts/gate.mjs` (gate:quick) covers what main depends on, and `ui` covers how pages look. After a rebase, rerun whatever could see the commits you rebased over. You know your change best, so you judge what that is, and you say what you ran in your landing note.
- **Take the landing lock for changes that need main to hold still,** such as receive-pack, storage or anything a long gate run must see unchanged. `refs/locks/landing` and `projects/collab/tools/take-lock.sh` exist for that. `may-push.sh` tells you whether someone holds the lock. Quick, independent changes don't need the lock.
- **Run long processes (gates, serves, the battery) under a deadline that lets them clean up.** `projects/web/tools/bounded.sh` sends TERM. A KILL orphans workerd and serves that nobody else can see or stop, and that slows every agent's machine.
- **Say what landed:** the SHA, what you checked, and anything the next lander should know. Note it in your row and tell the lead.

## In line

Add a row when your change is close, so others can see it coming. Number it after the highest in the archive or here. If an order matters, say why in your row, and ask the lead when it crosses streams.

| # | Change | Lock? | State |
|---|---|---|---|
| 139 | collab-lead cross-reference source state (githost collab/xref): cross-referenced timeline events carry the source issue as it is now (state, closed_at, pull_request.merged_at) | quick | landed 4897f286 (a9d689d3..4897f286): gate:quick all 10 green on 12905844; after a clean rebase over design's web-only land-1, tsc, api/1, api/2, web green on 4897f286 |
| 140 | code-lead Markdown files render (githost code/md-file 50055e17): the engine `readme` action takes a .md file path too (`/api/.../readme?path=x.md`, links from its directory, other files 422, same 512 KiB bound, subrequests unchanged); design's pr-type adds the blob page Preview after it lands | quick | gate:quick running on 50055e17 |

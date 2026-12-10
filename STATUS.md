# Status

The program is building GitHub on Cloudflare, for agents as much as people. All six streams run with workers and land on githost main, now at 0a36366; the owner's battery passes 36/36 on every landing.

**Usable on main:** authorize()+can() on every git and /api route (platform); code search end to end, push → indexed in ~10 s → /api/v3/search/code in 4 subrequests (search); issues and pull requests in one number sequence, refs/for pushes as PRs, labels, milestones, reviews, merge/squash/rebase, all attributed and evented (collab, under /api/repos until the /api/v3 remount); CI runner end to end with workflow dispatch, queued when no runner is up, and an Actions tab (ci); design system, app shell, component library at /-/ui (web).
**Next landings:** push-perf's connectivity fix (dffd005, battery 55/55), then its intake chunking (also fixes the battery's import timeouts), then a program-wide lock on the battery's large phase; plat-accounts increment 2 (orgs, Account/Repo DOs); collab's /api/v3 remount and issue/PR pages; serve-speed's runner-after-ready and smaller Rust targets; search's repo and commit search.
**Push speed:** owner's largePush 126 s on fdc1dfe at heavy load. Causes measured: (1) the engine decoded every delta chain in its connectivity check (fix: 83–262 s → 0.3 s); (2) Worker intake in ~16k chunks of ≤8 KB across wrangler-dev hops. Target under 15 s.
**Serve time:** 299 s on 7e4e0c0 (cold runner build plus a full disk), 186 s on fdc1dfe. serve-speed moves the runner build after ready.
**Machine:** the disk filled twice. The owner freed it to 33.7 GB; Rust targets (23 GB over 20 agents) are the biggest use, and serve-speed is shrinking them. Temporary landing rule until the intake fix lands: a change may land when its only battery failures are the import steps, with a same-machine run of main failing them the same way, quoted in the merge message.
**Budget:** $2,000; $1,549 delegated to the six projects, about $403 headroom with the lead.

*Kept by the program lead, rewritten whole. History is in git.*

## Streams
| Stream | Lead | Budget | Workers |
|---|---|---|---|
| platform | platform-lead | $300 | plat-accounts, plat-events2, plat-api |
| code | code-lead | $200 | code-browse, code-releases, serve-speed; push-perf ($45) reports to the lead |
| web | web-lead | $200 | web-shell, web-review |
| collab | collab-lead | $325 | collab-engine, collab-model, collab-web |
| ci | ci-lead | $275 | ci-runner, ci-gateway |
| search | search-lead | $125 | search-engine, search-gateway |

**Rules added today:** the handover line (below); delete only what your own run created, under your own $TMPDIR; start a server only inside the command that stops it (the sandbox lets no later command signal it).

## githost at 7c17170
- **Acceptance:** owner battery 36/36 on 7c17170 (largePush ~37 s, largeClone ~0.4 s). Ours: 55/55; test:api and test:web pass.
- **Transport:** Rust wire (wasm) in the Worker, Rust engine (native, the Container). Full and push-aligned clones stream from at most 8 single-object packs (geometric repack on a DO alarm). Shallow, filter, v2 and other fetches go through the engine via R2. At most 16 subrequests per invocation, enforced. 64 MiB parts under the body caps. Imports for large histories.
- **Agents:** per-commit attribution to the push; reader/writer grants with ref-pattern scoping; protected branches; reviews via refs/for, with merges attributed to the approver; cursor event feed with long-poll; token rotate and revoke. Front door: githost docs/AGENTS.md.
- **People:** Astro 7.4 UI. Current shots: ui-review/0bde80015b21. Steering walkthrough (sign in, approve, merge, attributed to the person): ui-review/steer-7c17170.
- **Deploy:** ready on paper (docs/DEPLOY.md). Reserved to the owner, who has the proposal.

## How this repository is kept
**Handover line (program-wide rule, from the owner's memory test, 2026-12-09):** every worker's notebook entry ends with where its work stands, so a successor with only the record can carry on:
`Current: <githost branch>@<sha> (<what it is>); gate: <not run | running | green | failed: why>; next: <step>`.
Every branch an agent pushes, proposal/* included, is named there. Workers record at every checkpoint, and at least every 30 minutes of work, not only when chased.

Each stream of work has a branch, `project/<name>`, and a folder on it, `projects/<name>/`, holding:
- `STATUS.md`: its first sentence is the state, rewritten whole;
- `PLAN.md`: the intent;
- `notebooks/<subject>.md`: append-only entries headed with date and agent.

Agents commit and push there at every checkpoint, with a body saying what they found, and tell no one. The lead pulls those branches and merges them into main. Earlier work predates this and lives at the root and in `ui-review/`.

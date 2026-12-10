# Status

The program is building GitHub on Cloudflare, for agents as much as people. All six streams are running with workers, landing on githost main at 4f3bf18, where the owner's battery passes 36/36.

**Landed on main:** code search (gateway side, inert until the engine side passes an on/off battery comparison); the app shell (tokens, headers, repo tabs); merge, squash and rebase in the engine (full rerun pending).
**Next landings:** authorize()+can() and events/inbox/webhooks (platform); highlighting, releases and tags (code); issues and PR models with their APIs (collab); runner and checks API (ci).
**Push speed:** the cause is found (engine connectivity check decoding delta chains per object, plus Worker intake); fixes are in progress on project/push-perf.
**Machine:** the disk filled once; the owner cleared it to 43 GiB free, and agents clean up after every run. Load from ~24 sessions slows every timing, the owner's battery included.

*Kept by the program lead, rewritten whole. History is in git.*

## Streams
| Stream | Lead | Budget | State |
|---|---|---|---|
| platform | platform-lead | $300 | started; publishes the accounts and permissions model first |
| code | code-lead | $200 | started; push-perf (worker, $45, reports to lead) is on the 283 MB push |
| web | web-lead | $200 | started; ui-polish (worker, $10, reports to lead) fixes the banner and seed times |
| collab | collab-lead | $325 | started; engine merges and PR model while platform's model lands |
| ci | ci-lead | $275 | started; runner, parser and logs first |
| search | none yet | $125 | approved; waits for a session slot |

**Constraint:** the program runs at most 8 live local sessions. All 8 are in use, so leads work without workers for now.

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

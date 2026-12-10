# Status

The program is building GitHub on Cloudflare, for agents as much as people. All six streams run with workers and land on githost main, now at a196e21; the owner's battery passes 36/36 on every landing.

**Usable on main:** accounts, orgs, teams, roles and fine-grained tokens, with authorize()+can() on every route (platform, 6177a10); issues and pull requests in one number sequence under /api/v3, with reviews and merge/squash/rebase (collab); code search, with e2e tests on main (search, a196e21); releases, tags and forks sharing packs (code, ece03c1); Actions tab, runner and queued dispatch (ci, f029ba2); design system and app shell (web).
**Push speed:** both causes fixed. The engine's connectivity check (a06d1a3) and Worker intake (45eccef: store overlap, 1 MiB slices; also fixes import) are on main. Our full gate's large push was 112 s at load ~100; push-perf measured 15–19 s on the owner's shape at load 35–52. The owner's timing on 45eccef is awaited.
**Serve:** the build moved into install (cf1ff29), so serve-to-ready is ~7 s and warm ~2–5 s; install plus serve is still ~2 min of native cargo. Next: the runner after ready, and dev targets 937 → 438 MB.
**Next landings:** highlighting and browse (code); platform's v3 router and events; collab's suggestions, issue and PR pages, and the port fix; search across repos, commits, issues and PRs; ci artifacts.
**Rules added:** one target per agent (symlinked); trap cleanup; one gate per agent; random test ports; the landing lock refs/locks/landing for full gates; the narrow git path; features count only with their e2e tests on main.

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

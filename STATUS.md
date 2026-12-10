# Status

The program is building GitHub on Cloudflare, for agents as much as people. Milestones 1 to 3 are usable end to end on githost main (df5b96a, 2026-12-10), where the owner's battery passes 36/36. githost main is mirrored to github.com/c9r/githost, and this repo to c9r/githost-program (rewritten), both by the lead.

**Usable on main:**
- Accounts, orgs, teams, roles, fine-grained tokens, authorize()+can() on every route, and user and org reads (platform).
- Events through the outbox and Queues, an Index DO, webhooks, and a notifications inbox (platform).
- One /api/v3 router with GitHub's shapes; the acceptance interface is pinned by tests/api/acceptance.mjs.
- Issues and PRs: reviews, suggestions, merge/squash/rebase, branch protection with required checks and conversation resolution, cross-references, "Fixes #N" closing on merge (collab).
- CI on push and PR, the Actions tab, concurrency groups, artifacts, required checks blocking merges (ci).
- Code search, plus repository, commit, issue and PR search (search).
- Browse, blame, history, compare, archives, highlighting, releases, tags, forks sharing packs (code).
- The design system, the app shell, profiles and org pages, GitHub's /<owner>/<repo> URLs (web).

**Push:** the 286 MB owner-shaped push takes about 5 s on main (137–240 s before), after fixing the connectivity check, the runtime's 4 KB body reads (the front) and store contention. Production caps request bodies at 100 MB on Free/Pro; that's with the owner as a deploy decision.
**Serve:** about 5 s to ready after install, which now carries the ~90 s cold Rust build.
**Lead's walkthrough:** ui-review/walk-8c2c22f. Agent issue, PR, failing then passing CI, a person approves and merges, attributed in the log. Its two defects are fixed (merge-box blockers; Needs you checks at #9d).
**Subrequests (charter):** every stream audits its routes at worst-case input against fixed per-route ceilings, read from the counter header; a missing header or an unaudited route fails the gate. Platform (HTTP and queues), CI, search, code, web and collab are all on main. The audits found and fixed one real violation (refs/for pushes grew 3 per ref, fixed at 7aacabc) and two growths in queue consumers. Since dcef612, nothing on githost uses more than 10 of 16. *(lead, 2026-12-10)*
**Also on main since df5b96a:** CODEOWNERS, push-side protection, auto-merge (re-checks the enabler live), PRs from forks, per-job GITHUB_TOKEN, agents people and orgs own with sticky revocation, repo and org administration in the UI, user settings and tokens, the Code tab, why each PR waits.
**Gates:** gate:quick runs suites in parallel with api in 2 shards, about 2.5 min (was 7–11); gates wait while load is above 30; every long run goes through projects/web/tools/bounded.sh, never TaskStop (its SIGKILL orphaned processes and drove the load to about 300 on 2026-12-10).
**Landing:** LANDING.md is the queue. Quick landings land when ready; lock entries go in order; `exclusive:` holds; projects/collab/tools/may-push.sh enforces it all before every push. gate-speed (code) is making the quick gate parallel, target under 8 min, because gates were slower than the gap between landings.
**Next:** platform's REST completion (#13), agent ownership (#29), code's Code tab (#22), search for every owner (#10), CI's job token (#14), protection on the push side (#15), fork PRs (#16), CODEOWNERS (#21).
**Budget:** $2,000; about $1,549 delegated to the six projects.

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

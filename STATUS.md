# Status

The program is building GitHub on Cloudflare, for agents as much as people (charter 5c6747c, plan 20ed2f1). Five of six streams are running and search starts when a session slot frees. githost main is 7c17170, and the owner's battery passes 36/36 on it.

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

## Open, small
- The merge banner reads "Merged (merge)".
- Seeded demo times mostly read "just now".
- Local workerd takes in large pushes slowly (~37 s on the owner's machine vs ~11 s on ours).

## How this repository is kept
Each stream of work has a branch, `project/<name>`, and a folder on it, `projects/<name>/`, holding:
- `STATUS.md`: its first sentence is the state, rewritten whole;
- `PLAN.md`: the intent;
- `notebooks/<subject>.md`: append-only entries headed with date and agent.

Agents commit and push there at every checkpoint, with a body saying what they found, and tell no one. The lead pulls those branches and merges them into main. Earlier work predates this and lives at the root and in `ui-review/`.

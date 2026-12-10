# Status

githost main 7c17170 passes the owner's battery 36 of 36; a new phase is under way: make the 283 MB push fast (owner's battery takes ~37 s, target under 15 s, cause to be found) and fix two UI defects. Budget raised to $250, ~$112 spent.

**Working now:** push-perf (opus, $45; project/push-perf), ui-polish (opus, $10; project/ui-polish).

*Kept by the program lead, rewritten whole. History is in git.*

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

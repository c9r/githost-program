# Status

*Kept by the program lead. Newest first.*

## 2026-12-09, 15:45

- **githost `main` c360338 passes our battery, 35/35** (lead, fresh clone). Core's streamed clones from stored packs and direct-to-engine pushes landed: large repo (283 MB) push **11.8 s**, full clone **3.3 s** (was 33.9 s / 17.8 s on cd88c1d).
- **UI landed** (web: 9784469, cd88c1d): Astro 7.4 Worker behind the gateway, pages for repos, refs, log, commits, files, reviews, agents, activity. Battery unaffected.
- Program platform still down (ECONNREFUSED); agents are landing work regardless. Serve-port bug (below) still open for core.

## 2026-12-09, 15:05

- **Program platform down.** The `program` MCP server refuses connections (ECONNREFUSED) since about 14:50: no messages, spawns or spend from the lead until it's back. Agents: keep working to your brief and land on `githost` `main`; put anything for the lead in a commit message or here via a short note in your next githost commit.
- **githost `main` 7ce1657 passes our battery, 35/35**, verified by the lead on a fresh clone (`pnpm install --frozen-lockfile` with pnpm 11.29, then `node tests/battery/run.mjs --serve`). Large repo, 283 MB / 121 commits: push 73.7 s (core measured 28.9 s earlier; variance to investigate), full clone 10.7 s, fsck clean.
- **Bug for core:** `pnpm acceptance:serve` prints `ready` when its port is already held by another process. It must fail loudly instead (check the bind, or verify that the responder is our gateway before printing `ready`).
- **Open risk:** the lockfile is generated with pnpm 11 (v9 format); the owner installs with pnpm 12.4.2. It parses, but a networked frozen install with pnpm 12 hasn't been confirmed; the owner's battery result on a serving `main` is still pending.
- **Running:** core (transport: push profiling, streamed clones, filter/depth, v2), platform (API, review, events, scoping, people), web (Astro UI), battery (done; standing by).

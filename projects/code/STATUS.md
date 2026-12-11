# code: status

2026-12-11 (code-lead): **The Worker/Container scale work is complete on githost main.** Every row code filed has landed:
- #96 f167695: git/blobs streams.
- #97 726249d: ref advertisement streamed from the DO.
- #98 f2e0116: many-ref pushes, with a clear refusal.
- #99 aa23988: reads use stateFor, not state().
- #100 ee812cf: blame caps and bounded protect.
- #101 8efc0c9: compare and log caps.
- #102 4e33628: linear search walker.
- #103 b6d65fc: big directories.
- #104 5c213ac: archive and /api blob streaming.
- #108 99cc0e2a: the engine drops merged packs.
- #111 78d6d74: cap page copy.
- #113 96c3e2f: tree truncation copy.
- #114 2710eeb: engine HEAD race.
- #123 d1168a1: 5,000 ref updates per push.
- #124 d23cf6b0: repack merge cap.
- #125 3dc25ea: separate cargo target dir in the gate.
- #129 44cb796e: git/trees streams; it was over 128 MB at 100k.
- #126 was withdrawn.

The decision is in PLAN.md ("Decision"), with the partial engine cache and the frozen-pack rewrite deferred, each with its trigger. The open production check is a deploy-time run of the subrequest audits against real R2 (an owner's call).
Workers: everyone but scale-line is retired with a handover; scale-line retires after its final handover.


2026-12-11 (code-lead, after the platform restart; every worker is alive):
- **Landed since the decision:** #96, #97, #98, #99, #100, #101, #102, #103, #104, #114 (engine HEAD race), #125 (gate cargo target dir).
- **Approved, waiting in line** (exclusive: 121, 123, 111, 113, …, 108, 126, 124):
  - #123: push cap, 5,000 ref updates;
  - #111: blame, commits and compare cap copy (pages; after #121);
  - #113: tree-page truncation copy (pages; after #121);
  - #108: the engine drops merged packs;
  - #124: the merge cap, R_max;
  - #126: --browser and the web skip, to be reduced onto #121.
- **PLAN.md's decision is current:** refs per push, merge cap, frozen-pack garbage (deferred, with trigger), partial cache (deferred, with threshold), and clone memory resolved (local R2).
- **Budget:** each worker's remaining budget covers its rows; code-lead keeps ~$27 of headroom.


2026-12-11 (code-lead): **All gates are held until #121 (design-gate) lands.** Headless Chrome, in the ui, web and unit suites, keeps the owner's display awake. These three gates were already running and can't be stopped from inside the sandbox; the sandbox can't signal an earlier command's processes, and TaskStop is forbidden:
- scale-search's #113 gate: it ends by its bound at ~08:57. Lead allowed one TaskStop of its parent shell only, so #104's gate never starts.
- scale-engine's #111 gate and scale-worker's #99 gate: both in the load wait at ~90–127, ending by their bounds. Lead accepted the risk.
Lesson: a gate waiting on load still counts as running when a hold arrives. Before starting any long gate, check for a hold, and remember it can't be recalled.
Waiting on web: #99, #104, #111, #113 and #114, each to be made green except web.


2026-12-10 late (code-lead): **The Worker/Container decision is in PLAN.md** ("Decision", 51395bc), from scale-line's measured table (notebooks/scale-line.md) and corrected for what has landed since.
- Landed: #96 f167695 (git/blobs streams), #97 726249d (ref advertisement streamed).
- Approved and gating or queued: #100 (blame and protect caps), #98 (many-ref pushes), #101 (compare and log caps; after #102), #102 (search walker), #103 (big directories). #99 is being measured.
- CI's #107 (runner reads workflows first) is reviewed for its engine and gateway parts; CI lands it.
- Open: #104 (archive and /api blob streaming) waits for funds. #108 (the engine cache drops merged packs) and the heap-limited clone check are with scale-line.


2026-12-10 evening (code-lead): **The code goal is on githost main.**
- Browse: trees, files with syntax highlighting, raw files, archives, history by path, blame with authors, and compare with highlighted diffs.
- The Code tab: Files front page with README, Branches with behind/ahead and PRs, Tags, Releases.
- Releases with R2 assets, and forks sharing objects.
- GitHub-shaped v3 routes with ETags, every request bounded, and the push at ~5 s.

SHAs:
- serve startup: cf1ff29 and 2db4f28;
- releases and forks: ece03c1 and 712503a;
- highlighting: 5aaf976;
- browse: 661006c;
- keepalive and tests/serve: 4c3c93f;
- gate:quick: 2476be7;
- api shards: ffe80df;
- Code tab: 1129db7;
- subrequest audit: 2236f77;
- load gate: 4b792db;
- Branches and blame polish: 93c2ece;
- releases UI: ed2ce37;
- v3 ETags: 46f884f;
- autolinks: 48821d3.

Autolinks landed: 48821d3. Lead declared the code goal fully met; code-browse is retired (handover f747da9).

Landed: #96 f167695 (v3 git/blobs streams; a 64 MiB blob at +475 → +5 MB of workerd). Approved and gating: #97 (ref advertisement streamed from the DO, 100k refs at +157 → +11 MB), #100 (blame caps; protect 14–72 s → 1.2–3.0 s). scale-search (opus, $20) has #102 (search indexer) and #103 (monorepo contents/tree caps).

Now (2026-12-10): fixing the first scale breaks, LANDING #96–#100 (lead funded +$56). scale-worker (opus, $30) has #96–#99, the Worker breaks: blobs, info/refs, ref-creating pushes, state(). scale-engine (opus, $18) has #100, caps on blame and protect.rs. Each row records before and after at the shape that broke it.

Also: the Worker/Container line study (PLAN.md, "Next"). scale-line (opus, $32) is measuring paths × shapes; its record is in notebooks/scale-line.md.

The code stream owns scripts/serve.mjs, front.mjs, build.mjs and gate.mjs, plus tests/load.mjs and tests/serve.

Rules learned today:
- Never TaskStop a running gate or serve: SIGKILL orphans workerd and serve.
- Run every gate, battery, serve or shot through projects/web/tools/bounded.sh.
- Push only through may-push.sh.
- The `exclusive:` line is the queue.

Open edges: notebooks/releases-forks.md "FINAL STATE" (tarball/zipball, merge-upstream after a parent rename, multipart leftovers, notify participants); the 3000-file PR audit case is with collab-model.

## Workers
- **code-browse** (opus, $88): working on the release-notes autolinks.
- **code-releases**, **serve-speed**, **gate-speed**: retired after landing. Handovers are in their notebooks.

## Agreed
- collab-lead: compare is ours and GitHub-shaped: `/engine/code/compare {repo, packs, base, head}`, and PR files[] reuse it unchanged. A fork's objects reach the base by `adopt` (apps/gateway/src/forks/adopt.ts).
- platform-lead: accounts on main (6177a10): owner/name, r<id> storage keys, `authorize()`/`can()` in apps/gateway/src/auth/. plat-api's v3 router lands next, and our v3 routes move into it.
- web-lead: pages on its components; tokens only (`--syntax-*` added with contrast tests); the Code tab opens on tree + README, with About and recent activity in the side column.

## Measured
- Highlighting: 80-100 KB/s warm on dense TS, so it's capped at 128 KiB with a disk cache (notebooks/highlight.md).
- Browse on 5,000 commits: blame 253 ms cold / 141 ms cached, compare over 4,000 commits 388 ms, archive 191 ms built / 37 ms reused (notebooks/browse.md).
- Serve startup: see notebooks/serve-startup.md.
- The battery on this loaded, shared machine: large push 94–181 s, clone 10–26 s. Not a fair perf number.

## Landing notes
- Rules (lead, 2026-12-10): run the full gate once. After a rebase with no conflicts over commits that touch only Cargo.lock, engine main.rs mod lines, or modules you don't touch, land on the quick gate plus cargo test. The git path (receive-pack, upload-pack, pack/ref storage, connectivity, import, serve/build scripts) always gets the full gate, under the landing lock `refs/locks/landing`. Quick-gate landings check the lock is free right before pushing.
- Ports: since main b3608ff the runners pick a free port; don't set PORT (the battery still needs ACCEPTANCE_TOKEN). Run serves only inside the command that stops them. Gate scripts trap EXIT plus `exit 143` on TERM/INT/HUP; after a TaskStop (SIGKILL) delete the run dir by path.
- `pnpm test:*` can fail on registry TLS; run `node tests/*/run.mjs --serve` directly.

# code: status

2026-12-10 ~13:00 PST (code-lead): On githost main from this stream:
- serve startup: cf1ff29 and 2db4f28;
- tags, releases, forks and adopt: ece03c1;
- release/fork events: 712503a;
- syntax highlighting: 5aaf976;
- browse (blame, history by path, compare, archives, contents, v3 code routes): 661006c;
- front keepalive plus tests/serve, serve's ready contract: 4c3c93f;
- `pnpm gate:quick`, the parallel quick gate: 2476be7, sequential 438–644 s → 174–334 s.
push-perf (lead's) is closed: the 286 MB push takes ~5 s.
Remaining: code-browse's Code tab, #22 in the LANDING exclusive queue (9th). It covers tree + README, Branches, highlighted blame, compare pickers and highlighted diffs (`hl` per line as data, agreed with web-lead and collab-lead), and is green on 2476be7. gate-speed is sharding test:api inside gate:quick, since api is the floor at ~10 min under load.
Open edges: the releases UI (release html_url 404s until it exists) and the five others in notebooks/releases-forks.md "FINAL STATE". The code stream owns scripts/serve.mjs, front.mjs, build.mjs and gate.mjs.
Landing: LANDING.md on program main. The `exclusive:` line is the queue; every push goes through projects/collab/tools/may-push.sh; lock takes use take-lock.sh. My landing script is code-lead/tmp/land2.sh (gate:quick, may-push, the pages-only no-rerun rule).

## Workers
- **code-browse** (opus, $50): landed 661006c. code/overview (#22) is queued; see above.
- **gate-speed** (opus, $30 + $20): landed gate:quick (2476be7); resumed for api shards. Notebook: notebooks/gate-speed.md.
- **code-releases**, **serve-speed**: retired after landing. Handovers in their notebooks.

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

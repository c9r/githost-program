# code: status

2026-12-10 04:45 PST (code-lead): On githost main from this stream: serve startup (cf1ff29, 2db4f28: cold 122 s → 7 s), tags/releases/forks/adopt (ece03c1), release/fork events and the parent-id guard (712503a), and syntax highlighting with the page fixes (5aaf976: engine `highlight` action, /api/repos/:repo/highlight, --syntax-* tokens). push-perf (lead's) is closed: the 286 MB push takes ~5 s on main. Remaining: code-browse (blame, path history, compare, archives, v3 code routes, then the Code tab), LANDING.md #11 under the lock, after web-shell's URL move and search 4. The code stream now owns scripts/serve.mjs, front.mjs and build.mjs (lead); I reviewed collab-model's serve state-leak fix 1835b87 (OK, LANDING #3a). Landing queue: LANDING.md on program main. Nobody pushes without reading it, and workers ask me for a go.

## Workers
- **code-browse** (opus, $50): engine `/engine/code/*` (blame, history by path, compare, contents, archives), gateway `code/` and v3 routes, plus UI. Next: the Code tab as GitHub's (tree + README rendered in the engine with pulldown-cmark+ammonia, Branches subpage), agreed with web-lead. Chased 03:13 for a record update (last commit 3ceea23, 3 h old).
- **code-releases**: retired 2026-12-10 after landing ece03c1 and 712503a (release/fork events, parent-id guard). Handover with six open edges in notebooks/releases-forks.md "FINAL STATE"; the releases UI after the /<owner>/<repo> rename is the next one to pick up.
- **serve-speed**: landed and retired.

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

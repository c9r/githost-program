# code: status

2026-12-10 ~00:30 PST (code-lead): serve startup is on githost main (cf1ff29: cold serve after install 122 s → 7 s, warm 2–5 s). Highlighting (project/code, green on quick gates over cf1ff29), tags/releases/forks (code/releases dc0d8a1, full gate) and browse (code/browse, green) are queued behind lead's hold for push-perf's intake fix (45eccef). Landing order after it: code-releases (full gate, under the landing lock), code-lead, code-browse.

## Workers
- **code-browse** (opus, $50): engine `/engine/code/*` (blame, history by path, compare, contents, archives), gateway `code/` and v3 routes, plus UI. Ported to owner/name and r<id>. Next: the Code tab as GitHub's (tree + README rendered in the engine with pulldown-cmark+ammonia, Branches subpage), agreed with web-lead.
- **code-releases** (opus, $45): tags, releases with assets in R2, forks sharing packs through a per-network ledger, `adopt` for PRs from forks, merge-upstream. Ported to accounts. Forks touch pack storage, so they land on the full gate under the landing lock.
- **serve-speed** (opus, $35): landed cf1ff29. Next: the runner built and started after ready (proposal/serve-speed/2), then the dev-profile disk trim with target sizes before and after.
- **push-perf** reports to lead; its connectivity fix is on main (a06d1a3), and the intake fix (45eccef) is landing.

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
- Ports: always set an explicit random PORT. Run serves only inside the command that stops them.
- `pnpm test:*` can fail on registry TLS; run `node tests/*/run.mjs --serve` directly.

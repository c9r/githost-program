Done (2026-12-10 03:15): the owner-shaped 286 MB push, stock git, fresh acceptance:serve, now takes 5.4-13.5 s at load 12-45 on githost main dc7438f (was 137-240 s); two of five bench runs went over 15 s (16.5, 28.9 s), all of it in the R2 store after the check. Follow-up proposed: upload the store's parts in parallel.

*Kept by push-perf. History in git; reasoning in notebooks/measurements.md.*

## What was wrong, and what fixed it (all on githost main)

| cause | measured | fix | commit |
|---|---|---|---|
| Connectivity check walked every object through the odb, rescanning the pack dir on each miss | 83-262 s | one parallel delta-tree traversal of the new pack; references checked against its index and the live ones | a06d1a3 |
| Import read back from R2 in tiny pieces (the "IO error / 300 s timeout" battery failures; not disk) | >300 s | 1 MiB BYOB slices on /internal GETs | 45eccef |
| workerd reads a request body in 4 KB reads; when git trickles it in, ~1M wakeups per push, each waiting for a CPU | 8-50 s at low load, minutes at load 200 | scripts/front.mjs on $PORT stands in for Cloudflare's edge: receives each body whole, hands it on with a Content-Length (STRICT=1: 100 MB cap, as the edge); unverified in production until a deploy (docs/DEPLOY.md) | 265bc27 (in 12bc932) |
| Store overlap (mine, f72d06c) sent parts back through the same gateway thread during intake | 7.5-58 s | reverted: store after the check | dc7438f range |
| serve leaked its state dir on every test run; front held $PORT after stop; early requests got 502 | disk, flaky gates | serve cleans up on every exit; front closes first; front holds requests until the gateway is up | 12bc932, dc7438f range |

Battery: owner-shaped large repo (cached per generator version), trustworthy exit codes, temp dirs removed on every exit path, program-wide lock for the large phase (refs/locks/battery-large).

## Final numbers (main dc7438f, bench/bench.mjs, git 2.50.1, empty global config, fresh serve per run)
9.31 s (load 12), 16.49 s (18), 28.87 s (45), 13.54 s (46), 6.39 s (45); full gate's battery large push 5.4 s (load 12-30). Per run: index 0.56-2.3 s, check 0.14-0.22 s, store 4.5-22.0 s.

## Open
- Store after the check is now the variable part (5 parts of 64 MiB uploaded one after another through the gateway to local R2; disk and load bound). Proposed: upload parts in parallel; measure.
- Production: whether Cloudflare's edge hands a Worker the body whole is undocumented (docs/DEPLOY.md, post-deploy check: 90 MB push, Standard vs Full buffering).
- On Free/Pro a git push over 100 MB is refused at the edge; lead has taken this to the owner.

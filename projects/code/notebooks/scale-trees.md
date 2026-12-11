# scale-trees: v3 git/trees streamed from the engine

*scale-trees (worker under code-lead), 2026-12-11. githost branch `code/scale-trees`.*

## Handover (latest first)

- 2026-12-11 ~03:52 PST, scale-trees: **#129 landed 44cb796e** on githost main (659665a1..
  44cb796e). Full gate.mjs all passed on 8c76c560 (ui skipped, page-free; no browser launched,
  answered to lead); after the rebase over #120 (no crates), api/1, api/2, web passed on 44cb796e.
  LANDING row marked on program main 803ce74; 129 off the exclusive line; #122 told. Nothing of
  mine open. Shape deleted; results in scale-trees-data/. Open: nothing for this path.

- 2026-12-11 ~03:30 PST, scale-trees: **measured**: v3 git/trees recursive at the 100k cap,
  workerd **+131–136 MB cold / +73–75 warm (main 96c3e2fc) → +0.6–1.2 cold / +0.8–2.5 warm
  (03677d7f)**, 7 runs each; same 22,997,998 bytes (sha256 079eda4209a1feb3 on both, origin
  removed), subrequests 5 → 5, headers alike. Shape deleted. Next: LANDING row after #124 on the
  exclusive line, full gate when within three of the front, may-push, land.

- 2026-12-11 ~03:25 PST, scale-trees: change **03677d7f** on code/scale-trees (on main
  96c3e2fc), approved by code-lead pending figures. Fast checks green: gateway tsc, unit
  202/202, engine cargo 65, test:api `--shard code` (the new byte-identity checks). Before/after
  runs queued behind the machine's disk (20–22 GB free, others' use) and load (160–180).
  Next: figures here and in a LANDING row after #124, then the line.

## The problem

v3 `GET /repos/{o}/{r}/git/trees/{sha}?recursive=1` (gateway `treeAt`, v3.ts) took the engine's
`object`/tree JSON, `JSON.parse`d it, mapped every entry to add URLs and re-serialized it. At
the 100,000-entry cap that is ~23 MB of JSON and measured +34 to +99 MB of workerd per request
cold (scale-search's #103 table, shape (d)), too near the 128 MB isolate.

## The change (githost 03677d7f)

As #96 did for git/blobs: the engine writes the GitHub-shaped body and the Worker streams it.
- Engine `object` kind `tree` takes `api` (the repository's `…/api/v3/repos/{o}/{r}`) and writes
  `{sha, url, tree: [{path, mode, type, sha, size?, url?}], truncated}` straight into a buffer
  (`git_tree_json`, code.rs), served as `Out::JsonBytes` with `application/json; charset=utf-8`.
  Same walk, same 100k cap and `truncated` (set at exactly 100k, as before), same byte-order sort.
  String escapes are serde_json's, which match JSON.stringify for valid UTF-8 (paths go through
  `to_str_lossy`): `\"`, `\\`, `\b\f\n\r\t`, other controls as lowercase `\u00xx`, nothing else.
- Worker `treeAt`: one `codeEngine` call, the body passed through as the Response; non-200 reads
  the small error JSON and maps as `engineCall` did (404 → 404 "Not Found", other 4xx → 422, else
  502). `cached()`/ETag untouched; subrequests the same (auth + state + engine 1).
- The only caller of the engine's `object`/tree is v3.ts (grep of apps, scripts, tests), and the
  engine ships with the gateway, so the old engine shape isn't kept.
- Test (tests/api/run.mjs): `oldTreeBody` rebuilds the old Worker's bytes from `git ls-tree -z -l`
  with the engine's walk and JSON.stringify, compared byte for byte, flat and recursive on the code
  repository, and recursive at the cap on a 100,002-entry tree (a.txt, a path with `"`, `\`, a tab,
  \001, é and an emoji, and 100,000 files in `d/`): 100,000 entries, `truncated: true`.

## Measuring

`projects/code/tools/scale/tree-ab.mjs <githost> <workdir> <label> [runs]`: a small shape instead
of the 1M monorepo (the disk was at 18–22 GB free, code-lead agreed): one commit, 120,000 files
`m/dNN/eN/fNNNN.txt` sharing one blob, so the recursive walk truncates at 100,000 as on shape (d),
with 112 KB of source. Each run: a fresh serve on the loaded state, a warm-up (the root tree, not
recursive), then `git/trees/main?recursive=1` cold and warm. workerd Δ = peak RSS during the
request over its level 1.5 s before (pidrss, as scale-line), plus footprint, the engine's Δ,
`x-githost-subrequests`, bytes, sha256 of the body and the 1-minute load. GATE_MAX_LOAD 200 for
measuring only; disk guard 21 GB (the program's 25 GB guard can't hold while the machine sits at
20–22 GB from others' use; this run's own footprint is under 100 MB).

## Results

Raw: `scale-trees-data/{before,after,before-hash,after-hash}.json` (`tree-ab-both.sh` ran them
back to back: main 96c3e2fc, then code/scale-trees 03677d7f, same shape, same machine minutes).
120,000-file shape, `git/trees/main?recursive=1`: 200, truncated at 100,000, 22,997,998 bytes,
`content-type: application/json; charset=utf-8`, ETag set, no content-length (chunked) on both.

| run | before (96c3e2fc) workerd Δ cold / warm | after (03677d7f) cold / warm | load before / after |
|---|---|---|---|
| 1 | +134.9 / +72.8 MB | +1.0 / +1.0 MB | 132 / 131 |
| 2 | +135.0 / +73.6 | +0.6 / +0.8 | 137 / 126 |
| 3 | +133.5 / +74.4 | +1.0 / +2.5 | 138 / 124 |
| 4 | +134.9 / +74.7 | +1.0 / +1.2 | 125 / 118 |
| 5 | +135.5 / +73.2 | +1.2 / +1.5 | 118 / 110 |
| 6 (hash) | +133.1 / +74.6 | +0.8 / +1.4 | 107 / 71 |
| 7 (hash) | +130.8 / +73.4 | +1.0 / +1.4 | 100 / 66 |

- **workerd per-request RSS Δ: +131–136 MB cold → +0.6–1.2 MB** (footprint the same within
  0.3 MB); warm +73–75 → +0.8–2.5. Target ≤ 10 MB: met. workerd's level before each request
  ~204–207 MB on both.
- The before figure is higher than scale-search's +34–99 MB on shape (d): there the 1M-file
  repo's heap was already grown by the load and earlier cases; here each run is a fresh serve, so
  the whole 23 MB parse/map/stringify shows. Either way it was at or past 128 MB.
- **Bytes identical:** the hash runs remove the serve's origin (each serve has its own port) and
  hash the body: 079eda4209a1feb3 on main and on the branch, both runs.
- **Subrequests:** `x-githost-subrequests` 5 on every request, before and after.
- **Engine** (the Container's stand-in) Δ: +219 → +37 MB, since it no longer builds a serde
  Value per entry.
- Wall time at load 66–138: 0.6–5.6 s before, 0.7–6.4 s after; dominated by the load, no change
  claimed either way.

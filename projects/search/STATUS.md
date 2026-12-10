# Search: status

Code search works end to end on githost main at 3df5655 (engine) with fdbcb84 (gateway): indexed on push via the queue, queried in 4 subrequests, incremental, outsiders get nothing (checked by hand by search-lead; on/off comparison in engine.md 3a0a258; lead told). Code search works on githost main again at a196e21 (segments keyed search/r<id>/; broken 6177a10..a196e21), now guarded by e2e tests in test:api and test:web; lead told. Repo, commit, issue and PR search (proposal/search-gateway/2) land next, then search for repos of any owner. The bounded-memory index is on main (30e367c: heap ~65 MB build, ~3 MB query at 1× and 10×); search-engine retired. Next: search for repos of any owner (plan in metadata.md, 968ccf5). *search-lead, 2026-12-09.*

- **search-engine** (Opus, $35): landing index build and query on main, then measuring the large repo → notebooks/engine.md (not yet written; chased).
- **search-gateway** (Opus, $30): lands the held end-to-end search tests after the engine → notebooks/gateway.md.
- **Open:** segment and engine routes key repos by a slash-free name; platform's owner/name repos need the same encoding packs adopt.
- **Next:** repositories, issues, PRs and commits, once platform's authorize/can, /api/v3 router and events queue are on main (MODEL.md, project/platform f2aaff8).

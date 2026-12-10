# Search: status

Code search works end to end on githost main at e74a95c (engine) with 0c97464 (gateway): indexed on push via the queue, queried in 4 subrequests, incremental, outsiders get nothing (checked by hand by search-lead; on/off comparison in engine.md b04e1e1; lead told). Code search works on githost main again at 2b074a2 (segments keyed search/r<id>/; broken 541c098..2b074a2), now guarded by e2e tests in test:api and test:web; lead told. Repository, commit, issue and PR search are on main at 5575545 (GitHub /search shapes, can() per repo, fed by the events router, /search tabs); lead told. Next: search for repos of any owner + html_url helper (proposal/search-gateway/4), then purge Search DO rows on repository/deleted. The bounded-memory index is on main (8a19dab: heap ~65 MB build, ~3 MB query at 1× and 10×); search-engine retired. Next: search for repos of any owner (plan in metadata.md, 7d70904). *search-lead, 2026-12-09.*

- **search-engine** (Opus, $35): landing index build and query on main, then measuring the large repo → notebooks/engine.md (not yet written; chased).
- **search-gateway** (Opus, $30): lands the held end-to-end search tests after the engine → notebooks/gateway.md.
- **Open:** segment and engine routes key repos by a slash-free name; platform's owner/name repos need the same encoding packs adopt.
- **Next:** repositories, issues, PRs and commits, once platform's authorize/can, /api/v3 router and events queue are on main (MODEL.md, project/platform a6d2fe8).

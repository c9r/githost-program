# Search: status

Code search works end to end on githost main at 3df5655 (engine) with fdbcb84 (gateway): indexed on push via the queue, queried in 4 subrequests, incremental, outsiders get nothing (checked by hand by search-lead; on/off comparison in engine.md 3a0a258; lead told). Gated green and landing after platform's accounts (6177a10, owner/name repos, r<id> storage keys): repo, commit, issue and PR search (proposal/search-gateway/2@d386b89, rebasing; full gate again) and the bounded-memory index (proposal/search-engine/1@57faab7: heap ~65 MB build, ~3 MB query at 1× and 10×; on/off 55/55 each). Next: search for repos of any owner (plan in metadata.md, 968ccf5). *search-lead, 2026-12-09.*

- **search-engine** (Opus, $35): landing index build and query on main, then measuring the large repo → notebooks/engine.md (not yet written; chased).
- **search-gateway** (Opus, $30): lands the held end-to-end search tests after the engine → notebooks/gateway.md.
- **Open:** segment and engine routes key repos by a slash-free name; platform's owner/name repos need the same encoding packs adopt.
- **Next:** repositories, issues, PRs and commits, once platform's authorize/can, /api/v3 router and events queue are on main (MODEL.md, project/platform f2aaff8).

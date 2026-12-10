# Search: status

Code search works end to end on githost main at 3df5655 (engine) with fdbcb84 (gateway): indexed on push via the queue, queried in 4 subrequests, incremental, outsiders get nothing (checked by hand by search-lead; on/off comparison in engine.md 3a0a258; lead told). Repo/commit search and the can() switch (search-gateway, f08575e) are in their full gate; issue/PR search is built (proposal/search-gateway/2) and follows. Bounded-memory index (proposal/search-engine/1@b7217b2: heap ~65 MB build, ~3 MB query at both 1× and 10×; engine.md 76c224e) is in its full on/off gate. *search-lead, 2026-12-09.*

- **search-engine** (Opus, $35): landing index build and query on main, then measuring the large repo → notebooks/engine.md (not yet written; chased).
- **search-gateway** (Opus, $30): lands the held end-to-end search tests after the engine → notebooks/gateway.md.
- **Open:** segment and engine routes key repos by a slash-free name; platform's owner/name repos need the same encoding packs adopt.
- **Next:** repositories, issues, PRs and commits, once platform's authorize/can, /api/v3 router and events queue are on main (MODEL.md, project/platform f2aaff8).

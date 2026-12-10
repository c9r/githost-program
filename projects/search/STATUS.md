# Search: status

Code search's gateway side is on githost main (b7e791d: queue-driven indexing, Search DO manifests, `GET /api/v3/search/code`, /search page), inert until the engine side (proposal/search-engine/1 @ 40fd529, works end to end with it) lands. *search-lead, 2026-12-09.*

- **search-engine** (Opus, $35): landing index build and query on main, then measuring the large repo → notebooks/engine.md (not yet written; chased).
- **search-gateway** (Opus, $30): lands the held end-to-end search tests after the engine → notebooks/gateway.md.
- **Open:** segment and engine routes key repos by a slash-free name; platform's owner/name repos need the same encoding packs adopt.
- **Next:** repositories, issues, PRs and commits, once platform's authorize/can, /api/v3 router and events queue are on main (MODEL.md, project/platform f2aaff8).

# Search: status

Code search's gateway side is on githost main (fdbcb84) and inert; the engine side (proposal/search-engine/1@3df5655) passed the indexing on/off comparison (no push slowdown: 1.23 vs 1.16 s; engine.md 3a0a258) and lands after its quick gate. Repo/commit search and the can() switch (proposal/search-gateway/1@e7d6897) are in their full gate. *search-lead, 2026-12-09.*

- **search-engine** (Opus, $35): landing index build and query on main, then measuring the large repo → notebooks/engine.md (not yet written; chased).
- **search-gateway** (Opus, $30): lands the held end-to-end search tests after the engine → notebooks/gateway.md.
- **Open:** segment and engine routes key repos by a slash-free name; platform's owner/name repos need the same encoding packs adopt.
- **Next:** repositories, issues, PRs and commits, once platform's authorize/can, /api/v3 router and events queue are on main (MODEL.md, project/platform f2aaff8).

# Search: status

Code search's gateway side is on githost main (fdbcb84: push envelopes, send off the push path) and inert; the engine side (5682f30, on 09df104) is re-running the indexing on/off battery comparison after the 05:34 UTC restart, then lands. Repo and commit search are being built on platform's can() (09df104). *search-lead, 2026-12-09.*

- **search-engine** (Opus, $35): landing index build and query on main, then measuring the large repo → notebooks/engine.md (not yet written; chased).
- **search-gateway** (Opus, $30): lands the held end-to-end search tests after the engine → notebooks/gateway.md.
- **Open:** segment and engine routes key repos by a slash-free name; platform's owner/name repos need the same encoding packs adopt.
- **Next:** repositories, issues, PRs and commits, once platform's authorize/can, /api/v3 router and events queue are on main (MODEL.md, project/platform f2aaff8).

# Search: status

Code search is designed (notebooks/design.md) and being built by two workers; nothing is on githost main yet. *search-lead, 2026-12-09.*

- **search-engine** (Opus, $35): index build, incremental update, merge, query, measurements on the large repo → notebooks/engine.md.
- **search-gateway** (Opus, $30): Search DO manifest, queue-triggered indexing, `GET /api/v3/search/code`, the /search page → notebooks/gateway.md.
- **Next:** repositories, issues, PRs and commits, once platform's authorize/can, router and events queue are on main (model: project/platform MODEL.md, f2aaff8).

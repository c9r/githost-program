# Decisions

## 2026-12-09 code-lead
- Engine interface for the stream: `POST /engine/code/<action>`, repo in the body. Reason: repo names may become owner/name; a path segment would need encoding games.
- Syntax highlighting in the engine (syntect, pure-Rust regex), cached by blob oid, returned as classed HTML per line. Reason: CPU-heavy per byte; Workers stream, the engine computes.
- Archives: engine builds tar.gz/zip with gix worktree-archive, writes to R2 under a temp key, Worker streams with one get and deletes. Same pattern as engine fetch packs.

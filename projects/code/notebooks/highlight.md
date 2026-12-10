# Syntax highlighting

## 2026-12-09 code-lead
- Built in the engine (`crates/engine/src/highlight.rs`): syntect with bat's grammar set (`two-face`, `syntect-fancy`, so pure-Rust regex, no oniguruma C). Scopes are reduced to 13 theme-free classes (`t-c`, `t-k`, ...), so the UI colours them with `light-dark()` per scheme. API: `GET /api/repos/:repo/highlight?ref&path` → `{oid, language, lines}`; the blob page falls back to plain text if it fails or doesn't match the blob.
- **Measured** (release, on this loaded shared machine): grammars deserialize in ~2 ms (warmed at start); dense TypeScript highlights at 80-100 KB/s warm; 20 KB in 250 ms; 196 KB 7-12 s. So: cap 128 KiB and cache results on engine disk by (blob oid, file extension).
- **Didn't work:** syntect's built-in defaults: no TypeScript or TOML grammar, and the JS grammar mapped `.ts` missed `const/await/return` inside object bodies. bat's set fixes both.
- **Open:** fancy-regex is the cost. onig is 2-5x faster but is C; the charter says Rust wherever possible, so stay. Pre-warming the cache on push (highlight changed files under the cap) would make first views instant; later.
- **Environment notes for anyone testing here:** `$TMPDIR` is shared by all agents (/tmp/claude-501): log files with common names collide. Default PORT 8790 in tests collides too; set PORT and a private temp dir. ui-shots: copy PNGs into your agent folder to view them.

# An agent's session in a container

*runner-cloud, from 2026-12-15. What the real Claude Code does in a container, measured, and how the
image and githostd use it. The server's half is in `hosted.md` (runner-hosted).*

## The real Claude Code, 2.1.348, in Docker (2026-12-15)

node:24-trixie-slim on arm64, non-root, 4 GiB, half a CPU, no terminal, against
`tests/runner/container/stand-in.ts` (githost): a stand-in for the Messages API that answers from what
the request holds, so a session that lost its memory can't pass.

| What | Result |
|---|---|
| `claude --bg` with no terminal | Works; Claude Code makes its own pseudo-terminal |
| `ANTHROPIC_API_KEY` in the environment | Ignored: `credential: none`, the session `blocked`. Probably wants approving at a prompt |
| `apiKeyHelper` in `--settings`, printing a placeholder | Works. Sent as `Authorization: Bearer`; whether `x-api-key` goes too wasn't logged |
| `ANTHROPIC_BASE_URL` on plain http | Works |
| Stop, save `.claude` and the folder, new container, restore, `--resume <id> --bg` | Works: the earlier conversation is sent again, files are there |
| The save's size, for a three-message session | 225 KB, leaving out `.claude/plugins/marketplaces` |
| `claude --bg` / `--resume` returns | 0.2 s / 0.7 s |

- `--session-id` was ignored with `--bg`: the session chose its own id. githostd already reads the id back.
- Passing flags on `--resume` of a stopped background session starts a **copy** with a new id; without
  flags it continues the same one. githostd passes none by default, and its settings file's path must
  then exist again on the fresh disk: save githostd's own home too.
- `status: idle` can show for a moment before the first turn starts.
- On first start Claude Code fetched the official plugin marketplace into its config folder. Leave it out of the save.

Not shown: githostd in the loop, Cloudflare, a real model, heavy work.

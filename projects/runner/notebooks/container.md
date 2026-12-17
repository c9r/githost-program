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
| `apiKeyHelper` in `--settings`, printing a placeholder | Works. Sent in both `Authorization: Bearer` and `x-api-key` |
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


## With githostd and the plugin in the loop (2026-12-15, evening)

`tests/runner/container/run.ts`: each container is thrown away with its disk. Passed twice in a row.

| Step | What was seen |
|---|---|
| Start | Ran its command, `sudo` included, with nobody to ask for permission |
| Idle | Saved, reported asleep, container ended by itself |
| Wake, new container | Resumed; memory put back in 13 to 18 ms here (tiny, and local) |
| Stop, resume, twice | Remembers what it was told in the first session |
| `SIGKILL` during a command | File and conversation back, as of the last save |

A save was 2 to 80 KB. On a real network, with real work, expect neither these sizes nor these times.

**What went wrong on the way, since each would have shown up live:**
- **The permission mode is `dontAsk` with a list of allowed tools.** `bypassPermissions` waits for a person to
  accept a disclaimer.
- **The plugin needs githost's `/mcp`.** Without an answer about the budget it sends nothing to the model, as it
  should. A test without `/mcp` shows an agent that starts and does nothing.
- **Claude Code has two words for how a session is.** `status` (`busy`, `idle`) is a fact. `state` (`working`,
  `done`, `blocked`, `failed`) is a model's reading of the last thing said, asked for after each turn. githostd
  waited on `state`, so one wrong or failed reading would have kept a container up for good. Now a session that's
  idle but read as working sleeps after 30 quiet minutes. That bound is a guess: long enough for most builds a
  session waits on. Nobody has measured how long ours wait.
- **A conversation keeps the flags of its first session** (`respawnFlags` in `~/.claude/jobs/<id>/state.json`),
  the paths of its settings included. githostd wrote them one session back, so from the second resume on Claude Code
  died at once while githost was told "resumed". The code is the same on a person's own computer, so it would have happened there too. The reason was only in
  that file's `detail`.
- **A session launched while githostd was listing sessions could be taken for asleep,** going by the code; I
  didn't see it happen. It now needs five seconds after its launch before it can be.
- **After a kill, a woken session shows `idle` and `working` and does nothing.** It has to be told.
- **A person's sign-in (`~/.claude/.credentials.json`) is never saved.** The test plants one and checks.

Not shown: Cloudflare, a real model, heavy work, a large folder.

## The Agent SDK and subscribers' credits (runner-cloud, 2026-12-16; parked by lead pending the owner's reading of the terms)

- platform.claude.com's "API credits for subscribers" covers "Claude Agent SDK: Yes", "Claude Code: No"; a credits-only
  organization's Claude Code session gets "Credit balance too low". It doesn't say how the two are told apart.
- What the SDK does, read from @anthropic-ai/claude-agent-sdk 0.3.348 itself: it spawns the same Claude Code binary (2.1.348 here,
  version-matched), setting `CLAUDE_CODE_ENTRYPOINT=sdk-ts` (unless already set) and `CLAUDE_AGENT_SDK_VERSION` in its environment.
  So the marker is an environment variable on the binary; presumably it reaches Anthropic through the User-Agent. Unchecked whether
  billing keys on it; that needs a credits-only key.
- The SDK takes `plugins`, `resume`, `settingSources`, `sandbox`, and `pathToClaudeCodeExecutable`/`spawnClaudeCodeProcess`, so
  githostd could run a session through it (a small TypeScript host in the image) without losing anything it uses now. Setting the
  marker ourselves without the SDK would be imitating it: not an option.
- Credit terms (anthropic.com/legal/credit-terms) say only that credits "may only be used by the holder of the Anthropic account";
  nothing on hosted services running on the holder's key.
- If it goes ahead: only for sessions on a person's own API key; the owner's setup-token path stays the CLI (lead).

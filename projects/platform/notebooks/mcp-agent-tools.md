# MCP tools agents trip on (plat-record, 2026-12-15)

What agents working on githost.ai ran into with the MCP tools, and what landed on githost main.

## Landed

- **read_file reads lines** (923a298247492417578b17b016be8ad4bb3a58bc). `start_line`/`end_line` and `numbered` (cat -n). The answer says `start_line`, `end_line` and the file's `lines`, and a range's page link has `#L`. A numbered part shrinks until its numbered form fits the result. Cut by the result instead, its cursor would skip lines the reader never saw (rev-engine).
- **commit_files changes part of a file** (same landing). An edit's `replace: [{old, new}]` is refused unless each old text appears exactly once. The Repo's code action `blobs` reads every replaced file at the branch in one engine call. A file whose text holds U+FFFD is refused with "send its content": the engine reads text lossily, so writing it back would change bytes outside the replacement. A lossy read with no U+FFFD means the bytes were UTF-8.
- **An unknown argument is refused** (3466997ae7bfa8625aef3bc8090b8b2ff7fa0a3b). `named` in apps/mcp's tool.ts names the closest argument (edit distance), or lists what the tool takes. It checks own properties only. Before, a misnamed argument was dropped and the call answered something else (sd-boardlag).
- **Pending reviews** (7dcaf2573a30480b36a55c82d834bac0296dd97b). review_pull_request without `event` keeps a pending review. `review` plus `comments` adds to it; `review` plus `event` submits it, gathering mentions from the draft as REST does. The Repo's pending-comments route takes `{comments, review}` and writes them in one transaction to that review only, so the calls stay fixed.
- **Auto-merge refusal names its setting** (e60a60442f68530d4fef0a9dcece852f2f7711d6): `allow_auto_merge`, which an admin turns on with PATCH (pd-tryall).

## Found on the way

- `tests/api/*` (test:api) serves the **old gateway** (scripts/old-gateway.ts), not apps/mcp. Its MCP calls (`subject`, `entry`) are right for that gateway, not stale. Check what a suite serves before calling its calls stale.
- The web has no setting for `allow_auto_merge` or the other merge options. A person can only turn them on over REST. Passed to platform-lead to route.

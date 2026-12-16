# board-lag: why a new issue file wasn't on the board 61 s after it was committed

*(githost/sd-boardlag, 2026-12-16. Goal: projects/selfhost/issues/board-lag.md. Code read: githost/githost `main`
at b471b2cd5, cloned signed out from githost.ai in 28 s, 218 MB .git. The run that showed it was on 38a7d79a2.)*

## Answer
**The 61 s is the check's own 60 s give-up, not a lag that was measured. The board was probably current within a few
seconds. The check couldn't have found the card in its answer at any time.** Its loop is in
projects/selfhost/tools/record-move/record-tools.ts:133 on `project/selfhost`:

```ts
while (Date.now() - committed < 60_000 && !JSON.stringify((await mcpCall(..., "board", { repo, project: "selfhost" })).value).includes(`rehearsal-${run}`)) await wait(1000);
```

1. **`project` isn't one of the board tool's arguments. The tool takes `path`.** apps/mcp/src/tools/board-tools.ts:58
   declares `{repo, path}`. The server doesn't apply the schema's `additionalProperties: false` (tools/tool.ts:271
   `named` only renames markdown/body, and transport/transport-ops.ts:365 passes the rest through). So `project` is
   dropped without a word, and the call reads the **root's** board (board-tools.ts:37 `projectOf` → "").
   `"selfhost"` would have been wrong anyway: the project's path is `projects/selfhost`.
2. **The board lists at most 50 cards a column** (apps/repo/src/record/record.ts:792 `PAGE_CARDS = 50`; ordered by
   numeric rank, then unranked, then path: record-board.ts:97-104 `BOARD_CARDS`). The check's file is
   `state: todo` with no rank. On the record's main today, the root has **100 `todo` issue files, 2 ranked, and 99 of
   them sort before `projects/selfhost/issues/rehearsal-…`**. So the new card was about the 100th in its column, and
   was never in the answer: only in the column's count.
3. `61` is `toFixed(0)` of a loop that stops at ≥ 60 s plus its last call. Every run of this check prints 60–61
   on the record, however fast the index is.

**What proves it, on try.githost.ai or anywhere, with the record copied there:** commit an issue file under
`projects/selfhost/issues/` and call `board` with `{repo, path: "projects/selfhost"}`, or read
`/record/board?project=projects/selfhost`. Or give it `rank: 0` so it sorts first. Time how long it takes to appear.
I expect about 2 s (the 1.5 s debounce plus one engine `record` call). Also call the root board with the file
unranked: the `todo` count goes up by one and the card isn't listed. If the right call still takes over ~10 s, the
suspects are the queue and the engine (below).

**Fix the check:** `path: "projects/selfhost"` and `rank: 0` in the file (or look the file up by number through `issue`).
**Fix githost:** the MCP server should refuse unknown arguments (`additionalProperties: false` is advertised but not
applied: validate in transport-ops.ts `callTool` before `named`, answering `badArguments("unknown argument: project")`).
That would have turned this into an immediate, visible error. Worth asking collab whether a board should also find a
card by path (`?q=path:…`) for exactly this kind of check.

## Every step, push to board (main b471b2cd5, apps/repo/src unless noted)
| # | Step | Where | Can wait? On what |
|---|---|---|---|
| 1 | git push (or commit_files) moves the branch, in one transaction | refs/refs-ops.ts:43 `applyRefs` (commit_files: commits/commits-ops.ts:422) | the push itself (engine checks the pack, hooks) |
| 2 | any `refs/heads/*` that moved (merge-queue refs aside) calls `RecordOps.refsMoved` | refs/refs-ops.ts:66-72 | no |
| 3 | bumps the generation, and arms `record/compute` at now + **1.5 s** unless a mark under 60 s old is already armed | record/record-ops.ts:113-125, `arm` :65-75, `COMPUTE_DELAY_MS` record/record.ts:831, `ARM_STALE_MS` :58 | **yes, 1.5 s debounce**; a burst of pushes is one pass |
| 4 | enqueued at **background** priority on the Repo DO's actor queue | packages/lib/src/queue-sql.ts:37 | **yes, behind every foreground message due** (ORDER BY priority, scheduled: queue-sql.ts:110) |
| 5 | the alarm drains one message at a time, within the alarm's subrequest budget, at most 50 a drain | repo/repo-domain.ts:247-262, packages/lib/src/queue-ops.ts:128-209 | **yes**: behind whatever runs first, and the next alarm when the budget runs out (`more`) |
| 6 | **a message that throws holds the head of the queue**, and everything behind it, retried after 2, 4, 8, 16, 32 s and dropped at the 6th attempt: about **62 s** | queue-ops.ts:99-117, queue-sql.ts:116, `RETRY` packages/lib/src/queue.ts:86, backoff repo-domain.ts:259 | **yes: up to ~62 s, from any failing message at the head** (foreground, or record/compute itself) |
| 7 | `compute` clears the mark, picks the tips (pinned `build_tips` during a first build or rebuild) and asks the issue index for a diff from `issues_from` | record/record-ops.ts:1487-1500, `issuesAsk` :155-180 | no |
| 8 | **one engine call**, `record`: summary + issue diff (or a rebuild page) | record-ops.ts:1504-1514 → repo/ports.ts:425 → apps/engine/src/engine-domain.ts:1382 `send` (container start: container-start.ts:98, 503 if it won't start) → crates/engine/src/code.rs:130 → crates/engine/src/record.rs:94 | **yes**: a cold Container (start + packs fetched, `ensure_packs`), and the pass's walks over a record-sized repository (bounded: record.rs:31-80) |
| 9 | an engine 5xx throws (repo/ports.ts:450-465), and the message is held as in 6; a 4xx is logged and nothing re-arms until the next push | record-ops.ts:1515-1540 | **yes**: an engine that fails five times costs ~62 s, then the pass is dropped until the next push |
| 10 | the diff becomes a **rebuild** when the places' `sig` changed (a project gained or lost a branch, the engine's `READING`), a branched project's previous tip is unknown, more than 500 files changed, the budget ran out, or an issue file came or went beside comment files that didn't | crates/engine/src/record/issues.rs:224-247, 380-457, `sig` :91 | **yes**: a rebuild is paged 500 files a pass, writes to `record_files_next`, and the board changes only at the last page's swap (record-ops.ts:1462-1478). The pushed file then comes in the diff after it |
| 11 | login lookups for authors (directory, ≤2 calls) | record-ops.ts:1556-1564 | a directory call |
| 12 | one transaction: summary, `applyIssues` writes `record_files`, numbers the file, re-arms if refs moved meanwhile | record-ops.ts:1566-1610, `applyIssues` :1320 | no |
| 13 | the board reads `record_files`: at most 2,000 issue files by path, **50 cards a column** by rank, then path | record/record-board.ts:66-104, `BOARD_SCAN`/`PAGE_CARDS` record/record.ts:792-796; MCP board-tools.ts:65-80 | no cache on this path. **A card past the 50th isn't listed** |

commit_files also notes the commit's files into the index at once (record/record-writes.ts:102), so a commit made
through githost may be on the board before step 5 runs.

## If a real delay of a minute is ever seen with the right call
Most likely step 6/9: one message that keeps throwing holds the whole queue for about 62 s (2+4+8+16+32), and a
"short queue" doesn't show it, because the held message is just one row. What would prove it: the serve's or
the Worker's log, `held … queue repo:… (attempt n)` then `DROPPED …` (queue-ops.ts:108-115). **Possible bug:** a held
message blocks every message behind it, foreground ones included, for its whole backoff. A may-be-dropped type
like record/compute could instead be put back with a later `scheduled` (behind others) rather than holding the head.
Next is step 10: a rebuild on the record (about 350 issue files on main, plus the project branches' unions:
one or two pages) only shows its result at the last page.

## What this container lacked
- **Budget**: I was told $2.49 / ~10 minutes was left about halfway through. So I didn't time the engine's record pass on the record.
  I had installed Rust (no cargo here: rustup works, crates.io is reachable) and started a release build of
  `githost-engine` with a timing harness, then stopped it. 1 CPU, 4 GB, 5 GB free disk: the build is feasible but slow.
- No way to run githost itself (no pnpm/wrangler/docker), so nothing here was reproduced. It's all read from the code and the record.

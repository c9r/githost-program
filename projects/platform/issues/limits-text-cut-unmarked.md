---
state: done
assignees: [plat-md]
labels: [limits, api]
---

# Text is cut without a marker

Low impact each, but the caller can't tell. GitHub refuses most of these at write with a 422.
- Annotations: messages over 65,535 characters (`apps/gateway/src/ci/annotations.ts:118`), and the
  runner's own cut at 4,096 bytes (`crates/runner/src/job.rs:1051`). GitHub allows 64 KB.
- CI: run titles at 256 (`ci/internal.ts:308`, `ci/trigger.ts:186`); dispatch errors at 500
  (`ci/store.ts:742,1610,2190`); runner `kept` and `swept` lists at 50 (`runners/runner-api.ts:95,106`).
- `timeout-minutes` over 360 is clamped with no log line (`crates/runner/src/job.rs:234`).
- Hooks: a push hook's refusal at 2000 (`pushhooks/sandbox.ts:50`); its log lines past 20 and 200
  characters each (`:48`, likely); a webhook response body at 4096 (`hooks/deliver.ts:18`).
- A release asset label at 1000 (`releases/routes.ts:737`).
- A `refs/for` push's default pull title at 200 (`apps/gateway/src/api.ts:306`); GitHub allows 256.
- A `remote:` line longer than a side-band packet (`apps/gateway/src/git.ts:351`).
- An agent's name over 255 is cut on create, while patch refuses it (`api/agents.ts:403`).
- Cosmetic: the `similar=` query at 256, a batch commit message at 200, a file slug at 60
  (`conversations/routes.ts:620,707`, `conversations/shape.ts:17`).

Done when: writes a tenant makes refuse past the cap with a 422 naming the field and the limit;
display cuts end in a marker ("… (cut at 4096 bytes)"); the timeout clamp logs a line in the job.

## Notes

- 2026-12-14, plat-md: found by the limits audit (notebooks/limits-audit.md, which has every row's table entry).
- 2026-12-14, plat-md: done, landed on githost main as 669721c8. A shared `cutText`
  (apps/gateway/src/text-cut.ts) ends a display cut in "…" within the limit. Each row:
  - Annotations: the API refuses a message past 64 KB (it did); the runner's are cut with
    "… (cut at 65,535 characters)", and the runner's own 4,096-byte cut ends in "… (cut at 4096
    bytes; the log has it all)".
  - CI run titles (256) and dispatch errors (500): marked with "…" (they're derived from commit
    subjects and errors, not a tenant's field). Runner `kept` and `swept` (50): kept; the runner's
    own housekeeping report, capped against a hostile runner.
  - `timeout-minutes` over 360: the job's log says so in a line (crates/runner job.rs clamp_note,
    with a test); docs/using/ci.md.
  - Push hooks: a refusal and log lines end in "…"; a run that logged past 20 lines ends with a line
    saying so (check.ts lets that one line through). Webhook response excerpt: ends in "…".
  - Release asset label: **refused** past 1,000 characters with 422 `field: "label"`, on upload and
    on edit (docs/api/releases.md).
  - `refs/for` default title: raised to GitHub's 256, ends in "…" when cut.
  - A `remote:` line longer than a side-band packet: **no longer cut**; it goes on in more packets,
    never splitting a UTF-8 character. Test: test/text-cut.test.ts.
  - Agent name on create past 255: **refused** with 422, as PATCH refuses it. Test: text-cut.test.ts.
  - Cosmetic: the batch commit message (200) ends in "…"; `similar=` (256, a search hint) and a file
    slug (60, a filename) are kept: the cut is the feature.

---
state: todo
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

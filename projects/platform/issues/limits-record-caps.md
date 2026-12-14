---
state: doing
assignees: [plat-md]
labels: [limits, record]
---

# The Record drops front matter and files past its caps without saying

- Front matter is read only to 16 KiB and 50 keys. Values and list items over 500 characters are
  cut, and decision options past 20 are dropped (`crates/engine/src/record/issues.rs:1071`,
  `apps/gateway/src/repo/record.ts:3451`).
- A status, plan or notes file over 1 MiB shows as absent (`crates/engine/src/record.rs:509`).
- Board states past 20 fall into "No state" (`apps/gateway/src/repo/record.ts:2307`).
- A decision note is cut at 2000 characters (`repo/decisions.ts:907`), and its summary keeps 4
  paragraphs per section (`repo/decision-text.ts:190`, likely; the full body is still served).

Done when: past each cap the page says so ("this issue's front matter is too large: only the
first 50 keys are read", "status.md is over 1 MiB"), or the write that crosses it through githost
is refused with the reason. A test for each.

## Notes

- 2026-12-14, plat-md: found by the limits audit (notebooks/limits-audit.md, which has every row's table entry).

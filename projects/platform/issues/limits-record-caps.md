---
state: done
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
- 2026-12-14, plat-md: done, landed on githost main as e4c2d309. Each row:
  - Status, plan or notes over 1 MiB (record.rs BLOB_MAX): **says, never absent.** The engine tells
    a file too large to read from a missing one (`File::TooLarge`): it's still the project's status
    or plan file, its document says `too_large` (bytes) with `markdown: null`, its status line says
    "STATUS.md is N MiB, over the 1 MiB a status is read to", and the page says it's too long to show
    and links it. A note's heading falls back to its file name. Test: record.rs
    `a_status_over_the_blob_cap_is_there_and_says_so`.
  - Front matter past 16 KiB: **fixed.** It was read from the file's first 16 KiB, so a longer one
    had no closing `---` there and the file lost every key, its state included. It's now read from
    the whole file (≤ 1 MiB, already in memory). Keys: **raised** from 50 to 200, past any board's
    fields; the whole front matter stays under the file's 1 MiB, well within a Durable Object row's
    2 MB. Past 200, kept: front matter is for fields. Test: `front_matter_past_16_kib_and_50_keys_is_read_whole`
    (the 62nd key, past 16 KiB, is the state).
  - Values and list items over 500 characters: already marked, ending in "…". Kept.
  - Decision options past 20: kept. githost's own write (MCP `ask_decision`) refuses more than 20
    with a reason, and docs/api/record.md says "at most 20 kept".
  - Writes through githost can't cross the front-matter caps: they set known keys only, lists of at
    most 100 items of 100 characters (issues/http.ts strList).
  - Board states past 20: **says.** `outside_more` when more unlisted states are in use than get
    columns (their cards stay in "No state"). Test: tests/api/record.ts, 22 unlisted states.
  - A decision note past 2,000 characters: **refused** with 422. The route already refused it
    ("note must be a string of at most 2000 characters"); the store's cut is now a refusal too,
    before anything changes. Test: tests/api/delegation.ts.
  - A decision's summary (4 paragraphs a section, decision-text.ts): kept. It's a view, and the full
    body is served beside it ("Open in githost").
  - An issue file over 1 MiB: its body says `body_truncated`; its front matter can't be read.
    Kept: a file that size isn't an issue's fields.
